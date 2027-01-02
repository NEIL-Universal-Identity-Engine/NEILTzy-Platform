# Runtime Boundary & Integration Map

**Document ID:** NTP-RUNTIME-MAP-001  
**Status:** Active implementation map — capability maturity is evidence-based  
**Canonical rule:** one owner per capability; consumers call contracts instead of copying implementations.

## 1. Repository ownership

| System | Authoritative responsibility | Platform relationship |
|---|---|---|
| NEILTzy Core | Central control/intelligence contracts, orchestration, capability registry, Core connector | Platform imports the published Core connector; it does not reimplement Core logic |
| NEILTzy Platform (this repository) | Cross-system integration adapters, compatibility checks, Platform runtime boundary, integration conformance | Owns Platform-side adapters and operational entry points only |
| NUIE | Identity, authentication, authorization, trust and authority decisions | Platform delegates verification to Core's NUIE-backed connector; it must not mint identity |
| NEIL-OS | Application runtime, application lifecycle, system services and environment | Platform exposes integration contracts; it does not duplicate OS lifecycle managers |
| Mells Compute Engine | Compute execution, scheduling and resource/provider management | Platform consumes approved compute contracts; it must not create a parallel compute engine |
| NEILTzy AI | AI task interpretation, planning and model/provider orchestration | Platform supplies integration boundary; AI policy and routing remain with AI/Core |
| NDEE | User-facing work environment and interaction | UI consumes authorized APIs; no identity or compute authority is inferred from UI state |
| Infrastructure Adapters | Provider-specific translation to cloud, storage, host and device APIs | Platform governs integration boundaries; provider adapters remain separately owned |
| Preservation System | Backup, recovery, portability and integrity evidence | Platform integrates with preservation contracts; it does not create a competing backup store |

The repository locations for systems not yet linked by an approved contract are intentionally not guessed here. Add their exact repository URL and contract version when confirmed.

## 2. Current executable path

```text
Platform request handler (consumer-owned; route wiring pending)
        |
        v
src/integrations/platform-core-consumer.js
        |
        | rejects forged identity headers
        | validates consumer/provider compatibility
        | delegates principal + owner verification
        v
NEILTzy-Core: src/platform/core-connector.js
        |
        +--> NUIE-backed identity/auth resolution
        +--> scoped owner authorization
        +--> Core audit + capability/catalog services
        |
        v
Platform operation handler (runs only after authorization + audit intent)
```

**Implemented in this branch:** the guarded consumer adapter and isolated Node tests.  
**Not yet implemented:** binding the adapter to a concrete HTTP/Worker route, end-to-end NUIE credential verification in the Platform runtime, durable cross-request audit storage, and staging validation. Do not label the Platform service production-ready until these gates pass.

## 3. Single-source rules (anti-duplication)

1. Identity truth and authorization decisions: NUIE/Core connector only. Platform may validate request shape but must not trust caller-supplied principal headers.
2. Core orchestration and capability decisions: NEILTzy Core. Platform calls the contract; it does not copy Core modules.
3. Application lifecycle: NEIL-OS. Platform does not add a second lifecycle manager.
4. Compute jobs/resources: Mells Compute Engine/Core's approved compute interface. Platform does not implement a parallel scheduler.
5. Provider-specific behavior: the matching Infrastructure Adapter. Platform stores references and compatibility metadata, not provider credentials or duplicated adapters.
6. Backup/recovery: Preservation System. Platform does not maintain a shadow backup implementation.
7. Cross-system integration: Platform adapter + versioned contract. Do not copy source files between repositories to satisfy imports.

## 4. File placement

| Path | Single responsibility |
|---|---|
| `src/integrations/platform-core-consumer.js` | Core consumer adapter, identity-header rejection, owner-scoped guarded operation and audit outcome |
| `test/platform-core-consumer.test.js` | Adapter contract, denial, audit and failure-path tests |
| `docs/CROSS-SYSTEM-INTEGRATION-ARCHITECTURE.md` | Ecosystem-level responsibility and integration architecture |
| `docs/UNIVERSAL-ADAPTER-ARCHITECTURE.md` | Adapter design specification |
| `docs/UNIVERSAL-ADAPTER-DECISION-REGISTER.md` | Open/proposed adapter decisions and their approval status |
| `docs/RUNTIME-BOUNDARY-AND-INTEGRATION-MAP.md` | Canonical ownership map and current runtime maturity |
| `.github/workflows/platform-runtime-ci.yml` | Platform runtime syntax and test gate |

Do not create alternate files such as `core-consumer.js`, `platform-core-adapter.js`, or a second identity guard for the same path. Extend the canonical file or introduce a new file only when it owns a distinct boundary.

## 5. Integration gates

| Gate | Required evidence | Current state |
|---|---|---|
| Contract dependency | Exact Core commit and connector import resolves in CI | Pending CI |
| Adapter safety | Forged identity, owner mismatch, audit failure tests | Tests authored; CI pending |
| Route wiring | Real Platform route invokes the adapter; no bypass path | Pending |
| Identity integration | NUIE-backed verification with valid, expired, revoked and wrong-audience credentials | Pending |
| Persistence | Durable audit and idempotency/reconciliation behavior | Pending |
| Runtime validation | Staging smoke tests and compatibility evidence | Pending |

A green unit-test workflow is necessary but does not prove end-to-end integration. A route is not authorized merely because the adapter exists.

## 6. Change control

- Keep the Platform adapter on its feature branch until CI and review are complete.
- Update this map whenever ownership, imports, routes or contract versions change.
- Before adding a file, search the repository for an existing owner of the same responsibility.
- Never merge, deploy, provision credentials, or change D1 as part of a documentation/adapter-only change without explicit approval.
