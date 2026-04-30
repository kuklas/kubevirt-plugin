#!/bin/sh
set -eu

source ./route-console.sh

if ! oc whoami >/dev/null 2>&1; then
    echo ""
    echo "ERROR: Not logged in to a cluster (oc whoami failed)."
    echo "The console container needs a valid API URL and token (see BRIDGE_K8S_* in this script)."
    echo "Fix:  oc login <api-url> -u <user> -p <password>"
    echo "   or: oc login --token=<sha256~...> --server=<api-url>"
    echo ""
    exit 1
fi

# Define plugins (name=url)
plugins="
monitoring-plugin=https://github.com/openshift/monitoring-plugin.git
networking-console-plugin=https://github.com/openshift/networking-console-plugin.git
nmstate-console-plugin=https://github.com/openshift/nmstate-console-plugin.git
"

# Port webpack listens on (must match `npm run dev`: PORT or KUBEVIRT_PLUGIN_PORT in webpack.config.ts).
PLUGIN_PORT="${KUBEVIRT_PLUGIN_PORT:-${PORT:-9001}}"

# Plugin URL as seen from inside the console container (bridge proxies /api/plugins/ to here).
# Trailing slash matches OpenShift bridge examples.
# Override if your VM cannot reach the host, e.g. KUBEVIRT_PLUGIN_DEV_URL=http://192.168.127.1:9001/
if [ -n "${KUBEVIRT_PLUGIN_DEV_URL:-}" ]; then
    PLUGIN_DEV_BASE="${KUBEVIRT_PLUGIN_DEV_URL}"
else
    PLUGIN_DEV_BASE="http://host.docker.internal:${PLUGIN_PORT}/"
fi
PLUGIN_DEV_BASE="${PLUGIN_DEV_BASE%/}/"

# Plugin URLs per container runtime
running_podman_linux="kubevirt-plugin=http://localhost:${PLUGIN_PORT}/"
running_podman="kubevirt-plugin=$PLUGIN_DEV_BASE"
running_docker="kubevirt-plugin=$PLUGIN_DEV_BASE"

get_plugin_url() {
    name="$1"
    echo "$plugins" | while IFS='=' read -r key val; do
        [ "$key" = "$name" ] && echo "$val" && return
    done
}

INITIAL_PORT=9002
BASE_DIR=$(pwd)

for arg in "$@"; do
    plugin_url=$(get_plugin_url "$arg")

    if [ -z "$plugin_url" ]; then
        echo "Unknown plugin: $arg"
        exit 1
    fi

    if [ ! -d "../$arg" ]; then
        echo "Creating folder $arg ..."
        cd ..
        echo "Cloning $plugin_url ..."
        git clone "$plugin_url"
        cd "$arg"
    else
        cd "../$arg"
    fi

    git pull

    pid="$(lsof -t -i:$INITIAL_PORT 2>/dev/null || true)"
    [ -n "$pid" ] && kill -9 "$pid"

    if [ "$arg" = "monitoring-plugin" ]; then
        cd web 
    fi

    if [ -f yarn.lock ]; then
        echo "Detected yarn.lock → using yarn to run $arg"
        yarn install
        PORT=$INITIAL_PORT yarn start --port="$INITIAL_PORT" &
    else
        npm ci
        PORT=$INITIAL_PORT npm run start -- --port="$INITIAL_PORT" &
    fi

    running_podman_linux="$running_podman_linux,$arg=http://localhost:$INITIAL_PORT/"
    running_podman="$running_podman,$arg=${PLUGIN_DEV_BASE%:*}:$INITIAL_PORT"
    running_docker="$running_docker,$arg=${PLUGIN_DEV_BASE%:*}:$INITIAL_PORT"

    INITIAL_PORT=$((INITIAL_PORT + 1))
    cd "$BASE_DIR"
done

CONSOLE_IMAGE=${CONSOLE_IMAGE:-"quay.io/openshift/origin-console:latest"}
# Default avoids clashing with other local apps on 9000; override with CONSOLE_PORT=9000 if needed.
CONSOLE_PORT=${CONSOLE_PORT:-9002}

echo "Starting local OpenShift console..."

# Public URL of this console (required for correct server flags / plugin resolution). Same as start-console-auth-mode.sh.
BRIDGE_BASE_ADDRESS="http://localhost:${CONSOLE_PORT}"
export BRIDGE_BASE_ADDRESS

# OpenShift clusters: use openshift branding (README). Override with BRIDGE_BRANDING=okd for plain OKD/k8s.
if [ -z "${BRIDGE_BRANDING:-}" ]; then
    if oc get clusterversion version >/dev/null 2>&1; then
        BRIDGE_BRANDING=openshift
    else
        BRIDGE_BRANDING=okd
    fi
fi
export BRIDGE_BRANDING

# Set required env vars
BRIDGE_USER_AUTH="disabled"
BRIDGE_K8S_MODE="off-cluster"
BRIDGE_K8S_AUTH="bearer-token"
BRIDGE_K8S_MODE_OFF_CLUSTER_SKIP_VERIFY_TLS=true
if [ -z "${BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT:-}" ]; then
    BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT=$(oc whoami --show-server)
fi
# Podman on Linux uses --network=host, so loopback API URLs still reach the host apiserver.
_console_uses_host_network=0
if command -v podman >/dev/null && [ "$(uname -s)" = "Linux" ]; then
    _console_uses_host_network=1
fi
# From a bridge container, 127.0.0.1 / localhost is the container itself — UI hangs loading.
# Rewrite to host.docker.internal (requires --add-host on Docker / Podman VM).
if [ "$_console_uses_host_network" != "1" ] && [ "${SKIP_API_LOOPBACK_REWRITE:-0}" != "1" ]; then
    _api="$BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT"
    _api_orig="$_api"
    _api=$(echo "$_api" | sed -e 's/127\.0\.0\.1/host.docker.internal/g' -e 's|//localhost:|//host.docker.internal:|g')
    if [ "$_api" != "$_api_orig" ]; then
        echo ""
        echo "NOTE: Kubernetes API URL used loopback; the console container cannot reach the host that way."
        echo "Using host gateway URL for BRIDGE: $_api"
        echo "(Override: export BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT=... or SKIP_API_LOOPBACK_REWRITE=1)"
        echo ""
        BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT="$_api"
    fi
fi
BRIDGE_K8S_MODE_OFF_CLUSTER_THANOS=$(oc -n openshift-config-managed get configmap monitoring-shared-config -o jsonpath='{.data.thanosPublicURL}' 2>/dev/null || echo "")
BRIDGE_K8S_MODE_OFF_CLUSTER_ALERTMANAGER=$(oc -n openshift-config-managed get configmap monitoring-shared-config -o jsonpath='{.data.alertmanagerPublicURL}' 2>/dev/null || echo "")
BRIDGE_K8S_AUTH_BEARER_TOKEN=$(oc whoami --show-token 2>/dev/null)
BRIDGE_USER_SETTINGS_LOCATION="localstorage"
BRIDGE_I18N_NAMESPACES="plugin__kubevirt-plugin"

echo "API Server: $BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT"
echo "Console Image: $CONSOLE_IMAGE"
echo "Console URL: $BRIDGE_BASE_ADDRESS"
echo "Plugin dev URL (from container): $PLUGIN_DEV_BASE"
echo "Tip: After login, open the perspective switcher (next to Administrator) and choose \"Virtualization\"."

# Avoid "connection refused" from the console container: webpack needs time after `npm run clean`
# and must be listening before bridge pulls plugin-manifest.json.
# From the host we probe loopback (same port docker/published services use).
if [ "${SKIP_PLUGIN_WAIT:-0}" != "1" ]; then
    PLUGIN_MANIFEST_URL="http://127.0.0.1:${PLUGIN_PORT}/plugin-manifest.json"
    echo "Waiting for plugin dev server at ${PLUGIN_MANIFEST_URL} ..."
    _plugin_wait=0
    _plugin_wait_max=180
    while ! curl -sf "${PLUGIN_MANIFEST_URL}" >/dev/null 2>&1; do
        _plugin_wait=$((_plugin_wait + 1))
        if [ "${_plugin_wait}" -gt "${_plugin_wait_max}" ]; then
            echo ""
            echo "ERROR: No plugin dev server on port ${PLUGIN_PORT} (timed out after ${_plugin_wait_max}s)."
            echo "Start it in another terminal:"
            echo "  npm run dev"
            echo "If you use a custom port, use the same value here and for dev:"
            echo "  KUBEVIRT_PLUGIN_PORT=9200 npm run dev"
            echo "  KUBEVIRT_PLUGIN_PORT=9200 npm run start-console"
            echo "Or set KUBEVIRT_PLUGIN_DEV_URL, e.g.: export KUBEVIRT_PLUGIN_DEV_URL=http://host.docker.internal:9200/"
            echo "To skip this check: SKIP_PLUGIN_WAIT=1 npm run start-console"
            exit 1
        fi
        sleep 1
    done
    echo "Plugin dev server is up."
fi

# Build --env args dynamically
env_args=""
for var in $(set | grep '^BRIDGE_' | cut -d= -f1); do
    eval val=\$$var
    env_args="$env_args --env $var='$val'"
done

# Prefer podman
if command -v podman >/dev/null; then
    if [ "$(uname -s)" = "Linux" ]; then
        env_args="$env_args --env BRIDGE_PLUGINS=$running_podman_linux"
        sh -c "podman run --pull=always --rm --network=host $env_args \"$CONSOLE_IMAGE\""
    else
        env_args="$env_args --env BRIDGE_PLUGINS=$running_podman"
        # Map host.docker.internal to the host gateway (Podman does not always define it like Docker Desktop).
        sh -c "podman run --platform=linux/x86_64 --pull=always --rm --add-host=host.docker.internal:host-gateway -p \"$CONSOLE_PORT\":9000 $env_args \"$CONSOLE_IMAGE\""
    fi
else
    env_args="$env_args --env BRIDGE_PLUGINS=$running_docker"
    if [ "$(uname)" = "Darwin" ]; then
        # Colima/Rancher Desktop may not define host.docker.internal; Podman parity with the podman branch above.
        sh -c "docker run --platform=linux/x86_64 --pull=always --rm --add-host=host.docker.internal:host-gateway -p \"$CONSOLE_PORT\":9000 $env_args \"$CONSOLE_IMAGE\""
    else
        sh -c "docker run --pull=always --rm --add-host=host.docker.internal:host-gateway -p \"$CONSOLE_PORT\":9000 $env_args \"$CONSOLE_IMAGE\""
    fi
fi
