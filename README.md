# NEILTzy Platform

**Universal Intelligence, Identity & Operating Environment.**  
**Complex Internally. Simple Externally.**

NEILTzy Platform is the ecosystem integration and governance layer. It maintains the cross-system architecture map and provides the thin operational adapters that connect authorized Platform operations to NEILTzy Core contracts. It does not duplicate Core intelligence, NUIE identity authority, NEIL-OS lifecycle ownership, or Mells compute execution.

> This repository owns Platform-side integration/runtime adapters and their conformance tests. Each system's authoritative implementation remains in its own repository; architecture documents here are maps and contracts, not proof that every capability is implemented.

## 1. Platform Overview

The NEIL ecosystem is designed as a set of cooperating systems with distinct responsibilities:

- **NEILTzy AI** — Central AI Intelligence for analysis, decision support, and authorized orchestration.
- **NEIL OS** — Universal Application Operating Environment for application execution, lifecycle, system services, and user interaction.
- **NUIE** — NEIL Universal Identity Engine; identity, authentication, authorization, and trust foundation.
- **NEIL Setting** — System configuration and governance center for controlled settings, security, privacy, maintenance, and development policies.
- **Universal Adapters & Infrastructure** — Controlled integration with host operating systems, external providers, storage, compute, and devices.

Each component retains its own authority boundaries and technical contracts. Integration must be explicit, permissioned, observable, and compatibility-checked.

## 2. Ecosystem Architecture

Conceptual relationship:

```text
                    NEILTzy Platform
                  (Ecosystem Master Index)
                            |
        +-------------------+-------------------+
        |                   |                   |
    NEILTzy AI            NEIL OS              NUIE
 Central Intelligence  Operating Environment  Identity & Trust
        |                   |                   |
        +-------------------+-------------------+
                            |
                 Adapters & Infrastructure
                            |
             Host OS / Cloud / External Services
                            |
                 Applications & Users
```

This is a responsibility map, not a claim that every integration or runtime component is already implemented.

## 3. NEIL OS — Core Operating System Architecture

### 3.1 Definition and scope

**NEIL OS — Universal Application Operating Environment**

NEIL OS is initially designed as an application-oriented operating environment that runs above an existing host operating system or cloud runtime. It is not currently defined as a native kernel or as a replacement for Android, Windows, or Linux.

The initial environment uses permitted host APIs, runtime services, and adapters. A native kernel, direct hardware control, and low-level device drivers are future engineering tracks that require a suitable native runtime and platform-level privileges.

### 3.2 Six foundational subsystems

The following six areas form the foundational operating-system architecture. They are architectural scope and design targets; listing them here does not mean their implementation is complete.

| Subsystem | Responsibility | Initial environment boundary |
|---|---|---|
| **Kernel / System Core** | Coordinates core system services, execution boundaries, resource policy, and communication between subsystems. | Host-runtime abstraction first; no claim of a native kernel. |
| **Process Management** | Starts, supervises, schedules, monitors, and terminates applications and managed tasks; handles lifecycle and failure isolation. | Application/process supervision through available runtime capabilities. |
| **Memory Management** | Tracks and governs memory budgets, allocation policies, limits, and resource pressure. | Uses host/runtime-visible limits and telemetry; no direct physical-memory management claim. |
| **File & Storage Management** | Provides file operations, storage abstraction, data organization, access boundaries, and persistence lifecycle. | Uses authorized filesystem, database, and cloud-storage interfaces. |
| **I/O & Driver Management** | Coordinates input/output requests and connects devices or services through validated adapters and driver interfaces. | Adapter-based integration; direct hardware drivers are a future native-platform capability. |
| **User Interface (Shell / GUI)** | Provides the shell, desktop/workspace, window and navigation model, notifications, and user-facing system controls. | Runs as an application interface within the host environment. |

### 3.3 Supporting system services

These services support the six foundational subsystems:

- **Application Runtime & Lifecycle Manager** — application loading, execution context, lifecycle transitions, and shutdown.
- **Resource Scheduler** — policy-based allocation and prioritization of available compute, storage, network, and service quotas.
- **Hardware Abstraction Layer (HAL)** — normalized interfaces to host capabilities and supported devices; does not imply unrestricted hardware access.
- **Security & Permission Manager** — least-privilege access, capability checks, isolation, and auditable permission decisions.
- **System Diagnostics & Monitoring** — health checks, logs, metrics, fault isolation, and operational reporting.
- **Compatibility & Version Manager** — component contracts, dependency constraints, compatibility checks, and controlled migrations.

### 3.4 Layered model

```text
+------------------------------------------------------+
|                 User Interface Layer                 |
|              Shell / GUI / Desktop                   |
+------------------------------------------------------+
|          Application Runtime & Process Layer         |
|       App Lifecycle / Supervisor / Task Control     |
+------------------------------------------------------+
|                System Services Layer                 |
| Memory | Storage | I/O | Security | Scheduler        |
| Diagnostics | Compatibility | Device Adapters       |
+------------------------------------------------------+
|             Kernel / Host Abstraction                |
|       System Interfaces / Resource Boundaries        |
+------------------------------------------------------+
|             Host OS / Cloud Runtime                  |
|       Android / Windows / Linux / Cloud              |
+------------------------------------------------------+
|               Hardware & Infrastructure              |
+------------------------------------------------------+
```

The layered model describes intended responsibility boundaries. Actual access is limited by the host platform, runtime, APIs, and granted permissions.

### 3.5 Development maturity and verification

NEIL OS capabilities must be tracked separately as:

- **Specified** — architecture and contract documented.
- **Designed** — interfaces, dependencies, and failure behavior defined.
- **Implemented** — code exists in the authoritative repository.
- **Tested** — evidence exists for unit, integration, and relevant platform tests.
- **Validated** — behavior has been verified in the intended runtime environment.

No subsystem should be marked implemented, tested, or validated solely because it appears in this architecture document. Evidence and version references belong in the NEIL OS repository and release records.

### 3.6 System settings and device capabilities

The NEIL OS settings architecture includes security and privacy, application and storage management, battery and power, and system/device information. These capabilities are divided between NEIL-managed environment controls and privileged host-OS/device controls.

See the [NEIL OS System Settings & Device Capability Reference](docs/NEIL-OS-SYSTEM-SETTINGS-CAPABILITY-REFERENCE.md) for the feature map, host-authority boundaries, and security requirements.

## 3.7 Architecture frameworks and integration contracts

The following documents define the cross-system architecture targets. They are specifications and frameworks, not implementation claims:

- [NEIL OS Full Architecture Blueprint](docs/NEIL-OS-FULL-ARCHITECTURE-BLUEPRINT.md) — detailed 14-module blueprint, system contracts, lifecycle, resource governance, migration/recovery, and staged roadmap.
- [Universal Adapter Architecture](docs/UNIVERSAL-ADAPTER-ARCHITECTURE.md) — adapter contract, provider/protocol mapping, compatibility, capability detection, permission/trust boundaries, lifecycle, and failure isolation.
- [Universal Adapter Decision Register](docs/UNIVERSAL-ADAPTER-DECISION-REGISTER.md) — proposed baselines and explicit review gates for the adapter architecture's open decisions; proposals are not approvals.
- [NEIL OS Architecture Framework](docs/NEIL-OS-ARCHITECTURE-FRAMEWORK.md) — layered host-based environment and the 14-module responsibility framework.
- [Cross-System Integration Architecture](docs/CROSS-SYSTEM-INTEGRATION-ARCHITECTURE.md) — ecosystem responsibility boundaries, integration contracts, compatibility, and verification gates.

## 4. System Directory

| System | Primary responsibility | Repository |
|---|---|---|
| **NEIL OS** | Universal Application Operating Environment | [NEIL-OS](https://github.com/NEIL-Universal-Identity-Engine/NEIL-OS) |
| **NUIE** | Universal identity, authentication, authorization, and trust | [NUIE](https://github.com/NEIL-Universal-Identity-Engine/NUIE) |
| **NEIL Setting** | Configuration and system governance | [NEIL-Setting-](https://github.com/NEIL-Universal-Identity-Engine/NEIL-Setting-) |
| **NEILTzy Platform** | Ecosystem index and cross-system architecture overview | This repository |

NEILTzy AI remains a distinct Central Intelligence system. Its authoritative repository and implementation status should be linked here when confirmed.

## 5. Documentation & Governance

Each system repository is authoritative for its own:

- Source code and implementation.
- Architecture and interface contracts.
- Security and privacy requirements.
- Version history, compatibility, and migration records.
- Test evidence, known limitations, and release status.

Cross-system changes must preserve approved contracts and authority boundaries. No component may grant itself privileges or bypass the designated authority.

## 6. Engineering Principles

1. **Architecture before implementation.**
2. **Explicit contracts before integration.**
3. **Least privilege and clear authority boundaries.**
4. **Compatibility checks before upgrades or migrations.**
5. **Preserve validated behavior; do not rebuild without technical reason.**
6. **Measure and report actual host/runtime capabilities.**
7. **No Path, No Execution. No Verification, No Success.**

## 7. Roadmap

The roadmap is staged and subject to architecture review:

1. Establish and maintain the ecosystem's authoritative repository and documentation map.
2. Define NEIL OS subsystem contracts, interfaces, and dependency boundaries.
3. Implement and verify the host-based application environment in small, testable increments.
4. Validate process lifecycle, storage, permissions, resource governance, I/O adapters, and shell integration.
5. Expand to native runtime and device-level capabilities only when platform access, security, and compatibility requirements are satisfied.

## 8. Documentation Quality Checks

The repository includes a dependency-free Markdown validator at `scripts/validate_docs.py`. The GitHub Actions workflow `.github/workflows/docs-validation.yml` runs it for documentation changes on pull requests and pushes to `main`. It checks local Markdown link targets and balanced fenced-code delimiters. A passing check validates these documentation mechanics only; it does not certify architecture, security, runtime behavior, or implementation readiness.

The architecture review and acceptance gates are documented in [`docs/ARCHITECTURE-REVIEW-AND-ACCEPTANCE-CHECKLIST.md`](docs/ARCHITECTURE-REVIEW-AND-ACCEPTANCE-CHECKLIST.md). This is a review aid, not an approval record or implementation authorization.

## 9. Status

This repository is the **Ecosystem Master Index**. Its documentation describes intended architecture and repository responsibilities; it does not itself implement or deploy the systems listed above.

For implementation status, test evidence, and release decisions, consult the relevant system repository and its verified records.
