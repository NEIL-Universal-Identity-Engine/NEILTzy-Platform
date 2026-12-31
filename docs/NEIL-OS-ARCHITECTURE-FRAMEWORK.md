# NEIL OS Architecture Framework

**Document ID:** NTP-ARCH-OS-002  
**Status:** Framework / architecture planning document — not implementation evidence  
**Authority:** NEIL OS repository owns detailed contracts, source code, tests, and releases.

## 1. Purpose

Provide the organizing framework for NEIL OS as a **Universal Application Operating Environment** hosted above an existing operating system or cloud runtime.

The initial NEIL OS is not a native kernel and does not replace Android, Windows, Linux, browser security, or cloud-provider infrastructure. It manages NEIL applications and services only through capabilities exposed by the host and validated adapters.

## 2. Architectural layers

1. **Host Foundation:** Android, Windows, Linux, browser, or cloud runtime; retains hardware, kernel, device, and platform authority.
2. **Host Capability Boundary:** authorized APIs, runtime interfaces, storage bindings, network surfaces, and device/service permissions.
3. **Adapter & Compatibility Layer:** validated adapters, capability mapping, provider compatibility, trust and permission enforcement.
4. **NEIL OS System Services:** registry, lifecycle, process/task supervision, storage, resource governance, security, diagnostics, update and recovery.
5. **Application Runtime:** controlled execution context for registered NEIL applications.
6. **Workspace / Shell:** desktop-like interface, navigation, windows, notifications, and user-facing settings.
7. **NEIL Applications:** independently versioned applications that declare manifests, dependencies, capabilities, permissions, and lifecycle requirements.

## 3. Fourteen module framework

| # | Module | Primary responsibility | Key boundary |
|---|---|---|---|
| 1 | System Core | Coordinate system services and invariants | Logical service core, not native kernel |
| 2 | Application Runtime | Prepare and execute managed apps | Host-supported execution only |
| 3 | Process & Task Manager | Supervise tasks, cancellation, concurrency | Use actual host primitive (process/isolate/task) |
| 4 | Memory & State Manager | Govern runtime-visible memory budgets and state | No assumed physical RAM control |
| 5 | File & Storage Manager | Permission-aware storage and data lifecycle | Only granted scopes and measured quotas |
| 6 | I/O & Device Adapter Manager | Connect host-exposed devices/services | No privilege escalation or assumed drivers |
| 7 | Resource & Compute Manager | Account for and schedule exposed resources | Distinct from Mells Compute Engine |
| 8 | Application Registry & Package Manager | Register, validate, install, update, remove apps | Package format remains subject to specification |
| 9 | Window Manager & Desktop Shell | Workspace, windows, navigation and shell | Hosted UI, not host compositor replacement |
| 10 | Network & Communication Manager | Policy-controlled service communication | Subject to host/provider networking |
| 11 | Security & Permission Manager | Enforce identity, grants and least privilege | NUIE/Root Authority and host boundaries |
| 12 | System Update & Recovery Manager | Verify updates, backup, restore and repair | NEIL-owned data/components only |
| 13 | Compatibility & Version Manager | Validate component/app/contract versions | Independent version numbers; explicit matrix |
| 14 | Diagnostics & Monitoring | Health, traces, failures, audit evidence | Privacy-minimized and truthful telemetry |

## 4. Standard module descriptor

Every module should declare:

- stable module ID and name;
- purpose and non-responsibilities;
- package version and contract/API/schema versions;
- dependencies and supported version ranges;
- capabilities provided and required;
- permissions and authority;
- host/runtime constraints;
- resource budgets and limits;
- lifecycle and state transitions;
- failure, recovery, and cleanup behavior;
- diagnostics and privacy requirements;
- compatibility evidence and test references;
- maturity: Specified, Designed, Implemented, Tested, or Validated.

## 5. Core application lifecycle

Proposed state model:

`REGISTERED → VALIDATING → READY → STARTING → ACTIVE → STOPPING → STOPPED`

Additional states: REJECTED, FAILED, SUSPENDED, RECOVERING.

Invalid transitions must be rejected. State changes must be authorized, observable, and idempotent where possible. Registration or installation does not mean an application is trusted or ready to execute.

## 6. Core system contracts

1. NEIL OS Operating Contract.
2. Universal Adapter Contract.
3. Application Manifest & Package Contract.
4. Resource & Compute Contract.
5. Version & Compatibility Contract.
6. Identity, Trust & Permission Contract.
7. Storage & Data Lifecycle Contract.
8. Diagnostics & Audit Contract.
9. Update, Backup & Recovery Contract.
10. Workspace / Shell Integration Contract.

Each contract has one authoritative owner and a separately versioned schema. Cross-references do not transfer ownership.

## 7. Dependency and activation order

A module or application may be activated only after:

1. manifest and identity validation;
2. package integrity/provenance validation;
3. dependency resolution;
4. contract and version compatibility;
5. capability availability;
6. permission and trust authorization;
7. resource assessment;
8. runtime readiness and health checks.

Unknown or failed mandatory checks block activation.

## 8. Resource governance

Track only resources visible through authorized interfaces:
- compute/execution time and quotas;
- runtime-visible memory budgets;
- storage and I/O limits;
- network/request limits;
- AI provider quotas/tokens;
- logs, telemetry, and background-work budgets.

Use bounded concurrency, fairness, backpressure, cancellation, critical-service reserves, and measured telemetry. Do not infer physical CPU/GPU/VRAM access from a cloud inference binding.

**Mells Compute Engine** remains a separately named component. Its internal architecture and compute contract must be specified and approved independently; NEIL OS Resource & Compute Manager is not a substitute for it.

## 9. Security and authority

- Root Authority retains ultimate authority for privileged grants.
- NUIE provides identity, authentication, authorization, and trust contracts where integrated.
- NEIL OS enforces its own managed application and resource permissions.
- Host OS/provider permission denials take precedence.
- NEILTzy AI may orchestrate only within granted permissions and cannot grant itself authority.
- Secrets must remain in protected runtime/secret-management surfaces, not source code, client UI, or logs.

## 10. Implementation stages and exit gates

| Stage | Scope | Exit evidence |
|---|---|---|
| 0 | Architecture and contract review | Approved module boundaries and contracts |
| 1 | Registry and static validation | Deterministic manifest/dependency tests |
| 2 | Minimal host-based runtime | One app lifecycle verified end-to-end |
| 3 | Storage, state and resource governance | Quota, cancellation, integrity and recovery tests |
| 4 | NUIE and one adapter integration | Positive/negative trust and permission tests |
| 5 | Shell and settings integration | UI reflects real service state |
| 6 | Compatibility, update and recovery | Reproducible migration/recovery evidence |
| 7 | Native runtime feasibility study | Separate platform-specific design and security approval |

## 11. Maturity rules

A document is **Specified**. A reviewed design with interfaces and failure behavior is **Designed**. Code in the authoritative repository is **Implemented**. Passing relevant tests is **Tested**. Reproducible verification in the target runtime is **Validated**.

No module, setting, or capability may be described at a higher maturity without evidence.

## 12. Open decisions

Initial host/runtime targets; manifest schema; package/archive format and signing; process/isolate primitive; storage backend; host resource telemetry; adapter isolation mechanism; compatibility registry; update signing and release channels; and the approved Mells Compute Engine contract.

**Next gate:** reconcile this framework with the detailed NEIL OS contracts in the NEIL-OS repository before runtime implementation.
