# NEIL OS — Full Architecture Blueprint

**System name:** NEIL OS  
**Definition:** Universal Application Operating Environment  
**Document type:** Architecture blueprint and implementation planning reference  
**Status:** Architecture proposal — modules and contracts in this document are not implementation claims  
**Governance:** NEILTzy Platform ecosystem architecture; NEIL OS repository remains authoritative for NEIL OS implementation.

> Complex Internally, Simple Externally.  
> No Path, No Execution. No Verification, No Success.

## 1. Purpose and Scope

This document expands the six foundational NEIL OS subsystems into a practical modular architecture. It defines responsibilities, boundaries, dependencies, lifecycle expectations, and staged implementation gates.

The initial NEIL OS is a host-based application operating environment. It runs above an existing host operating system or cloud runtime and uses only capabilities exposed through authorized APIs, runtimes, and validated adapters.

It is not currently a native hardware kernel and does not replace Android, Windows, Linux, or the cloud provider's operating environment. Native-kernel and direct hardware-control work are separate future engineering tracks requiring platform-specific design, privileges, security review, and test evidence.

This blueprint is a target architecture. It does not assert that the listed modules, APIs, services, or integrations have already been implemented.

## 2. Architecture Model

NEIL OS is organized into cooperating modules with explicit contracts. Each module must declare:

- Stable component identifier and display name.
- Component version and contract/API version.
- Purpose, responsibilities, and explicit non-responsibilities.
- Dependencies and supported version ranges.
- Capabilities exposed and capabilities required.
- Permissions and authority required.
- Runtime and resource constraints.
- Lifecycle and failure behavior.
- Diagnostics and audit events.
- Compatibility and migration requirements.
- Test evidence and implementation maturity.

Modules must not silently assume privileges or capabilities that the host environment has not granted.

## 3. Foundational Subsystems

The six foundational subsystems remain the top-level conceptual pillars:

1. **Kernel / System Core** — logical coordination and system-service boundary in the initial host-based environment. This name does not imply a native kernel.
2. **Process Management** — supervision and lifecycle control of managed applications and tasks.
3. **Memory Management** — accounting and policy for runtime-visible memory and application state.
4. **File & Storage Management** — managed file, persistence, and storage abstractions.
5. **I/O & Driver Management** — input/output interfaces and validated device/service adapters.
6. **User Interface (Shell / GUI)** — desktop, workspace, windows, navigation, and user-facing system controls.

The detailed modules below implement and support these pillars. They are not a replacement for the six-pillar model.

## 4. Detailed Module Architecture

### 4.1 System Core

**Purpose:** Coordinate system-level services and enforce the operating environment's internal boundaries.

**Responsibilities**
- Maintain system configuration and service registration.
- Coordinate module startup and shutdown.
- Expose stable internal service interfaces.
- Enforce declared dependency order and system-wide invariants.
- Coordinate policy decisions with authorized security and resource services.

**Boundary**
- In the initial environment, this is a logical service core running within the host runtime.
- It does not own or replace the host kernel, device firmware, or privileged host services.

**Dependencies:** System Registry, Security & Permission Manager, Diagnostics, Compatibility Manager.

**Maturity:** Planned architecture; implementation must be evidenced in the NEIL OS repository.

### 4.2 Application Runtime

**Purpose:** Provide the controlled execution environment for NEIL OS applications.

**Responsibilities**
- Resolve an application's declared runtime requirements.
- Prepare an execution context and approved capabilities.
- Start, pause, resume, stop, and dispose of managed applications.
- Enforce runtime limits and cancellation behavior.
- Report runtime health and failures.

**Boundary:** Executes only within host/runtime capabilities. It cannot promise arbitrary native execution, unrestricted background activity, or privileged system access.

**Dependencies:** Application Registry & Package Manager, Process & Task Manager, Security Manager, Resource Manager, Compatibility Engine.

### 4.3 Process & Task Manager

**Purpose:** Supervise application processes as exposed by the selected runtime and schedule managed tasks.

**Responsibilities**
- Track application and task lifecycle.
- Apply bounded concurrency and scheduling policies.
- Support cancellation, timeout, retry policy, and failure isolation.
- Prevent duplicate execution where idempotency is required.
- Report task state and execution outcomes.

**Boundary:** A host-based runtime may expose tasks or isolates rather than operating-system processes. The implementation must name the actual execution primitive accurately.

**Dependencies:** Application Runtime, Resource Manager, Diagnostics, System Registry.

### 4.4 Memory & State Manager

**Purpose:** Govern runtime-visible memory budgets and application state.

**Responsibilities**
- Track memory usage where reliable telemetry is exposed.
- Define per-application or per-task budgets when supported.
- Manage state persistence and restoration contracts.
- Detect resource pressure and trigger safe application-level responses.
- Distinguish volatile state, durable state, and cached data.

**Boundary:** Does not directly allocate or reclaim physical RAM, control virtual-memory paging, or inspect another host process unless the host platform explicitly exposes such capabilities.

**Dependencies:** Resource Manager, Storage Manager, Runtime, Diagnostics.

### 4.5 File & Storage Manager

**Purpose:** Provide a consistent, permission-aware abstraction for NEIL-managed data.

**Responsibilities**
- Define logical storage areas and ownership.
- Provide authorized file and object-storage operations.
- Apply access control, quotas, retention, and deletion rules.
- Support integrity checks and verified backup/restore workflows.
- Track storage metadata without exposing unrelated host-private data.

**Boundary:** Access is limited to granted filesystem scopes, database bindings, and provider APIs. Physical capacity and remote quotas must be reported from measured/provider-returned values.

**Dependencies:** Security Manager, Resource Manager, Diagnostics, Update & Recovery Manager.

### 4.6 I/O & Device Adapter Manager

**Purpose:** Normalize input/output and device/service integration through explicit adapters.

**Responsibilities**
- Register adapters with declared protocols, capabilities, versions, and permissions.
- Validate adapter identity, integrity, compatibility, and authorization before activation.
- Normalize supported device and service operations.
- Isolate adapter failures and revoke or disable unhealthy adapters.
- Record capability availability and adapter health.

**Boundary:** An adapter is not a privilege escalation mechanism. Direct hardware drivers, unrestricted device access, and firmware control are not assumed in the initial host-based environment.

**Dependencies:** Adapter Registry, Security Manager, Compatibility Engine, Diagnostics, host APIs.

### 4.7 Resource & Compute Manager

**Purpose:** Account for and schedule resources available to the NEIL OS environment.

**Resource domains**
- Compute time and execution quotas.
- Runtime-visible memory budgets.
- Storage capacity and I/O quotas.
- Network bandwidth/request limits where measurable.
- AI service quotas, tokens, and provider limits.
- Logs, telemetry, and background-work budgets.

**Responsibilities**
- Discover capacity through authorized interfaces.
- Apply reservations, quotas, bounded concurrency, and fairness.
- Protect critical system work from unbounded application workloads.
- Support cancellation, backpressure, and resource-pressure handling.
- Publish measured usage and limit information.

**Boundary**
- NEIL OS Resource & Compute Manager governs resources exposed to its environment.
- It is distinct from **Mells Compute Engine**, whose internal architecture and compute contract remain to be specified and approved.
- A cloud AI binding or remote inference API does not prove access to physical CPU, GPU, VRAM, drivers, or host memory.
- Never invent hardware capacity or claim device control without verified telemetry and permission.

**Dependencies:** System Core, Runtime, Process Manager, Memory Manager, Storage Manager, Diagnostics.

### 4.8 Application Registry & Package Manager

**Purpose:** Maintain the authoritative inventory and controlled installation lifecycle for NEIL OS applications and packages.

**Responsibilities**
- Maintain application identity, publisher, version, manifest, and artifact references.
- Validate package metadata, dependencies, integrity, signatures, and compatibility.
- Track install, update, enable, disable, and uninstall state.
- Prevent package identity collisions and unauthorized replacement.
- Preserve an auditable record of package lifecycle operations.

**Boundary:** A proposed package extension such as `.neilapp` is a format concept only until archive structure, signing, manifests, installation semantics, and runtime isolation are specified and tested.

**Dependencies:** Compatibility Engine, Security Manager, Storage Manager, Runtime, Update Manager.

### 4.9 Window Manager & Desktop Shell

**Purpose:** Provide the user-facing workspace and navigation environment.

**Responsibilities**
- Manage workspace, windows, panels, navigation, and application launch surfaces.
- Provide notifications and system status.
- Expose settings and application controls according to permissions.
- Maintain responsive layouts across supported device classes.
- Keep the interface understandable without exposing unnecessary internal complexity.

**Boundary:** In the initial architecture, the shell is an application interface hosted by the underlying OS/browser/runtime. It does not replace the host desktop compositor or Android system UI.

**Dependencies:** Application Registry, Runtime, Notification services, Security Manager, System Settings.

### 4.10 Network & Communication Manager

**Purpose:** Provide policy-controlled communication between applications, NEIL OS services, adapters, and external providers.

**Responsibilities**
- Define network request and service communication policies.
- Manage endpoint configuration and connection lifecycle.
- Apply timeouts, retry budgets, cancellation, and rate limits.
- Protect credentials and sensitive payloads.
- Support secure service-to-service communication and observable failures.

**Boundary:** Network access remains subject to host networking, platform policy, provider availability, and granted permissions.

**Dependencies:** Security Manager, Resource Manager, Adapter Manager, Diagnostics, external service contracts.

### 4.11 Security & Permission Manager

**Purpose:** Enforce least-privilege capability access and explicit authority boundaries.

**Responsibilities**
- Maintain application, module, and adapter permission declarations.
- Evaluate identity, requested capability, scope, audience, and policy.
- Support grant, expiry, revocation, and audit of permissions.
- Fail closed when authorization or trust validation is unavailable.
- Protect secrets and sensitive data from logs and unauthorized components.

**Authority boundary**
- **NUIE** is the designated identity, authentication, authorization, and trust foundation when integrated.
- **Root Authority** retains ultimate authority for privileged grants and governance.
- NEILTzy AI may analyze and orchestrate only within granted permissions; it cannot grant itself authority.
- NEIL OS enforces the permissions and contracts it owns; it cannot override host-OS denials or platform security.

**Dependencies:** NUIE contracts, System Core, Adapter Manager, Registry, Diagnostics.

### 4.12 System Update & Recovery Manager

**Purpose:** Control safe updates, backup, restore, repair, and recovery for NEIL-managed components and data.

**Responsibilities**
- Verify release provenance, signatures, checksums, compatibility, and dependencies.
- Stage updates before activation where feasible.
- Maintain checkpoints and recovery metadata.
- Validate backup integrity and perform restore tests.
- Support repair and rollback only when transaction and data semantics make rollback safe.
- Reconcile state when an external system has already accepted new transactions.

**Boundary:** Manages NEIL OS-owned components and data only. Host OS, firmware, and device factory reset remain host/device-owner responsibilities.

**Dependencies:** Package Manager, Storage Manager, Compatibility Engine, Security Manager, Diagnostics.

### 4.13 Compatibility & Version Manager

**Purpose:** Ensure modules, applications, adapters, contracts, and migrations are compatible before activation.

**Responsibilities**
- Maintain component-specific semantic versions.
- Track API, schema, and contract versions separately from package versions.
- Validate dependency ranges and required capabilities.
- Maintain a compatibility matrix and release-channel policy.
- Detect breaking changes and require controlled migration plans.
- Reject activation when required compatibility evidence is missing.

**Boundary:** Components do not need identical version numbers. Compatibility must be established through explicit contracts and tested combinations.

**Dependencies:** System Registry, Package Manager, Adapter Manager, Update Manager, Diagnostics.

### 4.14 Diagnostics & Monitoring

**Purpose:** Make system behavior observable and support evidence-based operations.

**Responsibilities**
- Collect structured health, lifecycle, performance, and failure signals.
- Correlate application, module, adapter, and update events.
- Provide actionable diagnostic reports.
- Track test evidence and capability maturity.
- Protect logs from secrets and unnecessary personal data.
- Support incident review and fault isolation.

**Boundary:** Telemetry must be authorized, minimized, retention-controlled, and truthful. Missing telemetry must be reported as unknown, not guessed.

**Dependencies:** All modules through explicit diagnostic interfaces.

## 5. Cross-System Responsibility Boundaries

| System | Owns | Does not automatically own |
|---|---|---|
| **NEILTzy Platform** | Ecosystem index, architecture map, cross-system governance references | Runtime execution or component privileges |
| **NEILTzy AI** | Central AI intelligence, reasoning, decision support, authorized orchestration | Host OS privileges, identity authority, or unrestricted hardware access |
| **NEILTzy Core** | NEILTzy AI's named core intelligence and decision logic | The entire NEIL OS runtime or NUIE authority |
| **Mells Compute Engine** | A named foundational compute component whose contract remains to be specified | Assumed physical GPU/VRAM access or NEIL OS lifecycle ownership |
| **NEIL OS** | Application operating environment, managed lifecycle, system services, resource policy, shell | Host kernel, device firmware, or host-wide permissions by default |
| **NUIE** | Identity, authentication, authorization, trust contracts and related lifecycle | Application UI or arbitrary host hardware control |
| **NEIL Setting** | Configuration and governance structure, security/privacy/repair policies | Automatic execution of settings that have not been implemented and validated |
| **Host OS / provider** | Underlying runtime, device security, privileged APIs, physical hardware and provider quotas | NEIL-specific application policy unless exposed through an agreed interface |

## 6. Core Contracts Required Before Runtime Integration

The following contracts are required design gates. Their names and scope are proposed here; detailed schemas and implementations must be reviewed in their authoritative repositories.

1. **NEIL OS Operating Contract** — module identity, lifecycle, state transitions, startup/shutdown, health, and failure behavior.
2. **Universal Adapter Contract** — adapter identity, protocol, capabilities, permissions, trust, compatibility, activation, and revocation.
3. **Resource & Compute Contract** — resource request, measurement, quota, reservation, scheduling, cancellation, and reporting.
4. **Version & Compatibility Contract** — semantic versions, API/schema contracts, dependencies, compatibility matrix, and migration policy.
5. **Identity & Trust Contract** — NUIE integration, Root Authority grants, identity proof, permission evaluation, expiry, and revocation.
6. **Storage & Data Lifecycle Contract** — ownership, access scopes, integrity, retention, backup, restore, and deletion.
7. **Diagnostics & Audit Contract** — structured events, correlation, privacy controls, retention, and evidence references.
8. **Update & Recovery Contract** — staged update, verification, checkpoint, recovery, rollback eligibility, and reconciliation.

No adapter or module should be activated merely because a manifest exists. Activation requires validated dependencies, integrity, compatibility, and authorization.

## 7. Application Lifecycle State Model

A managed application lifecycle should use explicit, observable state transitions:

`REGISTERED → VALIDATING → READY → STARTING → ACTIVE → STOPPING → STOPPED`

Failure and recovery states:

- `REJECTED` — validation failed; the application must not start.
- `FAILED` — execution failed; diagnostics and cleanup are required.
- `SUSPENDED` — execution paused by policy or resource constraints, where supported.
- `RECOVERING` — controlled recovery is in progress.

State transitions must be deterministic, authorized, idempotent where possible, and recorded. Invalid transitions must be rejected rather than silently coerced.

## 8. Resource, Migration, and Recovery Principles

Resource and migration operations must be bounded, observable, and recoverable.

### Resource governance
- Measure actual capacity using authorized interfaces.
- Apply bounded concurrency, quotas, fairness, and critical-service reserves.
- Use backpressure rather than unbounded queues.
- Define timeout, cancellation, and cleanup behavior.
- Distinguish physical capacity, host-visible capacity, runtime quota, and provider quota.

### Universal migration workflow
`DISCOVER → INSPECT → COMPATIBILITY CHECK → RESOURCE ASSESSMENT → DRY RUN → SHADOW VALIDATION → CONTROLLED CUTOVER → RECONCILIATION`

Recovery may return to a previous path only when transaction semantics and data integrity make rollback safe. If the target has already accepted transactions, reconcile state instead of blindly restoring an old database snapshot.

### Required safeguards
- Migration isolation and dependency awareness.
- Idempotency keys and duplicate-operation protection.
- Checkpoints and integrity verification.
- Conflict detection and bounded lock scope.
- Explicit cutover authority.
- Recovery plan and evidence before cutover.

## 9. Security, Privacy, and Governance Invariants

1. Root Authority retains ultimate authority for privileged grants.
2. AI systems cannot grant themselves permissions or bypass policy.
3. NUIE validates identity and trust where integrated; verified identity does not automatically confer application privileges.
4. Host-OS security and permission decisions take precedence over NEIL OS requests.
5. Modules receive least privilege and only the capabilities required for their declared purpose.
6. Secrets are not committed to repositories, embedded in client code, or written to logs.
7. Sensitive data is minimized, purpose-bound, access-controlled, and retention-limited.
8. Updates and packages require integrity, provenance, and compatibility checks.
9. Failure of a trust or authorization check must fail closed for protected operations.
10. Implementation maturity must be supported by reproducible evidence.

## 10. Maturity and Verification Model

Every module, capability, and contract must carry one of these maturity states:

| State | Meaning | Minimum evidence |
|---|---|---|
| **Specified** | Purpose and requirements are documented | Reviewed specification |
| **Designed** | Interfaces, dependencies, permissions, and failure behavior are defined | Design/contract review |
| **Implemented** | Code exists in the authoritative repository | Commit and code reference |
| **Tested** | Relevant automated and integration tests pass | Test run and environment details |
| **Validated** | Intended behavior is verified in the target runtime | Reproducible validation record |

A document, mockup, menu item, or repository name is not evidence of an implemented runtime capability.

Verification should cover:
- Module unit tests.
- Contract and schema tests.
- Integration and adapter tests.
- Permission and negative-path tests.
- Lifecycle and failure-isolation tests.
- Compatibility and migration tests.
- Target-environment validation.

## 11. Staged Implementation Roadmap

Implementation order must preserve existing working behavior and keep each change small enough to verify.

### Stage 0 — Architecture and contract review
- Review this blueprint against the NEIL OS repository's existing contracts.
- Resolve naming, responsibility, and dependency conflicts.
- Approve module IDs and contract versioning.
- Record unresolved design decisions explicitly.

**Exit gate:** reviewed architecture and approved initial contracts.

### Stage 1 — Registry and static validation
- Define system/module registry schema.
- Define application manifest and capability declarations.
- Validate identifiers, dependencies, permissions, and version ranges.
- Reject invalid manifests before runtime loading.

**Exit gate:** deterministic registry and manifest validation tests.

### Stage 2 — Minimal host-based runtime
- Implement a minimal application lifecycle state machine.
- Add runtime supervision and bounded task execution.
- Add structured diagnostics and failure cleanup.
- Run one minimal application end-to-end.

**Exit gate:** lifecycle and failure-path tests in a declared host runtime.

### Stage 3 — Storage, state, and resource governance
- Add authorized storage abstractions.
- Add measurable quotas and resource accounting.
- Validate backup/restore integrity for NEIL-managed data.
- Test resource pressure, cancellation, and recovery.

**Exit gate:** verified storage and resource behavior without unsupported hardware claims.

### Stage 4 — Security and adapter integration
- Integrate NUIE identity/trust contracts.
- Validate permission evaluation and revocation.
- Register one adapter only after compatibility and security checks.
- Test denied, expired, malformed, and revoked grants.

**Exit gate:** one adapter fully tested before expanding provider coverage.

### Stage 5 — Shell and user-facing system settings
- Connect the desktop/workspace shell to actual runtime services.
- Expose only implemented and authorized controls.
- Ensure UI status reflects real service state.
- Validate responsive behavior and accessibility.

**Exit gate:** user actions map to verified backend behavior.

### Stage 6 — Compatibility, update, and recovery
- Add component compatibility registry.
- Implement staged update and recovery workflows.
- Validate migration dry runs, cutover, reconciliation, and safe rollback conditions.

**Exit gate:** repeatable recovery evidence and compatibility tests.

### Stage 7 — Native runtime exploration
- Evaluate native runtime requirements separately.
- Define platform-specific security, driver, packaging, and update models.
- Proceed only after feasibility, authority, and independent security review.

**Exit gate:** approved native-platform design; no assumption of host privilege.

## 12. Open Design Decisions

The following items require explicit design review and must not be silently assumed:

- Exact module identifiers and package boundaries.
- Initial host runtime and supported deployment targets.
- Application manifest schema and package format.
- Process/isolate execution primitive for each target runtime.
- Resource telemetry and quota APIs available on each host.
- Storage backends and data ownership model.
- Adapter trust provisioning and revocation lifecycle.
- NUIE integration contract versions and authority key operations.
- Mells Compute Engine contract, internal design, and relationship to NEIL OS resource scheduling.
- Update signing, release channels, and recovery guarantees.
- Native runtime feasibility and required platform privileges.

## 13. Repository and Source-of-Truth Rules

- **NEILTzy Platform** is the ecosystem master index and cross-system architecture reference.
- **NEIL OS repository** is authoritative for NEIL OS source code, detailed contracts, tests, and releases.
- **NUIE repository** is authoritative for identity, authentication, authorization, and trust implementation.
- **NEIL Setting repository** is authoritative for configuration and governance specifications and implementation.
- **NEILTzy AI repository** is authoritative for NEILTzy AI implementation, including NEILTzy Core and the separately named Mells Compute Engine when their contracts are approved.

A cross-reference in this document does not transfer ownership of implementation or override the authoritative repository.

## 14. Current Status

At the time this blueprint is added:

- This document records a proposed full architecture and staged implementation plan.
- The six foundational subsystems are documented in the NEILTzy Platform README.
- Existing NEIL OS repository documents and contracts remain the source for their own maturity status.
- The 14 detailed modules in this blueprint must not be described as implemented unless their authoritative code and test evidence exist.
- No native kernel, direct hardware driver, physical GPU/VRAM control, or complete operating-system runtime is claimed.

**Next action:** review and reconcile this blueprint with the current NEIL OS repository contracts before implementation begins.
