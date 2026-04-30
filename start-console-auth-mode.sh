#!/usr/bin/env bash

set -euo pipefail
PATH+=:/usr/bin

oc process -f scripts/oauth-client.yaml | oc apply -f -
oc get oauthclient console-oauth-client -o jsonpath='{.secret}' >scripts/console-client-secret
oc get secrets -n default --field-selector type=kubernetes.io/service-account-token -o json |
    jq '.items[0].data."ca.crt"' -r | python3 -m base64 -d >scripts/ca.crt

npm_package_consolePlugin_name="kubevirt-plugin"
CONSOLE_IMAGE=${CONSOLE_IMAGE:="quay.io/openshift/origin-console"}
# Default avoids clashing with other local apps on 9000; override with CONSOLE_PORT=9000 if needed.
CONSOLE_PORT=${CONSOLE_PORT:=9002}
PLUGIN_PORT="${KUBEVIRT_PLUGIN_PORT:-${PORT:-9001}}"
# From inside the console container; override if the VM cannot reach webpack (see start-console.sh).
if [ -n "${KUBEVIRT_PLUGIN_DEV_URL:-}" ]; then
    PLUGIN_DEV_BASE="${KUBEVIRT_PLUGIN_DEV_URL}"
else
    PLUGIN_DEV_BASE="http://host.docker.internal:${PLUGIN_PORT}/"
fi
PLUGIN_DEV_BASE="${PLUGIN_DEV_BASE%/}/"

echo "Starting local OpenShift console..."

BRIDGE_BASE_ADDRESS="http://localhost:${CONSOLE_PORT}"
BRIDGE_USER_AUTH="openshift"
BRIDGE_K8S_MODE="off-cluster"
BRIDGE_K8S_AUTH="openshift"
BRIDGE_CA_FILE="/tmp/ca.crt"
BRIDGE_USER_AUTH_OIDC_CLIENT_ID="console-oauth-client"
BRIDGE_USER_AUTH_OIDC_CLIENT_SECRET_FILE="/tmp/console-client-secret"
BRIDGE_USER_AUTH_OIDC_CA_FILE="/tmp/ca.crt"
BRIDGE_K8S_MODE_OFF_CLUSTER_SKIP_VERIFY_TLS=true
if [ -z "${BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT:-}" ]; then
    BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT=$(oc whoami --show-server)
fi
_console_uses_host_network=0
if command -v podman >/dev/null && [ "$(uname -s)" = "Linux" ]; then
    _console_uses_host_network=1
fi
if [ "$_console_uses_host_network" != "1" ] && [ "${SKIP_API_LOOPBACK_REWRITE:-0}" != "1" ]; then
    _api="$BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT"
    _api_orig="$_api"
    _api=$(echo "$_api" | sed -e 's/127\.0\.0\.1/host.docker.internal/g' -e 's|//localhost:|//host.docker.internal:|g')
    if [ "$_api" != "$_api_orig" ]; then
        echo ""
        echo "NOTE: Kubernetes API URL used loopback; rewriting for the console container: $_api"
        echo ""
        BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT="$_api"
    fi
fi
# The monitoring operator is not always installed (e.g. for local OpenShift). Tolerate missing config maps.
set +e
BRIDGE_K8S_MODE_OFF_CLUSTER_THANOS=$(oc -n openshift-config-managed get configmap monitoring-shared-config -o jsonpath='{.data.thanosPublicURL}' 2>/dev/null)
BRIDGE_K8S_MODE_OFF_CLUSTER_ALERTMANAGER=$(oc -n openshift-config-managed get configmap monitoring-shared-config -o jsonpath='{.data.alertmanagerPublicURL}' 2>/dev/null)
set -e
BRIDGE_K8S_AUTH_BEARER_TOKEN=$(oc whoami --show-token 2>/dev/null)
BRIDGE_USER_SETTINGS_LOCATION="localstorage"
CLUSTER_DOMAIN=$(oc get ingresses.config/cluster -o jsonpath={.spec.domain} 2>/dev/null)

# Don't fail if the cluster doesn't have gitops.
set +e
GITOPS_HOSTNAME=$(oc -n openshift-gitops get route cluster -o jsonpath='{.spec.host}' 2>/dev/null)
set -e
if [ -n "$GITOPS_HOSTNAME" ]; then
    BRIDGE_K8S_MODE_OFF_CLUSTER_GITOPS="https://$GITOPS_HOSTNAME"
fi

echo "API Server: $BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT"
echo "Console Image: $CONSOLE_IMAGE"
echo "Console URL: http://localhost:${CONSOLE_PORT}"

if [ "${SKIP_PLUGIN_WAIT:-0}" != "1" ]; then
    PLUGIN_MANIFEST_URL="http://127.0.0.1:${PLUGIN_PORT}/plugin-manifest.json"
    echo "Waiting for plugin dev server at ${PLUGIN_MANIFEST_URL} ..."
    _plugin_wait=0
    _plugin_wait_max=180
    while ! curl -sf "${PLUGIN_MANIFEST_URL}" >/dev/null 2>&1; do
        _plugin_wait=$((_plugin_wait + 1))
        if [ "${_plugin_wait}" -gt "${_plugin_wait_max}" ]; then
            echo "ERROR: Timed out waiting for plugin on port ${PLUGIN_PORT}. Run: npm run dev"
            exit 1
        fi
        sleep 1
    done
    echo "Plugin dev server is up."
fi

# Prefer podman if installed. Otherwise, fall back to docker.
if [ -x "$(command -v podman)" ]; then
    if [ "$(uname -s)" = "Linux" ]; then
        # Use host networking on Linux since host.docker.internal is not defined by default.
        BRIDGE_PLUGINS="${npm_package_consolePlugin_name}=http://localhost:${PLUGIN_PORT}/"
        podman run \
            --pull always --rm --network=host \
            -v $PWD/scripts/console-client-secret:/tmp/console-client-secret:Z \
            -v $PWD/scripts/ca.crt:/tmp/ca.crt:Z \
            --env BRIDGE_PLUGIN_PROXY='{"services":[{"consoleAPIPath":"/api/proxy/plugin/kubevirt-plugin/kubevirt-apiserver-proxy/","endpoint":"https://kubevirt-apiserver-proxy.'${CLUSTER_DOMAIN}'","authorize": true}]}' \
            --env-file <(set | grep BRIDGE) \
            $CONSOLE_IMAGE
    else
        BRIDGE_PLUGINS="${npm_package_consolePlugin_name}=$PLUGIN_DEV_BASE"
        podman run \
            --pull always --rm --add-host=host.docker.internal:host-gateway -p "$CONSOLE_PORT":9000 \
            -v $PWD/scripts/console-client-secret:/tmp/console-client-secret \
            -v $PWD/scripts/ca.crt:/tmp/ca.crt \
            --env BRIDGE_PLUGIN_PROXY='{"services":[{"consoleAPIPath":"/api/proxy/plugin/kubevirt-plugin/kubevirt-apiserver-proxy/","endpoint":"https://kubevirt-apiserver-proxy.'${CLUSTER_DOMAIN}'","authorize": true}]}' \
            --env-file <(set | grep BRIDGE) \
            $CONSOLE_IMAGE
    fi
else
    BRIDGE_PLUGINS="${npm_package_consolePlugin_name}=$PLUGIN_DEV_BASE"
    if [ "$(uname)" == "Darwin" ]; then
        docker run \
            --platform linux/x86_64 \
            --pull always --rm --add-host=host.docker.internal:host-gateway -p "$CONSOLE_PORT":9000 \
            -v $PWD/scripts/console-client-secret:/tmp/console-client-secret \
            -v $PWD/scripts/ca.crt:/tmp/ca.crt \
            --env BRIDGE_PLUGIN_PROXY='{"services":[{"consoleAPIPath":"/api/proxy/plugin/kubevirt-plugin/kubevirt-apiserver-proxy/","endpoint":"https://kubevirt-apiserver-proxy.'${CLUSTER_DOMAIN}'","authorize": true}]}' \
            --env-file <(set | grep BRIDGE) \
            $CONSOLE_IMAGE
    else
        docker run \
            --pull always --rm --add-host=host.docker.internal:host-gateway -p "$CONSOLE_PORT":9000 \
            -v $PWD/scripts/console-client-secret:/tmp/console-client-secret \
            -v $PWD/scripts/ca.crt:/tmp/ca.crt \
            --env BRIDGE_PLUGIN_PROXY='{"services":[{"consoleAPIPath":"/api/proxy/plugin/kubevirt-plugin/kubevirt-apiserver-proxy/","endpoint":"https://kubevirt-apiserver-proxy.'${CLUSTER_DOMAIN}'","authorize": true}]}' \
            --env-file <(set | grep BRIDGE) \
            $CONSOLE_IMAGE
    fi
fi
