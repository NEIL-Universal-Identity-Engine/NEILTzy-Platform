# Universal Adapter Architecture — Decision Register

**Document ID:** NTP-ADR-ADAPTER-001  
**Parent specification:** [Universal Adapter Architecture](UNIVERSAL-ADAPTER-ARCHITECTURE.md)  
**Status:** Design review — proposed baselines, not yet approved for implementation  
**Scope:** Resolve the open architecture decisions required before adapter implementation.  
**Normative principle:** No Path, No Execution. No Verification, No Success.

## 1. Purpose and decision status

The parent architecture identifies ten open decisions. This register converts them into reviewable proposals with explicit boundaries, rationale, and approval gates.

This document does **not** authorize provider connections, credential provisioning, adapter activation, production deployment, or changes to Root Authority policy.

Decision labels:

- **Proposed baseline:** recommended technical direction for review; not approved.
- **Reserved authority decision:** requires the designated system owner or Root Authority to decide.
- **Evidence required:** cannot be finalized without inspecting the target host/runtime or a real provider contract.
- **Separate specification required:** must be defined by its authoritative component owner before integration.

## 2. Canonical Adapter Manifest

### 2.1 Proposed baseline

Use a versioned, machine-readable JSON manifest as the canonical interchange format. A human-authored YAML representation may be allowed as a build-time convenience only if it is converted to canonical JSON before validation, signing, storage, or registration.

Proposed top-level structure:

```json
{
  "manifest_schema": "neiltzy.adapter-manifest",
  "manifest_schema_version": "1.0.0",
  "adapter": {
    "adapter_id": "urn:neiltzy:adapter:<family>:<publisher-id>:<name>",
    "name": "<human-readable-name>",
    "family": "<registered-family>",
    "package_version": "1.0.0",
    "release_channel": "experimental"
  },
  "publisher": {
    "publisher_id": "<registry-issued-publisher-id>",
    "source": "<repository-or-release-reference>"
  },
  "contracts": [
    {
      "contract_id": "<canonical-contract-id>",
      "version_range": "<explicit-supported-range>"
    }
  ],
  "interfaces": {
    "protocols": [],
    "runtimes": [],
    "platforms": [],
    "schemas": []
  },
  "dependencies": [],
  "capabilities": {
    "provides": [],
    "requires": []
  },
  "permissions": [],
  "data_handling": {
    "classifications": [],
    "retention_profile": "<policy-reference>"
  },
  "resources": {
    "requests": [],
    "limits": []
  },
  "operations": [],
  "health": {
    "check_profile": "<profile-reference>"
  },
  "security": {
    "credential_references": [],
    "provenance_reference": "<evidence-reference>"
  },
  "diagnostics": {
    "error_catalog": "<error-catalog-version>",
    "event_catalog": "<event-catalog-version>"
  }
}
```

The structure is illustrative. It is not yet a published JSON Schema and contains placeholders, not deployable values.

### 2.2 Required validation rules

1. Reject unknown mandatory schema versions.
2. Validate required fields, types, formats, enumerations, and cross-field constraints.
3. Reject duplicate capability, permission, dependency, and operation identifiers.
4. Require explicit contract and schema version ranges; no implicit wildcard compatibility.
5. Reject secret values in manifest fields. Only opaque references to an approved secret facility may appear.
6. Require a verified publisher identity before registry assignment or acceptance of a publisher-scoped adapter ID.
7. Canonicalize the manifest deterministically before computing an integrity digest or signature.
8. Keep mutable runtime evidence (health, quota, live capability availability, current grants) outside the immutable package manifest.

### 2.3 Open schema work

Before implementation, publish a JSON Schema (recommended draft 2020-12, subject to toolchain compatibility), define extension rules, canonicalization rules, size limits, and conformance fixtures. The static validator must test both valid and adversarial manifests.

## 3. Stable identifier namespace

### 3.1 Proposed baseline

Use immutable URN-style identifiers:

- Adapter: `urn:neiltzy:adapter:<family>:<publisher-id>:<adapter-name>`
- Provider: `urn:neiltzy:provider:<provider-family>:<provider-id>`
- Contract: `urn:neiltzy:contract:<domain>:<contract-name>`
- Capability: `urn:neiltzy:capability:<domain>:<capability-name>`

Rules:

- Lowercase ASCII slugs; define a strict allowed-character set in the schema.
- IDs are immutable after registry issuance.
- Human-readable names and display labels may change without changing IDs.
- Publisher IDs must be issued or verified by the registry; a manifest must not self-assert a trusted publisher namespace.
- A transferred or renamed repository does not automatically transfer publisher authority or signing identity.
- Deprecated IDs remain reserved and are never silently reassigned.

### 3.2 Reserved authority decision

The owning governance authority must approve the namespace root, registry issuer, publisher enrollment, ownership transfer, and collision-resolution policy. Until then, the URN shape is a proposal only.

## 4. Contract registry

### 4.1 Proposed baseline

Use a logical registry API and storage contract independent of a specific database or vendor. The registry should store immutable contract versions and separately track mutable lifecycle metadata.

Minimum record fields:

- contract ID and immutable version;
- owner system and responsible repository;
- schema references and integrity digests;
- compatibility policy and deprecation status;
- required capabilities and security classification;
- test/conformance evidence references;
- publication timestamp and supersession links.

A published contract version is immutable. Corrections create a new version or an explicit superseding record; they do not rewrite historical meaning.

### 4.2 Evidence required

Select database, API transport, replication, signing, and availability guarantees only after the target runtime and operational requirements are known. Do not select D1, a cloud vendor, or a particular registry product as a universal assumption.

## 5. Trust, provenance, and key lifecycle

### 5.1 Proposed baseline

Separate these concerns:

1. **Publisher identity:** who is responsible for the adapter.
2. **Artifact provenance:** where and how the package was built and released.
3. **Artifact integrity:** whether the bytes match the declared digest.
4. **Authorization:** whether this adapter may perform a requested operation.
5. **Runtime trust:** whether current evidence permits execution in this host context.

A valid package signature does not itself grant runtime permissions.

### 5.2 Proposed controls

- Trust anchors and privileged grants remain under designated Root Authority governance.
- NUIE owns identity, trust validation, grant semantics, and the identity/authorization integration contract.
- Private signing keys remain outside source control and client bundles.
- Key IDs, validity windows, rotation, revocation, compromise response, and historical verification rules must be explicit.
- Unknown, expired, revoked, wrong-audience, or invalid evidence blocks protected operations.
- Trust evidence and grant decisions are auditable without recording private keys or bearer secrets.

### 5.3 Reserved authority decision

Root Authority must approve trust-anchor enrollment, signer authorization, key rotation/revocation authority, emergency compromise handling, and delegation boundaries. This register does not create or assign authority.

## 6. Capability evidence freshness

### 6.1 Proposed baseline

Every dynamic capability observation must carry:

- capability and adapter/provider instance IDs;
- evidence source and method;
- observed-at timestamp;
- expiry or revalidation deadline;
- permission context used for the observation;
- availability state and restrictions;
- evidence integrity/reference.

Use policy profiles rather than one global time-to-live:

- **Static declaration:** package-level intent; never sufficient proof of live availability.
- **Discovery metadata:** refresh on provider/configuration change and according to provider cache semantics.
- **Quota/health evidence:** short-lived and refreshed before high-impact use where practical.
- **Permission/grant evidence:** validity follows the authoritative grant expiry/revocation source; do not extend locally.
- **Sensitive device/runtime capability:** revalidate after host, session, permission, or runtime changes.

When evidence expires or becomes unavailable, state becomes UNKNOWN; do not silently treat it as available. The policy owner must set numeric freshness windows for each capability class before production use.

## 7. Canonical error registry

### 7.1 Proposed baseline

Use stable, namespaced, machine-readable error codes. Suggested domains:

- `ADAPTER_MANIFEST_*`
- `ADAPTER_IDENTITY_*`
- `ADAPTER_TRUST_*`
- `ADAPTER_COMPATIBILITY_*`
- `ADAPTER_CAPABILITY_*`
- `ADAPTER_PERMISSION_*`
- `ADAPTER_PROTOCOL_*`
- `ADAPTER_PROVIDER_*`
- `ADAPTER_RESOURCE_*`
- `ADAPTER_LIFECYCLE_*`
- `ADAPTER_AUDIT_*`

Each code definition must include:

- stable code and owning domain;
- safe public message and internal diagnostic description;
- retry classification (never, conditional, safe);
- whether operation outcome is known, failed, or indeterminate;
- whether reconciliation is required;
- severity and recommended operator action;
- redaction requirements.

Do not derive retryability from HTTP status alone. A timeout after a state-changing request may have an indeterminate outcome and require reconciliation.

### 7.2 Open work

Publish a versioned catalog and conformance tests. Domain owners must approve mappings from their provider-specific errors.

## 8. Adapter isolation primitive by host

### 8.1 Proposed baseline

Define an isolation capability profile, not one universal implementation primitive:

- **Profile A — Managed process/container isolation:** where the host supports a separate process or container with enforceable resource and permission boundaries.
- **Profile B — Runtime isolate/sandbox:** where the host exposes a documented isolate or sandbox with enforceable limits.
- **Profile C — In-process constrained adapter:** only for environments where stronger isolation is unavailable; must be explicitly classified as weaker and limited to trusted, low-risk adapters.

Every host adapter must declare its actual isolation profile, enforceable controls, limitations, and test evidence. If required isolation is unavailable, reject activation or require an explicit risk exception from the appropriate authority. Never describe an in-process boundary as equivalent to a process/container boundary.

### 8.2 Evidence required

Choose the concrete primitive only after target hosts (for example, Workers, browser, Android host, desktop host) and their supported APIs are individually inspected and tested.

## 9. Secret-manager interface

### 9.1 Proposed baseline

Adapters consume opaque credential references through a narrow secret-provider interface. The adapter manifest and registry store references and metadata, never secret values.

Logical operations:

- resolve an authorized secret reference for a specific adapter, provider, operation, and audience;
- return short-lived material only to the approved execution boundary;
- refresh or rotate through the owning credential workflow;
- revoke or invalidate a reference;
- emit redacted audit events for access decisions.

Requirements:

- least-privilege binding to adapter identity and provider audience;
- no secret return to browser/UI or logs;
- no cross-adapter secret sharing by default;
- explicit expiry and revocation behavior;
- secret access failures fail closed for protected operations.

### 9.2 Evidence required

The concrete backend (host binding, managed secret store, or other approved facility) is selected per deployment environment. No provider is assumed to be universally available.

## 10. Audit delivery guarantees

### 10.1 Proposed baseline

Use a durable event/outbox abstraction where the host supports it, with unique event IDs and idempotent ingestion. Separate operational telemetry from security/audit records.

Define delivery classes:

- **Security-critical audit:** durable acceptance is required before or atomically with the protected state change where technically possible. If the required audit guarantee cannot be met, block the high-impact operation or apply an explicitly approved degraded policy.
- **Operational diagnostics:** bounded buffering and retry may be used; dropped telemetry must be counted and surfaced.
- **Metrics/traces:** best-effort delivery may be acceptable under an explicit retention and loss policy.

At-least-once delivery plus consumer deduplication is the proposed default where exactly-once delivery cannot be guaranteed end-to-end. Never claim exactly-once without proof across the full path.

### 10.2 Open work

The audit owner must define retention, integrity protection, access controls, delivery SLOs, outage behavior, and evidence export. Do not select a vendor or promise durability beyond the selected host's guarantees.

## 11. Mells Compute Engine ↔ NEIL OS contract

**Status: Separate specification required — intentionally unresolved.**

The only currently established architectural fact is that Mells Compute Engine is a separately named foundational component of NEILTzy AI and must not be conflated with NEIL OS Resource & Compute Manager.

Before defining an adapter, the component owner must specify:

- responsibility and non-responsibility boundaries;
- compute request and result semantics;
- supported workload classes and execution model;
- resource description and measurement model;
- quota, scheduling, cancellation, timeout, and failure behavior;
- data locality and confidentiality requirements;
- authority and permission requirements;
- telemetry and verification evidence;
- versioning and compatibility expectations.

NEIL OS may expose authorized host resource capabilities through its own contract. Mells Compute Engine may request or coordinate compute only through an approved interface. Neither side may assume direct GPU, VRAM, device, or host control without verified host capability and permission evidence.

No internal Mells implementation, algorithm, provider, or hardware access model is asserted here.

## 12. Approval matrix

| Decision area | Proposed owner for review | Required evidence/approval |
|---|---|---|
| Manifest schema and validation | Universal Adapter architecture owner | Schema, fixtures, validator tests |
| Identifier namespace and publisher enrollment | Platform governance / Root Authority | Namespace and ownership policy |
| Contract registry | Platform architecture + system owners | Registry API/storage contract |
| Trust and key lifecycle | Root Authority + NUIE | Signed-grant and key lifecycle review |
| Capability freshness | Adapter domain owners + host owners | Evidence classes and numeric policies |
| Error registry | Adapter architecture + domain owners | Versioned catalog and mapping tests |
| Isolation profiles | NEIL OS + host/runtime owners | Per-host capability and isolation tests |
| Secret interface | NUIE/security + deployment owners | Secret access contract and redaction tests |
| Audit delivery | Security/audit owner + host owners | Delivery, outage, retention, integrity tests |
| Mells compute contract | Mells Compute Engine owner + NEIL OS owner | Dedicated approved specification |

The proposed owner assignments are review routing, not a grant of authority.

## 13. Exit gates before implementation

Architecture Stage 1 is not complete until:

1. The manifest schema and identifier policy are approved.
2. Contract registry semantics and immutable version rules are approved.
3. Trust-anchor and key lifecycle decisions are approved by the designated authority.
4. Capability freshness profiles are defined for the first adapter.
5. Error catalog and operation-outcome semantics are defined.
6. A concrete target host and its isolation limits are documented.
7. The secret-provider interface is approved for that host.
8. Audit delivery and failure behavior are approved.
9. The first adapter's domain contract and conformance tests are selected.
10. The Mells Compute Engine contract is separately approved before any Mells integration is attempted.

After approval, Stage B may implement a static manifest validator without connecting to external providers. Provider activation remains a later, separately gated stage.

## 14. Current maturity statement

This register is **Specified / Proposed for Review**. It is not an approved implementation contract, not a completed security review, and not evidence that any adapter is active. Each decision must move through review, approval, implementation, testing, and validation with recorded evidence.
