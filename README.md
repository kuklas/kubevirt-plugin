# OpenShift Console Kubevirt Plugin

[![DeepSource](https://deepsource.io/gh/kubevirt-ui/kubevirt-plugin.svg/?label=active+issues&show_trend=true&token=EL0lOflk4suZx1hYxP2bbqPP)](https://deepsource.io/gh/kubevirt-ui/kubevirt-plugin/?ref=repository-badge)
[![codecov](https://codecov.io/gh/kubevirt-ui/kubevirt-plugin/branch/main/graph/badge.svg?token=W9I1PI7C4O)](https://codecov.io/gh/kubevirt-ui/kubevirt-plugin)

![alt kubevirt ui logos](https://raw.githubusercontent.com/kubevirt-ui/kubevirt-plugin/main/images/logos.png)

This project is a standalone repository hosting the Kubevirt plugin
for OpenShift Console.

## Opening issues

Please follow the steps below to open an issue for this repository.

### Ensure the issue doesn't already exist

Navigate to the [OpenShift Virtualization issues page](https://issues.redhat.com/projects/CNV/issues) and search for the issue using the search bar in the upper right-hand corner. If your issue doesn't exist you'll need to open a new one.

### Log into Jira

You must be logged in with a Red Hat account to open an issue. If you already have an account click the Log In button in the upper right-hand corner and enter your credentials. If you don't, follow the instructions [here](https://access.redhat.com/articles/5832311) to create one.

### Open an issue

Once you're logged in, navigate back to the [OpenShift Virtualization issues page](https://issues.redhat.com/projects/CNV/issues) and click the blue Create button in the top navigation bar to open the Create Issue form.

Enter a concise, but descriptive summary of the problem in the Summary field, provide the requested information in the Description field, and select 'CNV User Interface' from the Component/s dropdown menu. The information in the Description field is critical to ensuring a prompt fix, so please be thorough.

Click the Create button at the bottom then click on the link in the alert that pops up on the right side of the screen to open the issue. Do this quickly as it won't be displayed for very long. Write down the issue ID (Ex: CNV-12345) so you can easily locate the issue later.

## Local development

### Option 1 (recommended):

Open two terminals and navigate to the kubevirt-plugin directory in both of them. The first terminal will run a containerized instance of console and the second will run the kubevirt-plugin. In case you are using Openshift, make sure to set the environment variable `BRIDGE_BRANDING=openshift` in both terminals before starting. Set environment variable `PROXY_ENV=local` if you are running `kubevirt-apiserver-proxy` locally.

In the first terminal:

1. Log into the OpenShift cluster you are using with `oc login` command.
2. Run `npm run start-console` OR `./start-console.sh` OR `./start-console-auth-mode.sh`.
3. Open **http://localhost:9002** when the console is ready (default host port avoids clashing with other apps on 9000). Override with `CONSOLE_PORT`, e.g. `CONSOLE_PORT=9000 npm run start-console`.

In the second terminal:

1. Run `npm ci && npm run dev`

NOTE: `./start-console-auth-mode.sh` is when authentication is needed, `start-console.sh`, ignores authentication.

#### If **http://localhost:9002** does not load

The URL only works **while** the console container is running in the terminal where you started it.

1. **Cluster login:** `oc whoami` must succeed. If not, run `oc login …` first.
2. **Container engine:** **Docker Desktop** or **Podman** must be installed and running (the script uses Podman if available, otherwise Docker).
3. **Start console** from the plugin repo (this keeps the process in the foreground):

   ```bash
   cd /path/to/kubevirt-plugin
   npm run start-console
   ```

4. Wait until the log shows something like **Console URL: http://localhost:9002** and the container stays up (do not stop that terminal).
5. Try **http://127.0.0.1:9002** if **localhost** fails (IPv6/DNS quirks).
6. Use another host port if 9002 is taken: `CONSOLE_PORT=9080 npm run start-console` → open **http://localhost:9080**.
7. **Page spins / never finishes loading:** the console runs **inside Docker/Podman**. If `oc whoami --show-server` is `https://127.0.0.1:6443` or `https://localhost:6443`, the container was talking to **itself**, not your cluster. `start-console.sh` rewrites those to `host.docker.internal` automatically. If it still hangs, point bridge at a URL reachable from the container, e.g. `export BRIDGE_K8S_MODE_OFF_CLUSTER_ENDPOINT=https://api.<cluster>:6443` then `npm run start-console`. To use the raw `oc` URL without rewrite: `SKIP_API_LOOPBACK_REWRITE=1`.

If the container exits immediately, read the error in that same terminal (image pull, `oc` token, or port already in use).

### Option 2: Docker + VSCode Remote Container

Make sure the [Remote Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)
extension is installed. This method uses Docker Compose where one container is
the OpenShift console and the second container is the plugin. It requires that
you have access to an existing OpenShift cluster. After the initial build, the
cached containers will help you start developing in seconds.

1. Create a `dev.env` file inside the `.devcontainer` folder with the correct values for your cluster:

```bash
OC_PLUGIN_NAME=kubevirt-plugin
OC_PLUGIN_I18N_NAMESPACES=plugin__kubevirt-plugin
OC_URL=https://api.example.com:6443
OC_USER=kubeadmin
OC_PASS=<password>
```

2. `(Ctrl+Shift+P) => Remote Containers: Open Folder in Container...`
3. `npm run dev`
4. Navigate to <http://localhost:9002> (default console port; override with `CONSOLE_PORT` if needed)

#### Cypress Testing inside the container

1. `npm run test-cypress-docker`
2. Navigate to <http://localhost:10000>
3. login with password `kubevirt` (no need for username)

### Option 3:

1. Set up [Console](https://github.com/openshift/console) and See the plugin development section in [Console Dynamic Plugins README](https://github.com/openshift/console/blob/master/frontend/packages/console-dynamic-plugin-sdk/README.md) for details on how to run OpenShift console using local plugins.
2. Run bridge with `-plugins kubevirt-plugin=http://localhost:9001/ -i18n-namespaces=plugin__kubevirt-plugin`
3. Run `npm run dev` inside the plugin.

---

## i18n

You should use the `useKubevirtTranslation` hook as follows:

```tsx
conster Header: React.FC = () => {
  const { t } = useKubevirtTranslation();
  return <h1>{t('Hello, World!')}</h1>;
};
```

For labels in console extensions files, you should use the format
`%plugin__kubevirt-plugin~My Label%`. Console will replace the value with
the message for the current language from the `plugin__kubevirt-plugin`
namespace. For example:

```json
{
  "type": "console.navigation/section",
  "properties": {
    "id": "admin-demo-section",
    "perspective": "admin",
    "name": "%plugin__kubevirt-plugin~VirtualMachines%"
  }
}
```

Note that you will need to include a comment in `utils/i18n.ts` like the
following for [i18next-parser](https://github.com/i18next/i18next-parser) to
add the message from console extensions files to your message catalog as follows:

```ts
// t('plugin__kubevirt-plugin~VirtualMachines')
```

Run `npm run i18n` to update the JSON files in the `locales` folder of the
dynamic plugin when adding or changing messages.

## Docker image

1. Build the image:
   ```sh
   docker build -t quay.io/kubevirt-ui/kubevirt-plugin:latest .
   ```
2. Run the image:
   ```sh
   docker run -it --rm -d -p 9001:80 quay.io/kubevirt-ui/kubevirt-plugin:latest
   ```
3. Push the image to the image registry:
   ```sh
   docker push quay.io/kubevirt-ui/kubevirt-plugin:latest
   ```

## Deployment on cluster

After pushing an image with your changes to an image registry, you can deploy
the plugin to a cluster by instantiating the template:

```sh
oc process -f oc-manifest.yaml \
  -p PLUGIN_NAME=kubevirt-plugin \
  -p NAMESPACE=kubevirt-ui \
  -p IMAGE=quay.io/kubevirt-ui/kubevirt-plugin:latest \
  | oc create -f -
```

Once deployed, patch the
[Console operator](https://github.com/openshift/console-operator)
config to enable the plugin.

```sh
oc patch consoles.operator.openshift.io cluster \
  --patch '{ "spec": { "plugins": ["kubevirt-plugin"] } }' --type=merge
```
