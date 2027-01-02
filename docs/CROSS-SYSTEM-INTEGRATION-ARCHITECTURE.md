# Cross-System Integration Architecture

**Document ID:** NTP-ARCH-INTEGRATION-003  
**Status:** Integration framework — no runtime integration is implied  
**Purpose:** Define system boundaries, ownership, and controlled communication paths across the NEILTzy ecosystem.

## 1. Integration principles

- Each subsystem has one authoritative responsibility and repository.
- Communication occurs through versioned contracts, not shared undocumented internals.
- Identity, authorization, capability, and resource decisions remain with their designated authorities.
- Adapters translate and isolate; they do not become a new root authority.
- Cross-system calls are authenticated, scoped, observable, cancellable, and version-checked.
- Failure in one subsystem must not silently corrupt another subsystem.
- Integration maturity is tracked separately from component maturity.

## 2. System responsibility map

| System | Owns | Must not assume |
|---|---|---|
| NEILTzy Platform | Ecosystem index, cross-system architecture map, governance references, and Platform-side integration adapters | Core intelligence, identity authority, NEIL-OS lifecycle, compute execution, or self-granted privileges |
| NEILTzy AI | Central AI intelligence, task planning, model/provider orchestration within grants | Host privileges, identity authority, unrestricted hardware |
| NEILTzy Core | Core intelligence and decision logic inside NEILTzy AI | Ownership of the entire platform or NUIE authority |
| Mells Compute Engine | Named compute component; detailed contract pending | Unspecified physical GPU/VRAM or host resource access |
| NEIL OS | Managed application environment, lifecycle, resource policy, shell and system services | Host kernel, firmware, or denied host permissions |
| NUIE | Identity, authentication, authorization, trust and authority-grant validation | Application UI or host device control |
| NEIL Setting | Governance/configuration specifications and approved system settings | Automatic activation of undocumented/unimplemented settings |
| Universal Adapters | Contracted translation and integration at external/internal boundaries | Self-granted authority or unsupported capability |
| Host OS / provider | Physical device, host runtime, platform permissions, provider APIs and quotas | NEIL application policy unless explicitly integrated |

## 3. Logical integration topology

```text
                         NEILTzy Platform
                      (ecosystem architecture)
                                  |
       +--------------------------+---------------------------+
       |                          |                           |
   NEILTzy AI                  NEIL OS                    NEIL Setting
       |                          |                           |
  NEILTzy Core             System Services             Governance Policy
       |                          |                           |
  AI Orchestrator <------ Versioned Contracts ------> OS Runtime
       |                          |
  AI Provider Adapters       Universal Adapter Layer
       |                          |
  Model/Inference APIs       Host APIs / Storage / I/O
       |                          |
       +------------ Host OS / Cloud Provider --------+
                                  |
                                 NUIE
                    (identity, trust, authorization)
```

This is a logical relationship map, not a required network topology or direct call graph. Actual call paths must be specified per contract and deployment.

## 4. Integration contracts

### 4.1 Identity and authorization
- NUIE is the identity and trust authority for integrated NUIE flows.
- External identity-provider evidence is validated by the appropriate NUIE adapter.
- A verified identity is not an application permission.
- Root Authority grants remain separate from provider authentication.
- Every protected request binds principal, adapter, audience, resource, scope, expiry, and operation as required by the risk.

### 4.2 AI task orchestration
- NEILTzy AI owns task interpretation, planning, routing, and provider selection.
- Provider adapters expose only declared model/service capabilities and limits.
- NEIL OS may host or supervise an AI application/service but does not define the intelligence provider's semantics.
- Mells Compute Engine must have its own approved compute interface before NEILTzy AI or NEIL OS assumes its behavior.

### 4.3 Application lifecycle
- NEIL OS owns registration, validation, activation, suspension, stop, and recovery of managed applications.
- Application packages declare dependencies, capabilities, permissions, runtime requirements, and compatibility.
- NEILTzy AI may request an application action only through an authorized NEIL OS interface.

### 4.4 Configuration and governance
- NEIL Setting records policies, approved configuration, and governance requirements.
- Runtime components remain responsible for enforcing their own contracts.
- A setting must progress through Specified → Designed → Implemented → Tested → Validated before being represented as active.

### 4.5 Provider and host integration
- Universal Adapters map canonical contracts to provider-specific protocols and schemas.
- Host OS/provider limits and permission denials are authoritative.
- Capability discovery must be evidence-backed and scoped to the adapter instance.

## 5. Canonical cross-system request

Every integration request should carry the applicable subset of:
- contract ID and version;
- caller system, component, and adapter IDs;
- principal/authorization context reference;
- target system, resource, and audience;
- operation and requested capability;
- request/correlation ID and idempotency key where applicable;
- deadline, cancellation behavior, and resource budget;
- schema version and data classification;
- policy context and diagnostic reference.

Credentials and private keys are not part of the canonical payload; use protected credential references and secure transport.

## 6. Compatibility and release coordination

- Version each component independently using semantic versioning where applicable.
- Track API, schema, contract, and policy versions separately.
- Maintain an integration compatibility matrix listing tested combinations.
- Require explicit migration plans for breaking changes.
- A release may be compatible with one system version and incompatible with another.
- Do not force synchronized version numbers across repositories.
- Block activation if a mandatory contract or security requirement is unknown or incompatible.

## 7. Failure containment

- Each system owns its local failure handling and reports canonical outcomes.
- Adapter timeouts and circuit breakers prevent provider failures from exhausting core services.
- Cancellation and deadlines propagate across calls.
- Retry only safe/idempotent operations or operations protected by deduplication.
- State-changing cross-system operations require correlation, reconciliation, and explicit recovery semantics.
- Identity/authorization failure blocks protected operations.
- Diagnostic failures must not leak secrets or silently convert an unsuccessful operation into success.
- Fallback requires explicit policy and equivalent trust, privacy, and data semantics.

## 8. Integration lifecycle

`PROPOSED → CONTRACTED → COMPATIBILITY_REVIEWED → AUTHORIZED → IMPLEMENTED → TESTED → STAGING_VALIDATED → APPROVED_FOR_RELEASE`

Each transition requires evidence and an authorized decision. A documented relationship or passing unit test alone does not prove end-to-end integration.

## 9. Verification matrix

Before an integration is approved, test:
1. contract and schema compatibility;
2. identity, audience, scope, expiry, and revocation;
3. denied permission and host-policy denial;
4. capability absence and provider degradation;
5. timeout, cancellation, rate limits, and retry behavior;
6. idempotency, duplicate delivery, and transaction reconciliation;
7. version mismatch and migration;
8. failure isolation and resource exhaustion;
9. privacy, secret redaction, and audit delivery;
10. end-to-end behavior in the declared target environment.

## 10. Repository source of truth

- NEILTzy Platform: ecosystem-level map and cross-system architecture.
- NEIL OS: operating environment, app lifecycle, resource policy, shell, and OS adapter contracts.
- NUIE: identity, authentication, authorization, trust, and identity-provider adapters.
- NEILTzy AI: central intelligence, orchestration, model/provider adapters, NEILTzy Core.
- Mells Compute Engine: its own contract and implementation once specified and approved.
- NEIL Setting: configuration and governance contracts.

This document does not replace those authoritative repositories.

## 11. Open decisions

The exact service communication topology; canonical cross-system error registry; contract registry and discovery mechanism; deployment trust roots; audit transport; Mells Compute Engine interface; and integration test environments remain to be decided.

**Next gate:** approve the system boundary and contract ownership map, then select one narrow integration path for end-to-end validation before expanding.
