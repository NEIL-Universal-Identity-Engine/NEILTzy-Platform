# Universal Adapter Architecture

**Document ID:** NTP-ARCH-ADAPTER-001  
**Scope:** Cross-system adapter architecture for NEILTzy Platform, NEIL OS, NEILTzy AI, NUIE, and approved external providers  
**Status:** Architecture specification — not an implementation or activation claim  
**Normative principle:** No Path, No Execution. No Verification, No Success.

## 1. Purpose

Define a consistent, secure, versioned way for independently developed systems, providers, runtimes, protocols, storage services, devices, and applications to interoperate without coupling the ecosystem to one vendor, framework, or execution environment.

An adapter is a controlled boundary component. It translates a declared external contract into a declared internal contract while enforcing compatibility, capability, identity, authorization, resource, lifecycle, and failure policies.

An adapter is not:
- A generic proxy with unrestricted credentials.
- A mechanism for bypassing host operating-system controls.
- A source of authority that can grant itself permissions.
- Proof that a provider or hardware capability is available.
- A guarantee that two systems are compatible merely because they use the same protocol name.

## 2. Architectural principles

1. **Contract before connection:** define both sides of the interface before implementation.
2. **Least privilege:** grant only the minimum capability, scope, audience, and duration required.
3. **Capability truthfulness:** advertise only capabilities verified from provider metadata, runtime negotiation, or an authorized probe.
4. **Compatibility before activation:** validate protocol, contract, runtime, schema, dependencies, and security requirements.
5. **Identity is not authority:** authenticated identity does not automatically grant application or system permissions.
6. **Fail closed for protected operations:** missing, invalid, expired, or ambiguous trust evidence blocks protected actions.
7. **Isolation by default:** adapter failure must not silently corrupt unrelated adapters or core services.
8. **Observable lifecycle:** every state transition and security-relevant decision must be diagnosable without logging secrets.
9. **Provider neutrality:** provider-specific behavior stays behind an adapter and explicit mapping.
10. **Host authority is final:** adapters cannot exceed the permissions exposed by the host OS, runtime, or service provider.
11. **No silent fallback:** fallback is allowed only when policy says it is safe and the alternate path satisfies the same security and data semantics.
12. **Evidence-based maturity:** a contract, manifest, or menu entry is not proof of implementation.

## 3. Scope and adapter families

The Universal Adapter Layer is a family of adapter implementations governed by shared contracts. It is not one monolithic adapter class.

| Adapter family | Boundary it connects | Examples of normalized concerns |
|---|---|---|
| Identity & authentication | Identity provider ↔ NUIE | issuer, subject, proof, transaction, session |
| AI / inference | NEILTzy AI ↔ model or inference provider | model capability, input/output schema, quota, timeout |
| Runtime / application | NEIL OS ↔ host runtime or application | lifecycle, execution context, events, cancellation |
| Storage / data | NEIL OS or NUIE ↔ storage provider | object/key operations, consistency, access scope |
| Network / messaging | Internal service ↔ external endpoint or broker | transport, delivery semantics, retries, rate limits |
| I/O / device | NEIL OS ↔ host-exposed device or service API | device capability, permission, event stream |
| Observability | System ↔ telemetry provider | health, metrics, traces, audit event delivery |

These are categories, not a declaration that all listed providers or adapters exist. Each family requires its own domain-specific contract and test suite.

## 4. Responsibility boundaries

- **NEILTzy Platform:** maintains cross-system architecture references and shared ecosystem conventions.
- **NEIL OS:** owns application/runtime lifecycle, managed resource policy, and host-based I/O integration.
- **NUIE:** owns identity, authentication, authorization, trust, authority grants, and identity-provider adapter semantics.
- **NEILTzy AI:** owns AI task orchestration and provider selection within granted capabilities.
- **NEILTzy Core:** owns the named core intelligence and decision logic within NEILTzy AI.
- **Mells Compute Engine:** remains a separately named compute component; its internal design and adapter contract require a dedicated approved specification.
- **NEIL Setting:** owns configuration and governance specifications; a setting is not active until implemented and verified.
- **Host OS / provider:** retains control over host privileges, physical devices, provider quotas, and APIs it exposes.

An adapter must not take over another system's authority. For example, an AI provider adapter cannot grant a user identity privileges, and an I/O adapter cannot bypass Android or desktop permission prompts.

## 5. Universal Adapter Contract

Every adapter implementation MUST define the following contract fields before registration.

### 5.1 Adapter identity and provenance

- Stable `adapter_id` (immutable, namespaced identifier).
- Human-readable name and adapter family.
- Publisher / owner identity.
- Adapter package version.
- Source repository and immutable release/artifact reference.
- Integrity digest and signature/provenance evidence where supported.
- Lifecycle state and release channel (experimental, staging, stable, deprecated, revoked).

### 5.2 Interface and compatibility

- Internal contract identifier and supported contract version range.
- External provider/service identifier.
- Protocol name and supported protocol versions.
- Runtime and platform constraints.
- Input/output schema identifiers and versions.
- Required dependencies and their version ranges.
- Explicit compatibility evidence and known limitations.

### 5.3 Capabilities and permissions

- Capabilities provided.
- Capabilities required from the provider/host.
- Permissions requested, each with scope, audience, purpose, and duration.
- Data classifications handled.
- Resource requirements and declared limits.
- Whether the capability is optional, required, read-only, or state-changing.

### 5.4 Operational behavior

- Initialization and shutdown behavior.
- Health-check semantics and probe cost.
- Timeout, cancellation, retry, backoff, and rate-limit behavior.
- Idempotency and duplicate-request handling.
- Error mapping and recovery behavior.
- Diagnostics and audit event definitions.
- Data retention and secret-handling requirements.

### 5.5 Contract invariants

An adapter MUST NOT:
- Self-approve its registration or requested permissions.
- Claim capabilities not supported by the connected provider and host.
- downgrade security requirements without an explicit policy decision.
- treat an unknown compatibility result as compatible.
- silently change identity, audience, endpoint, or data semantics.
- retry non-idempotent state-changing operations without deduplication or reconciliation.
- log access tokens, refresh tokens, private keys, passwords, or sensitive payloads.
- report success before the external operation and required postconditions are verified.

## 6. Provider and protocol mapping

Provider mapping separates the ecosystem's canonical operation from vendor-specific APIs.

### 6.1 Mapping layers

1. **Domain operation:** the business/system intent (for example, authenticate identity, generate response, read object, publish event).
2. **Canonical internal contract:** normalized request, response, error, identity context, and metadata.
3. **Adapter mapping:** translation from canonical fields to provider-specific endpoints, claims, schemas, and semantics.
4. **Provider protocol:** actual wire protocol and version (for example, OIDC, OAuth 2.0, HTTPS/JSON, WebSocket, S3-compatible API, or a runtime-specific API).
5. **Host transport/runtime:** the actual network, runtime, device, and permission surface available to the adapter.

A protocol match alone is insufficient. The provider's semantics, scopes, claims, consistency, limits, and security properties must also match the requested contract.

### 6.2 Provider mapping registry

The registry should store, at minimum:

| Field | Meaning |
|---|---|
| provider_id | Stable provider/service identifier |
| adapter_id | Adapter responsible for the mapping |
| provider_family | Identity, AI, storage, runtime, messaging, device, etc. |
| protocol + version | Actual protocol supported |
| contract_id + version | Canonical internal contract |
| endpoint/discovery reference | Non-secret configuration reference |
| schema mapping | Request/response/claim transformation version |
| auth mechanism | Declared authentication method; no secret values |
| capability mapping | Provider features mapped to canonical capabilities |
| limits | Provider-returned quotas/rate limits and configured local limits |
| data region/classification | Only when known and required |
| compatibility status | Pass, conditional, fail, or unknown |
| evidence | Test, discovery, metadata, and validation references |

Credentials are stored only in an approved secret manager or protected runtime binding. They must never be stored in this registry as plaintext.

### 6.3 Mapping rules

- Preserve source identifiers and issuer context where identity semantics require it.
- Never map an unverified email or display name into a trusted immutable identity key.
- Preserve provider error meaning in a canonical error taxonomy; do not convert all errors into generic success/failure.
- Normalize units only when the source unit and conversion are explicit.
- Preserve pagination, ordering, consistency, and delivery semantics.
- Record unsupported provider features as unsupported; do not simulate them as if native.
- Keep provider-specific fields in a namespaced extension object rather than silently changing canonical fields.

## 7. Compatibility validation

Compatibility is a gated decision, not a best-effort guess.

### 7.1 Required checks

1. Adapter package integrity and provenance.
2. Adapter identity and publisher trust.
3. Contract ID and version range.
4. Protocol and protocol version.
5. Request/response schema compatibility.
6. Runtime/platform constraints.
7. Dependency availability and version constraints.
8. Required capability availability.
9. Permission and authority validity.
10. Security posture and data-handling policy.
11. Resource limits, quotas, and timeout support.
12. Required test evidence and release-channel policy.

### 7.2 Decision outcomes

- **PASS:** all mandatory requirements are satisfied.
- **CONDITIONAL:** compatible only under explicitly recorded restrictions or optional-feature exclusions.
- **FAIL:** a mandatory requirement is violated.
- **UNKNOWN:** evidence is missing, stale, or inconclusive.

Only PASS may activate by default. CONDITIONAL requires an explicit policy rule and recorded approval for the restricted use case. FAIL and UNKNOWN must not activate.

### 7.3 Compatibility predicate

For a requested operation:

`Compatible = ContractMatch ∧ ProtocolMatch ∧ SchemaMatch ∧ RuntimeMatch ∧ CapabilityMatch ∧ TrustValid ∧ PermissionValid`

This is a logical gate, not a performance score. A false or unknown mandatory term blocks activation.

### 7.4 Version policy

- Version adapter packages independently from providers and contracts.
- Track package, protocol, API, schema, and policy versions separately.
- Use explicit supported ranges and a tested compatibility matrix.
- Reject untested breaking changes.
- Do not force every ecosystem component to share one version number.
- Deprecation must include a migration window and a documented replacement path where feasible.

## 8. Capability detection

Capability detection determines what the provider and host can actually do for a specific adapter instance.

### 8.1 Evidence sources

- Static adapter manifest.
- Provider discovery document or API metadata.
- Authenticated capability negotiation.
- Authorized, bounded runtime probe.
- Host runtime/device API declaration.
- Recent health and quota response.

Static declarations express intent; they do not alone prove live availability.

### 8.2 Capability record

Each capability record should include:
- stable capability ID and version;
- provider/adapter instance;
- operation and data scope;
- availability state (available, unavailable, degraded, unknown);
- evidence source and timestamp;
- permission required and current grant state;
- quota/rate limit when actually returned;
- expiry or revalidation policy;
- restrictions and known limitations.

### 8.3 Detection rules

- Probe only through authorized interfaces.
- Keep probes bounded, rate-limited, and side-effect-free.
- Do not infer physical CPU, GPU, VRAM, camera, filesystem, or device access from a cloud service name.
- Treat missing telemetry as unknown, not zero and not unlimited.
- Revalidate time-sensitive capabilities after credential, provider, runtime, permission, or configuration changes.
- Capability disappearance must stop new protected operations and trigger the defined drain/recovery policy.

## 9. Permission and trust boundary

### 9.1 Authority chain

1. Root Authority retains ultimate authority for privileged grants.
2. NUIE validates identity, trust evidence, grants, scopes, audience, expiry, and revocation where integrated.
3. NEIL OS enforces permissions for managed applications, runtime, and resources.
4. The host OS/runtime/provider remains authoritative for its own permission and resource boundary.
5. The adapter receives only a scoped execution context and cannot elevate itself.

### 9.2 Permission request tuple

A permission request should bind:
- requesting principal and adapter identity;
- requested capability and exact operation;
- resource and scope;
- audience / target system;
- purpose and data classification;
- allowed effect (read, write, execute, administer);
- expiry and revocation reference;
- transaction/request binding where replay or substitution is a risk.

A grant for one resource, audience, or operation must not be reused for another.

### 9.3 Enforcement requirements

- Least privilege and deny-by-default.
- Explicit consent/approval for sensitive or high-impact actions.
- Expiring and revocable grants.
- Separation of authentication from authorization.
- No secret exposure to UI/client code or diagnostics.
- Fail closed if trust or authorization cannot be established.
- Host permission denial always overrides adapter intent.
- Adapter credentials must be scoped to the minimum required provider operations.

## 10. Adapter lifecycle

The lifecycle must be deterministic and observable.

`DISCOVERED → REGISTERED → VALIDATING → READY → CONNECTING → ACTIVE → DRAINING → STOPPED`

Additional terminal/exception states:
- **REJECTED:** manifest, integrity, trust, or compatibility validation failed.
- **DEGRADED:** health or capability is reduced; policy limits or blocks affected operations.
- **FAILED:** unexpected runtime failure; isolate and clean up.
- **REVOKED:** trust or permission grant was revoked; protected work is stopped.
- **QUARANTINED:** suspected compromise or integrity anomaly; no new work is accepted.

### Lifecycle rules

- Registration does not imply activation.
- Validation must complete before connection or protected operation.
- Activation requires valid compatibility, capability, permission, and trust evidence.
- Connection must use the configured endpoint and authenticated identity context.
- Draining stops new work and allows bounded completion/cancellation of in-flight work.
- Stop must release resources and revoke ephemeral credentials where applicable.
- Revocation must take effect for new operations immediately and handle in-flight work according to risk policy.
- Invalid transitions are rejected and audited.
- Re-registration must not silently inherit stale grants or capability evidence.

## 11. Failure isolation and recovery

### 11.1 Failure domains

- Discovery failure.
- Authentication or trust failure.
- Authorization denial/revocation.
- Protocol or schema mismatch.
- Provider timeout/unavailability.
- Rate limit/quota exhaustion.
- Data integrity or semantic mismatch.
- Runtime crash/resource exhaustion.
- Dependency failure.
- Audit/diagnostic delivery failure.

### 11.2 Isolation controls

- Per-adapter execution boundary where supported.
- Bounded concurrency, queues, memory, and request budgets.
- Timeouts and cancellation propagation.
- Circuit breaker or equivalent health gate for repeated transient failures.
- Bulkheads so one provider cannot exhaust unrelated adapter capacity.
- Idempotency keys for retryable state-changing requests.
- Deduplication and transaction reconciliation where provider semantics require it.
- No cross-adapter secret or mutable-state sharing by default.

### 11.3 Retry and fallback policy

Retry only when the error is transient, the retry budget remains, and the operation is safe to repeat or protected by idempotency/deduplication.

Do not retry:
- invalid credentials or revoked grants without a new authorized credential flow;
- permission denials;
- contract/schema incompatibility;
- integrity/signature failures;
- non-idempotent state-changing operations without a deduplication mechanism.

Fallback is allowed only when:
- policy explicitly permits it;
- the alternate adapter independently passes trust, compatibility, and permission checks;
- data residency, privacy, identity, and transaction semantics remain acceptable;
- the user/system is not misled about changed behavior;
- the operation is safe to replay or reconcile.

No silent downgrade of security, model quality requirements, data protection, or authorization is permitted.

### 11.4 Recovery sequence

`DETECT → CLASSIFY → ISOLATE → STOP/REJECT NEW WORK → PRESERVE EVIDENCE → CLEAN UP → REVALIDATE → CONTROLLED RECONNECT`

Recovery must not erase audit evidence or restore stale permissions. If external state may have changed, reconcile before retrying.

## 12. Diagnostics, audit, and privacy

Each adapter should emit structured events for:
- registration and validation result;
- compatibility decision and evidence version;
- capability discovery/change;
- permission request, grant, denial, expiry, and revocation;
- connection and lifecycle transitions;
- operation outcome and canonical error code;
- degradation, isolation, recovery, and shutdown.

Events should include correlation IDs, adapter/provider IDs, contract versions, timestamps, and outcome codes. Do not log secrets, full tokens, private keys, or unnecessary personal/sensitive payloads. Apply purpose limitation, access control, retention limits, and protected audit delivery.

## 13. Canonical operation envelope

The exact machine schema must be versioned separately. The logical envelope should carry:

- `contract_id` and `contract_version`
- `operation_id` and `correlation_id`
- `adapter_id` and `provider_id`
- `principal_context` (reference/claims required for policy, not raw credentials)
- `target_resource` and `scope`
- `requested_capabilities`
- `deadline`, cancellation reference, and idempotency key when applicable
- `request_schema_version` and payload
- `data_classification`
- `policy_context`

The response envelope should carry outcome, canonical error code if any, provider correlation reference, response schema version, verified postconditions, and diagnostic reference. It must not contain secrets.

## 14. Verification gates

Before an adapter is considered usable, test:

1. Manifest and schema validation.
2. Contract compatibility, including unsupported and breaking versions.
3. Protocol negotiation and malformed responses.
4. Capability truthfulness and capability disappearance.
5. Least-privilege and denied-permission paths.
6. Expired, revoked, replayed, and wrong-audience grants.
7. Provider timeout, rate limit, outage, and malformed payloads.
8. Retry/idempotency and duplicate delivery.
9. Failure isolation and resource exhaustion.
10. Secret redaction and privacy/retention behavior.
11. Drain, stop, reconnect, and recovery.
12. Target-runtime integration and reproducible test evidence.

A first provider must pass its full relevant test matrix before additional providers are enabled.

## 15. Implementation sequence

**Stage A — Specification:** approve canonical terms, adapter manifest, operation envelope, error taxonomy, lifecycle, and authority boundaries.

**Stage B — Static validator:** validate manifest identity, schema, versions, dependencies, capabilities, and permissions without connecting to providers.

**Stage C — Registry and policy:** add trusted registration, provenance, grant lookup, revocation, and compatibility decisions.

**Stage D — One adapter:** implement one narrowly scoped adapter and test positive, negative, replay, timeout, and recovery paths.

**Stage E — Runtime isolation:** add bounded execution, cancellation, health, diagnostics, and resource controls.

**Stage F — Provider expansion:** add additional adapters only after the first adapter is validated and reusable contract tests pass.

**Stage G — Ecosystem integration:** connect NEIL OS, NUIE, and NEILTzy AI through their authoritative domain contracts.

## 16. Maturity and source of truth

Maturity states are **Specified → Designed → Implemented → Tested → Validated**. Every transition requires evidence.

- This document is the cross-system architecture reference.
- NEIL OS repository owns NEIL OS adapter/runtime contracts and implementation.
- NUIE repository owns identity, authentication, authorization, trust, and identity-provider adapter implementation.
- NEILTzy AI repository owns AI provider routing and inference adapter implementation.
- Provider-specific implementation details must be recorded in the owning repository and linked here.
- This specification does not claim any adapter family is fully implemented or production-ready.

## 17. Open decisions

The following require explicit review before implementation: canonical manifest schema; stable ID namespace; contract registry format; trust/provenance root and key lifecycle; capability evidence freshness; canonical error code registry; adapter isolation primitive per host; secret-manager interface; audit delivery guarantees; and the approved contract between Mells Compute Engine and NEIL OS resource governance.

The review proposals, recommended baselines, decision owners, and required evidence are tracked in the [Universal Adapter Decision Register](UNIVERSAL-ADAPTER-DECISION-REGISTER.md). The register is explicitly marked **proposed for review**; its recommendations are not approvals or implementation authorization.

**Exit condition for Architecture Stage 1:** the contract, mapping model, compatibility gate, capability model, permission boundary, lifecycle, and failure policy are reviewed and approved. Only then should implementation work begin.
