---
title: Backup & Restore
description: "Export and re-import an Elchi project's platform state, validate a backup before applying it, inspect its metadata, and clean up a retired Envoy version."
sidebar_position: 6
tags: [administration, backup, maintenance]
---

Elchi's **Maintenance** tools let you snapshot a project's configuration to a portable JSON file, move it between projects or environments, and clean up resources left behind by retired Envoy versions. Find them under **Settings → Maintenance**, which has two sub-tabs: **Cleanup** (shown first) and **Backup & restore**. Every operation here is restricted to **Owner/Admin** roles.

## What a backup contains

A backup is **project-scoped** — it captures everything that belongs to one project, as a single JSON document. Included collections:

| Area | Collections |
| --- | --- |
| Settings | projects, users, groups, settings |
| Envoy / xDS resources | secrets, endpoints, extensions, clusters, virtual_hosts, routes, filters, listeners, bootstrap, tls |
| Templates | resource_templates, snippets, scenarios |
| Services | clients, services, admin_ports, waf |
| ACME | acme_accounts, acme_dns_credentials, acme_temp_keys, acme_certificates |

Some things are deliberately **not** in a backup:

- **Shared/global resources** (those with no project) and, unless you opt in, **default resources** are excluded.
- **API Discovery / collector data** (`api_inventory`, `api_collector_config`, threat-intel and baseline collections) is never exported — that inventory is rebuilt from live traffic, not restored.
- **Incidents, attacks and the attack tracker's settings** are not exported. After a restore into another installation, set the thresholds again in **Threats → Settings**.
- **User sessions and two-factor secrets** are stripped from every exported user record.
- **Password hashes** are only in a backup an **Owner** exports. In an Admin's backup, the users come without them: after a restore, their accounts exist but local users cannot sign in until an admin sets a new password. LDAP users are not affected. The file's `metadata.password_hashes` says which kind it is (`true` or `false`); a file without the field is from an older version and does carry the hashes.
- **Platform credentials** — the discovery token, API and client tokens, cloud credential secrets, the LDAP bind password, the GSLB DNS secret, and the syslog client key — are stripped. Enter them again after a restore into another installation.

:::warning[Backups contain secrets]
A backup file still carries sensitive material: the project's full configuration, TLS private keys, ACME accounts and DNS credentials (encrypted with the installation's key), and, when an Owner exported it, password hashes. Treat the downloaded JSON as a secret: store it encrypted and restrict who can read it.
:::

## Exporting a backup

**UI — Settings → Maintenance → Backup & restore → Export backup:**

1. Toggle **Include system/default resources in the backup** if you want the platform's default resources in the file (off by default).
2. Optionally add a **Description** (up to 200 characters).
3. Click **Create & download backup** and confirm with **Create Backup**. The browser downloads `backup-project-<backup_id>.json`, and a summary modal reports the backup ID, project, total resource count, and size.

**API:**

```bash
curl -X POST "$ELCHI/api/v3/setting/maintenance/backup/export?project=$PROJECT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
        "backup_type": "project",
        "project_id": "'$PROJECT_ID'",
        "include_defaults": false,
        "description": "pre-upgrade snapshot"
      }' \
  -o backup-project.json
```

:::note[Project-scoped only]
Backups are project-scoped in practice — supply the `project_id`. An Admin can export a project in their own scope; an Owner can export any project. The request body is capped at 100 MB.
:::

## Inspecting a backup before you restore

Two read-only endpoints let you check a file without touching any data (both Owner/Admin):

- **Metadata** (`POST .../backup/metadata`) — returns just the backup's header: backup ID, type, project, the Elchi version that produced it, who created it and when, the description, and per-collection resource counts. Use it to identify an unlabeled file.
- **Validate** (`POST .../backup/validate`) — checks the file is structurally sound: required metadata is present, the backup type is valid, and there are **no duplicate resource IDs**. Returns `valid`, `warnings`, and `errors`.

In the UI you don't call these directly — selecting a file for import runs validation and a dry-run automatically (see below).

## Restoring (importing) a backup

Import re-homes every resource in the file into a **target project** you specify, and is **destructive**: a resource or service whose ID already exists in the target is **fully replaced**; new ones are inserted. What makes the project run (its settings, clients, users, and WAF configuration) is only added where it is missing, never replaced.

Key behaviors and safeguards:

- **The target project must already exist** — import never creates or overwrites projects; it only imports resources into an existing one. Create the project first.
- **Validation runs first.** A structurally invalid backup is rejected before any write.
- **Dry-run preview.** With `dry_run: true`, no data is written — you get a preview of how many resources would be created, updated, skipped, and failed.
- **Resource permissions are cleared** on import (imported resources come in with empty user/group ACLs, for safety) — re-grant access afterward.
- **User accounts are never replaced.** A user whose username or ID already exists on the installation is skipped and reported as a warning.
- **Project settings are never replaced.** A target project that already has a settings document keeps it whole, even if it only holds a token. The import warning names the parts of the file's settings that were not restored (for example the CRS pin, the Shield defaults, or an edge configuration): set them again by hand.
- **Clients are never replaced.** A client ID that is already registered on the installation keeps its record and is reported as a warning.
- **A project has one WAF (Shield) configuration and one AI gateway configuration.** If the target has a Shield configuration, it is kept and the file's is skipped. The same goes for an AI gateway configuration, unless it is the one the backup was taken from: that one is restored over itself. An AI gateway configuration in the file is restored whole or not at all; a document of a kind this Elchi version does not know is left out and named.
- **Unknown fields are dropped.** Fields a document has that this Elchi version does not know (a file from a newer version) are left out and named in a warning. A document whose known fields do not have the expected form is not restored.
- **Work in progress is not restored.** Job references, the state of a CRS rollout, a CRS trial that was still installing, and steps an HA pair was still waiting for are left out. A certificate whose renewal or verification was running comes back as failed, with a note: start it again on its page.
- **Default/system resources are skipped**, and every project reference is remapped to the target project.
- **Name conflicts are non-fatal.** A resource that collides on name/version but has a different ID is left as-is and reported as a warning.

**UI flow — Import backup** (imports into the current project):

1. Click **Select backup file** and pick the `.json` file. Elchi auto-validates its structure and runs a **dry-run**, then shows an **Import Preview (Dry Run)** modal (**Total Resources**, **Will Create** / **Will Update** / **Will Skip** / **Will Fail** counts, plus any errors and warnings).
2. The **Import backup** button appears only when the dry-run reports **zero failures**.
3. Click it, confirm with **Yes, Import Now**, and the real import runs. The result modal breaks down created/updated/skipped/failed per resource type and lists the warnings, users first.

**API:**

```bash
# Dry run first — no writes, just a preview
curl -X POST "$ELCHI/api/v3/setting/maintenance/backup/import" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "backup_data": '"$(cat backup-project.json)"',
        "target_project": "'$TARGET_PROJECT'",
        "dry_run": true }'

# Then the real import (dry_run: false)
```

A fully successful import returns `200`; a partial import (some collection failed) returns `206 Partial Content` with per-collection details.

### When to use it

- **Before a risky change or upgrade** — export a snapshot you can re-import if you need to roll back.
- **Promoting config** between projects or environments (e.g. staging → production) — export from one, import into the target project.
- **Migrating a project** to a new platform instance.

## Version cleanup

When you retire an Envoy version, its xDS resources can linger. **Settings → Maintenance → Cleanup** removes resources tied to a specific version within a project.

1. **Version** — the version whose resources you want to remove. The list shows the versions that have documents in the project, each with its resource count; a version that still has listeners (or ACME certificates that exist only on it) is disabled.
2. **Cleanup mode** — **All resources**, **Default resources only**, or **User resources only** (keep defaults).
3. Click **Clean up resources** and confirm.

Safeguards:

- **Active listeners block cleanup.** If any listener still uses that version in the project, the operation aborts with a conflict and deletes nothing — delete or migrate the listeners first.
- Only xDS resource collections are affected (clusters, routes, endpoints, filters, extensions, secrets, bootstrap, virtual_hosts, tls). Discovery/collector data is never touched.
- There is **no dry-run** for cleanup — the confirmation modal is the last checkpoint, and the action can't be undone.

**API:**

```bash
curl -X DELETE \
  "$ELCHI/api/v3/setting/maintenance/cleanup/versions/$VERSION?project=$PROJECT_ID&mode=non-default-only" \
  -H "Authorization: Bearer $TOKEN"
```

The response reports per-collection deleted counts and the total.

## Related

- [Authentication & Access](/administration/auth-and-access) — the Owner/Admin roles these tools require.
- [Envoy versions & upgrades](/envoy-configuration/versions-and-upgrades) — retiring a version before cleanup.
