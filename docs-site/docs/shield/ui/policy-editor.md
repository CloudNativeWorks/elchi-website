---
title: "Shield Policy Editor"
sidebar_label: "Policy Editor"
description: Build, test, and deploy Shield policies from the Elchi UI — the Builder, YAML, Data Files, and Test tabs, templates, and Import from Discovery.
sidebar_position: 1
---

Shield policies are authored in the Elchi UI under **Shield → Policies**. Clicking a policy (or **New Shield Policy**) opens the policy editor: a structured **policy builder** where you compose domains, routes, and protections with forms, while the YAML config file — its name, path, and content hash — is generated automatically. Editing is gated to **Admin** and **Owner** roles; everyone else gets a read-only view.

The top bar shows the policy name, the generated config file it becomes on every edge (the name is slugified, e.g. `Api Public` → `api-public.yaml`), the stored version tag, and an **unsaved** marker while you have pending edits. Next to it sit **History**, **Undo**/**Redo**, **Templates**, **Import from Discovery**, **Delete**, **Check**, and the save button — **Create in staging** for a new policy, **Save to staging** for an existing one. Under the bar, a status line says whether the policy is live, staged ahead of production, or not live at all.

:::info
Saving changes **staging** only. The edges keep enforcing **production** and evaluate staging beside it on live traffic; production changes when you **Activate** staging, and then every staged change of the project goes live together. See [Staging, Activate and the Guard](/shield/staging) and [Deploying Policies to Edges](/shield/deployment).
:::

## Check

**Check** (Admin and Owner) judges the policy as edited, together with the rest of the project's staging, with elchi-shield's own validator: the parse, the pinned CRS bundle and the engine compile that an edge runs before a set serves. The control plane runs it (`POST /api/v3/shield/validate`); nothing is saved. The result names the validator release. An edge on another Shield release may judge differently, and its own check still runs before a set serves. A file the edges download from a URL is not judged here: the edges check it themselves.

## The four tabs

### Builder

The visual composer. You define the policy's **domains** (each with one or more `hosts` entries — exact, `*.example.com` wildcard, or `*` catch-all), the **routes** under each domain (path/method/content-type matching plus per-route policy overrides), and the **protections**: each security engine is a toggleable card with its own form. The mode (`block` / `detect` / `shadow` / `off`), fail posture, body-inspection settings, and built-in checks are all set here — see the [policy model](/shield/policies/policy-model) for what these mean.

A route opens on **Which requests**. One sentence on top says what the route takes (*Takes GET and POST requests whose path is /api or below, with X-Tenant equal to "acme".*) and follows every change. Under it: the **path** (segment prefix, prefix, exact or regex, and *Ignore case*), the **methods** as ticks — every method shield accepts, `CONNECT` and `TRACE` included; none ticked means any method — and, folded away until a route uses them, the **Content-Type** and **header** conditions (equals, contains, matches regex, is present, is absent; all must hold). A condition shield would refuse or misread (a header without a name, an empty value) is named under the fields and blocks Save. The route's mode and the rest of its settings sit in **Route policy** below.

If the policy contains content the builder cannot represent, the Builder tab is disabled with a banner and the YAML tab becomes the source of truth (see below).

### YAML

A two-way Monaco editor over the same policy. Normally it mirrors the Builder: edits you type are parsed back into the builder model (after a short debounce), and builder edits regenerate the document. Three situations are surfaced inline:

- **Parse error** — the store is left untouched until the YAML parses again; nothing invalid is applied.
- **Invalid values** — a known enum field carrying a bad value (e.g. `fail_mode: fail_opent`) is flagged as *"shield will reject this config on the edge"*, because Shield strict-decodes its config and would reject the whole document.
- **Unsupported fields** — content the builder can't represent flips the policy into **YAML mode**: the raw text becomes the source of truth, the Builder is disabled, and the banner lists exactly which fields caused it. A **Back to Builder** button returns control by dropping the unsupported fields.

### Data Files

Supporting artifacts referenced by engines: IP threat feeds, GeoIP databases (`.mmdb`), JWT public keys, OpenAPI specs. Two ways to add one:

- **Upload** — the file is read in the browser, its SHA-256 is computed automatically (never typed by hand), and it ships inline with the bundle. Inline content is capped at 3 MiB per project.
- **Fetch from URL** — for large artifacts (up to 512 MiB), the *edge itself* downloads the file. A 64-hex SHA-256 is required: it is the only integrity guarantee for a URL fetch, and the edge rejects the download on a mismatch.

File names keep letters, digits, `.`, `_` and `-`; anything else becomes `-`.

An engine field that reads a file (OpenAPI spec, JWKS, public key, rules file, feeds, GeoIP databases, verified-bot ranges) is a **picker over the policy's Data Files**: it lists them by name, as this tab does, and nothing is typed. The shield reads only data files. The controller refuses a policy — or project defaults, or a backup — whose engine names any other path. This includes a path written in YAML, an edge file outside the data directory, and a data file nobody uploaded. A value the picker does not know (from YAML, or a file since removed) is shown in red with what to do.

The edges of a project share one data directory, so a policy can name another policy's data file. Removing a file that another policy names, by editing or deleting the policy that carries it, is refused with that policy's name: choose another file there first. Project defaults carry no data files; set a file-based protection in a policy's defaults instead.

Data files land on every edge inside Shield's watched config tree (under a `files/` subpath) and are picked from the engine forms in the Builder. The tab shows each file's source, size, and integrity hash.

### Test

A **dry-run** of the policy — no deploy needed. Enter a sample request (method, host, path, optional content type) and the tab shows what the edge would do: the normalized host/path, whether the path hits an **excluded path** (bypasses all inspection), which **domain** matched and via which host entry, which **route** was selected (or the domain default), the effective **mode** and **fail posture**, whether request/response bodies are inspected, and the ordered list of **engines that run**, each tagged `header` or `body` phase. Below that it says in plain words what **is blocked**, what **is changed** (masked) and what **passes without being checked** under the policy in effect. Caveats (e.g. predicates that can't be evaluated without live headers) are listed under the result. The simulation mirrors the edge resolver, so it is the fastest way to prove a policy does what you intend before shipping it.

### Domains and routes inherit protections

A domain's protections apply to its routes; the policy defaults apply to domains and routes without their own. Shield **replaces** the inherited protections whole wherever a scope sets its own — they are never merged. So when a route (or a domain) that inherits protections gets its first one of its own, the editor asks:

- **Start from inherited** (recommended) copies what it inherits — say the WAF and JWT — and adds the new protection. Later changes above no longer reach this route. A copied rate limit counts the route's requests on its own; a copied WAF is compiled once more on the edge.
- **Start empty** adds only the new protection; the inherited ones stop running here.

The texts name the real source of what is inherited: the domain, this policy's defaults, or the project defaults (**Shield → Policies → Project defaults**). Another policy's defaults never reach this policy's domains. The Policy defaults screen offers **Project default** for the mode and the failure posture: unset, the project defaults decide (Block / Fail open when they set nothing). Selecting a domain on the left shows its own **Domain policy** (mode, fail posture) and **Domain protections**.

### Rule traffic

Opened from a domain or route, the WAF Studio's rule library shows each CRS rule's real traffic in that domain — requests matched and blocked in the last hour, day or week — and opens them in Security Events on a click. See [Rule traffic in the WAF Studio](/shield/engines/coraza-waf#rule-traffic-in-the-waf-studio) for what the counts mean.

### History

**History** lists the policy's saved versions (the 50 newest) with who saved them and when. Pick one to see its files side by side with the current ones (secret values shown as a short fingerprint, like in Compare); **Restore** saves that version as a new one, to staging like any save. A policy saved before the history existed gets its stored version recorded at its first edit, without an author, so that edit can be undone too. Each save also carries the version the editor loaded: if someone else saved in between, the save is refused with *"changed since it was loaded; reload it"* instead of overwriting their change.

## Templates and Import from Discovery

- **Templates** opens a drawer of ready-made example policies; picking one loads it into the Builder (or into YAML mode if it uses fields the builder can't represent).
- **Import from Discovery** opens a drawer where you pick endpoints from the API Discovery inventory. The backend suggests protections for them, and the resulting routes and engines are **merged into the policy you are editing** — with a rationale panel above the Builder explaining why each protection was suggested. This also works in the other direction: from an API Discovery finding you can jump straight into creating (or extending) a Shield policy. See [Suggest a Shield policy](/api-discovery/suggest-policy). Import is disabled while a policy is in raw-YAML mode.

## Unsaved changes and validation

The editor keeps a full undo/redo history and guards unsaved edits: the Back button and any in-app link (the sidebar, a link on the page) ask for confirmation before discarding, and closing or reloading the browser tab triggers the browser's leave warning. A draft opened from API Discovery counts as unsaved until it is saved.

Before anything is sent to the backend, the editor blocks saves that the edge would reject anyway:

- the policy needs a name and at least one domain, and every domain needs at least one host (`*` matches any);
- YAML must parse, and known fields must carry valid values;
- an enabled engine missing a required field (one that couldn't function on the edge) blocks the save with the specific problem.

:::tip
These checks mirror Shield's strict config decoding on the edge, so problems surface as readable messages in the editor instead of an opaque reload rejection after deploy. The edge additionally validates every pushed bundle with the real `elchi-shield validate` binary before committing it — see [Deploying Policies to Edges](/shield/deployment).
:::

### Warnings that never block a save

The Builder also points out policies that Shield accepts but that do not do what they read like. They never block a save. Among them:

| Warning | When | What to do |
|---|---|---|
| **No request matches** | A path is not a path a request can have: it does not start with `/`, holds `?` or `#`, or `//`, `/./`, `/../`; or a regex puts text after its end anchor (`^/search/?$2`: nothing can follow the end of the path). | Fix the pattern. |
| **XFCC lets a request without a certificate through** | The XFCC engine has an allow-list (URIs, DNS names, subjects or hashes) but not **Require present**. The allow-list is checked only when a client certificate is forwarded: a request with none passes. | Turn on **Require present**, unless the listener itself refuses connections without a client certificate. |
| **A placeholder is still there** | A value still reads `CHANGE_ME…` (a Discovery suggestion leaves one for a secret it cannot know). Shield accepts it, so the check would run with that value. The warning names the field, never the value. | Set the real value before activating. |
| **No request reaches this route**, **a regex takes this prefix**, **a plain prefix also takes longer words**, … | The route-matching cases described in [Route and Match](/shield/policies/policy-model#route-and-match). | As the warning says. |

## The engine catalog

The Builder surfaces **12 security engines** as protection cards, grouped into three categories, plus DLP:

| Group | Engine | Phase | What it does |
|---|---|---|---|
| Authentication | [JWT](/shield/engines/jwt) | header | Require a valid JWT (issuer/audience/algorithm/claims) verified against a public key or HMAC secret |
| Authentication | [JWKS](/shield/engines/jwks) | header | Validate RS256/ES256 JWTs against a JWK Set from a URL (background-refreshed) or a local file |
| Authentication | [API Key](/shield/engines/api-key) | header | Authenticate by API key (stored hashed) with optional scope→path restrictions |
| Authentication | [HMAC Signing](/shield/engines/hmac-signing) | header | Require HMAC-signed requests: timestamp window + nonce replay protection + optional body digest |
| Authentication | [HTTP Signature (RFC 9421)](/shield/engines/http-signature) | header | Verify standard HTTP Message Signatures over selected message components |
| Authentication | [mTLS Identity (XFCC)](/shield/engines/mtls-xfcc) | header | Authenticate by the client certificate Envoy forwards: SPIFFE/DNS/subject/fingerprint allow-lists |
| Traffic Control | [IP Reputation](/shield/engines/ip-reputation) | header | Block by source IP: CIDR deny/allow lists, threat-intel feed files, GeoIP country/ASN rules |
| Traffic Control | [Rate Limit](/shield/engines/rate-limit) | header | Token-bucket rate limiting per client IP, host, or header value |
| Traffic Control | [Bot Detection](/shield/engines/bot-detection) | header | Layered bot scoring: User-Agent rules, verified-crawler IP checks, JA3/JA4 TLS fingerprints, header heuristics |
| Content Inspection | [WAF — Coraza / OWASP CRS](/shield/engines/coraza-waf) | body | Full web application firewall with the embedded OWASP Core Rule Set |
| Content Inspection | [GraphQL Guard](/shield/engines/graphql) | body | Bound GraphQL query depth/aliases/fields/batch size and block introspection |
| Content Inspection | [OpenAPI Validation](/shield/engines/openapi-validation) | body | Positive security: only requests matching your OpenAPI 3.x spec are allowed |
| Content Inspection | [DLP — Data Loss Prevention](/shield/policies/dlp) | body | Block hard secrets and redact PII in message bodies |

`header`-phase engines are cheap and never buffer the body; `body`-phase engines require body inspection. DLP is technically a built-in body *check* (`checks.body.dlp` on the wire), but the editor presents it alongside the engines because users think of it as one.
