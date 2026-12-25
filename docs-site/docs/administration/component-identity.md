---
title: Component Identity
sidebar_label: Component Identity
description: "How Elchi's services, edge agents and Envoys prove who they are, how to see what is not ready, and how to turn enforcement on without an outage."
sidebar_position: 9.5
tags: [administration, security, hardening]
---

Three kinds of component connect to the Elchi backend. Each proves who it is with something of its own:

| Who | What it proves itself with | Setting |
|---|---|---|
| The backend's **services** (controller, control plane) among themselves | A signature on every call, made with the installation's key | `ELCHI_SERVICE_AUTH` |
| An **edge agent** (elchi-client) | Its own key pair. The agent makes it on the edge; the controller remembers the public key at the first connection | `ELCHI_AGENT_AUTH` |
| An **Envoy** | A credential in its bootstrap, made for that one listener on that one client | `ELCHI_XDS_AUTH` |

Each setting has three values:

| Value | What happens to a caller that does not prove who it is |
|---|---|
| `observe` (default) | It is served, and listed. |
| `warn` | The same, and the log says so. |
| `enforce` | It is refused. |

:::warning[Until you enforce, nothing is refused]
An upgrade does not turn enforcement on. In `observe` a caller that knows a listener's name still gets its configuration, TLS keys included. Plan the steps below soon after the upgrade.
:::

## Turning enforcement on {#enforce}

Do it in this order, and look at the lists before each step.

### 1. Services

Once every controller and control plane runs the new version, set `ELCHI_SERVICE_AUTH` to `enforce`. Keep the servers' clocks in step (NTP): a signature is good for a short time only.

### 2. Agents

1. Update every agent (**Operations → Software**). An older agent has no key. Under `enforce` it cannot connect, so it cannot be updated from the UI either.
2. Check **Operations → Clients**: every client has a key of its own.
3. Set `ELCHI_AGENT_AUTH` to `enforce`.

When you reinstall an edge under the same registration, its key is a new one, and it is refused. An Owner or Admin resets the key on the client's page; the next connection sets the new one.

Two edges made from one disk image share a key and take the connection from each other. Run this on one of them:

```bash
sudo elchi-client reset-identity --yes
```

### 3. Envoys

**Operations → Proxy Identity** lists every Envoy of the project and whether it is ready.

1. **Renew** the ones that are not. A renewal writes a new bootstrap and restarts the Envoy once; open connections stay. Of an HA pair the standby goes first, and the active follows only when the standby is well. You can stop a renewal at any time.
2. Look at *second connections*: something else uses the name of one of your Envoys. Find out what it is. Enforcement ends it.
3. An Owner turns enforcement on for the project. You can turn it off again there.
4. When every project is ready, set `ELCHI_XDS_AUTH` to `enforce` to make it the floor for all of them.

:::danger[An Envoy that is not ready]
Under enforcement it keeps serving the configuration it has, but gets no updates. **After a restart it has no configuration at all.** Renew first, enforce after.
:::

The first deployment or renewal after the upgrade changes a bootstrap once, so each Envoy restarts once. A bootstrap you download by hand contains a secret; treat it like a key.

## How the settings are given {#settings}

| Installation | How |
|---|---|
| Standalone, Docker Swarm | `install.sh` or `upgrade.sh` with `--service-auth=`, `--agent-auth=`, `--proxy-auth=`. A later run without the flag keeps the value. |
| Helm | `global.auth.services`, `global.auth.agents`, `global.auth.proxies` |

The installers set `enforce` last, after they saw that every node runs the new version. If one does not, the run finishes with exit code 3, says which node it is, and leaves the setting as it was. Give the flag again when the node is up to date.

## Verifying Elchi's certificate {#verify-elchi}

The other direction is separate: do agents and Envoys check that they talk to *your* Elchi? With a self-signed certificate they did not. The controller now gives them its CA, but a check starts only when you ask for it, per client or per project, under **Settings → Projects** (Owner) or, for Admins too, on the **Clients** page. It names the clients that do not verify, and why.

| Key | What it does |
|---|---|
| `ELCHI_TLS_CA` | The CA the certificate of `ELCHI_ADDRESS` is checked against: a PEM file or its text. During a change of CA, the old and the new one. The installers set it. |
| `ELCHI_TLS_SKIP_VERIFY` | `"true"`: the controller's own calls to `ELCHI_ADDRESS` do not check the certificate. `"false"`: they do. Empty: they do when `ELCHI_TLS_CA` is set. |

## Going back to an older version {#rollback}

Set the three settings back to `observe` and turn enforcement off in every project **before** you go back. Then read [Stored secrets](/administration/configuration-reference#stored-secrets).
