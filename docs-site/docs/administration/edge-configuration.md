---
title: "Edge Configuration"
sidebar_label: "Edge Configuration"
description: "Manage every edge's process config files in Settings → Edge Configuration: the keys the project sets, what each edge has, and how a change reaches them."
sidebar_position: 12
---

**Settings → Edge Configuration** manages the process config files on the project's edges, key by key:

- **Shield (WAF):** elchi-shield's `config.yaml`. Where its audit events and metrics go.
- **AI Gateway:** elchi-ai-gateway's `config.yaml`. Where usage and metrics go.
- **Agent:** the agent's own `/etc/elchi/config.yaml`.

## Where a value comes from

A key on an edge takes its value from the first of these that sets it:

1. **The client's own value.** Clients → the client → Settings → Process config. A client can set any key itself, over the project.
2. **The project's value.** This page: the same value on every edge.
3. **The edge's own file.** Elchi does not touch a key that nobody manages.

An `Environment=` setting in the component's systemd unit wins over the file. The page names the edges where that happens.

## Managing a key

- **Checked:** the project writes the key to the file of every edge.
- **Unchecked:** each edge keeps its own value. Under every key the page shows what the edges have, so an unmanaged key is not a blank.
- **Remove this key from the file:** takes the key out of every edge's file, so the component's own default applies.
- **Stack default** (ClickHouse DSNs): fills in the installation's edge ClickHouse.

A credential is stored sealed and is always shown masked.

## Save, then push

**Save** records what the project wants. No edge changes yet.

**Push to the edges** updates the edges one at a time and stops at the first that fails:

- An edge that does not come up with the new file gets its previous file back.
- The agent's own file is rolled back if the agent cannot register with it within 3 minutes.
- The component restarts: shield in under a second (its ext_proc fails open meanwhile, so traffic passes uninspected), the AI gateway in about 20 seconds.

An edge that was offline during a push takes the file when it connects.

When some edges need a push, the button says how many: **Push to the edges (N need it)**.

## What the edges have

The **Edges** strip counts the project's clients by where they stand:

| State | Meaning |
|---|---|
| up to date | Runs the file the project gives it (with its own values, when it has any). |
| waiting for a push | Runs another version, or none from here. |
| changed on the box | Reports the right version, but its file no longer holds a value the project manages: an installer or a hand edit changed it. |
| refused it | Refused or rolled back the version it is meant to run; the previous file is back. Its page says why. |
| offline | Not connected now. |
| agent too old | Its agent predates process config: update elchi-client first. |
| without … | The component is not installed on that client. |

**Show the edges** lists each client: its state, the version it runs against the one it is meant to run, and the keys it sets itself. Click a client to open it.

Under every key, the page shows what the connected edges' files hold, read from the edges when the page opens. Use **Read the edges again** to refresh it:

- One value on all edges, or each value with how many edges have it (*3 values on 5 edges: info (3), debug (1), not set (1)*).
- The edges where something outside the file sets the key.
- The clients that set the key themselves.
- For a managed key, the edges whose file does not hold the project's value. A push writes it again.
- A value that weakens an edge's security, named with its effect: `server.insecure_skip_verify: true` (the agent does not verify the controller's certificate, so anyone on the path can pose as the controller) and `telemetry.metrics_otlp_insecure: true` (the metrics collector's certificate is not verified).

:::note[Why "changed on the box" needs a push]
An edge reconnecting with the right version is not sent the file again. A file that changed on the box (for example, reinstalling the component) stays as it is until someone pushes. The page finds these edges by comparing what their files hold with what the project manages.
:::

## One client

On a client's page, **Settings → Process config** shows:

- **On the box now:** the file as the edge has it (credentials masked), each key's value, the version applied from here, and any key set outside the file.
- **This client's overrides:** the client's own values, next to the project's.
- **Push to this client**.

## Who can do what

Project members can read both pages. Changing a value, pushing, and **Stop managing** (the project lets go of the file; the edges keep theirs) are for Admins and Owners.

On an Elchi OS appliance, the controller address, the client's name, BGP and cloud are set on the appliance's console. They are never sent.
