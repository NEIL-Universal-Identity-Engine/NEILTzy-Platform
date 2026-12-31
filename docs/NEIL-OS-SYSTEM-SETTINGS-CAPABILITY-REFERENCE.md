# NEIL OS — System Settings & Device Capability Reference

**Document type:** Architecture reference  
**Scope:** NEIL OS and NEIL Setting  
**Status:** Proposed capability map — not an implementation claim

This reference adapts common device-settings concepts into the NEIL ecosystem. It separates controls NEIL OS can provide inside its own environment from privileged operations that remain under the host operating system or device owner.

## 1. Security & Privacy

### 1.1 Screen lock and user authentication
- Provide NEIL OS workspace/session lock and re-authentication.
- Where supported, delegate biometric checks (fingerprint or face unlock) to the host platform's secure authentication APIs.
- Do not collect, store, or process raw biometric templates.
- Device-wide PIN, password, pattern, and lock-screen policy remain host-OS responsibilities unless NEIL OS later runs with explicitly granted system-level authority.

### 1.2 Application permissions
- Maintain an explicit permission and capability registry for applications managed by NEIL OS.
- Request access to camera, microphone, location, contacts, files, and other sensitive capabilities only when needed.
- Apply least privilege, purpose limitation, revocation, and auditable decisions.
- Use host permission prompts and APIs where the host OS owns the underlying permission.
- A NEIL OS permission grant must never silently override a host-OS denial.

### 1.3 Security updates
- Verify signed NEIL OS components and security releases before installation.
- Provide update status, release notes, integrity checks, and controlled rollback where safe.
- Host OS security patches remain distributed and installed through the host vendor's update mechanism.
- Never describe a NEIL OS application update as a device-wide malware-removal or host security patch.

## 2. Application & Storage Management

### 2.1 Application inventory and lifecycle
- List applications installed or registered within the NEIL OS environment.
- Show version, publisher/source, requested capabilities, storage use where measurable, and lifecycle state.
- Support stopping, restarting, disabling, or uninstalling managed applications according to their lifecycle contracts.
- Force-stopping or uninstalling unrelated host applications requires host-level authority and is not assumed.

### 2.2 Storage visibility and cleanup
- Show storage used and available within storage areas that NEIL OS is authorized to inspect.
- Distinguish application data, user files, temporary files, and cache.
- Offer scoped cache cleanup only where ownership and safe deletion are established.
- Do not expose or delete another application's private data or host system files.
- Cloud and remote storage must report provider-returned quota/usage data, not guessed physical capacity.

## 3. Battery & Power

### 3.1 Battery status
- Display battery percentage, charging state, and power telemetry only when the host platform exposes it and the user grants required access.
- Per-application battery attribution is optional and must be shown only when reliable host telemetry exists.
- Do not infer battery health or consumption from incomplete signals.

### 3.2 Power-saving policy
- Offer NEIL OS environment-level efficiency policies: reduce polling, pause nonessential background tasks, defer nonurgent synchronization, and apply bounded resource scheduling.
- Respect host background-execution rules and user-selected system power modes.
- Do not claim to control device-wide battery saver or hardware power states without platform authority.

## 4. System & Device Information

### 4.1 Language, locale, and time
- Provide NEIL OS application/workspace language, locale, date/time display, and time-zone preferences.
- Read host locale/time-zone settings when permitted and offer an explicit choice to follow or override them inside the NEIL environment.
- Changing the device-wide language or clock remains a host setting unless a privileged integration is available.

### 4.2 NEIL OS updates
- Check for compatible NEIL OS releases, verify signatures and compatibility, present change information, and install through a controlled update process.
- Keep NEIL OS versioning separate from Android, Windows, Linux, browser, and cloud-runtime versions.
- Host operating-system updates remain under the host's own update service.

### 4.3 Backup, restore, and reset
- Support backup/export and restore of NEIL OS-managed settings and user data, with encryption, user consent, retention controls, and restore validation.
- Provide a reset of the NEIL OS workspace or its managed application state with clear scope and confirmation.
- Device factory reset is a host-OS/device-owner operation and must never be represented as a NEIL OS capability by default.
- Backup success must be verified; merely starting an upload is not proof of a restorable backup.

### 4.4 About NEIL OS / host device
- Show NEIL OS version, build, release channel, runtime, compatibility status, and diagnostic identifiers.
- Show host OS version and device model only when available through permitted APIs.
- Show RAM/storage figures only when exposed by the host and label whether they are device-wide, runtime-visible, or environment-specific.
- Treat serial numbers, IMEI, hardware identifiers, and other persistent identifiers as sensitive. Do not collect or display them by default; require a clear purpose, explicit authorization, and strict access controls if ever necessary.

## 5. Capability and Authority Matrix

| Feature | NEIL OS environment | Host OS / device authority |
|---|---|---|
| Workspace lock | Can provide its own lock/session control | Owns device lock screen and secure device authentication |
| Biometrics | Can request a host-mediated authentication result | Owns biometric sensor and protected templates |
| App permissions | Can govern its managed app capabilities | Owns device-wide permission enforcement |
| Security updates | Can update signed NEIL OS components | Owns host OS and firmware patches |
| App inventory | Can inventory managed NEIL OS apps | Owns global installed-app inventory |
| Force stop / uninstall | Can manage its own apps | Controls unrelated host apps and system apps |
| Storage / cache | Can inspect and clean authorized managed data | Owns protected system and other-app data |
| Battery | Can display permitted telemetry and optimize its own tasks | Owns device-wide power and battery controls |
| Language / time | Can configure its workspace preferences | Owns device-wide locale and clock |
| System update | Can update NEIL OS | Owns host OS update lifecycle |
| Backup / reset | Can back up and reset NEIL-managed state | Owns device backup policies and factory reset |
| Device information | Can show permitted, minimized metadata | Controls access to hardware identifiers and privileged telemetry |

## 6. Security, Privacy, and Reliability Requirements

1. **Least privilege:** request only the access required for a specific function.
2. **Host authority wins:** NEIL OS cannot bypass host permissions, device-owner policy, or platform security.
3. **User control:** explain purpose, scope, retention, and consequences before sensitive access or destructive actions.
4. **Data minimization:** avoid collecting contacts, location, biometrics, IMEI, serial numbers, or other sensitive data unless essential and explicitly authorized.
5. **Secure update chain:** verify provenance, signatures, compatibility, and integrity before applying updates.
6. **Safe cleanup:** delete only data owned by the managed environment and covered by a defined retention policy.
7. **Recoverability:** validate backups and use staged, recoverable reset/update procedures.
8. **Auditability:** record security-relevant permission changes, update decisions, backup/restore outcomes, and administrative actions without logging secrets.
9. **Capability detection:** show controls only when the host exposes the required API and the user has granted access.
10. **Truthful status:** distinguish specified, designed, implemented, tested, and validated capabilities.

## 7. Placement in the NEIL Ecosystem

- **NEIL Setting** owns the user-facing configuration and governance policy structure: security, privacy, settings, maintenance, and development controls.
- **NEIL OS** provides the runtime services and managed application/workspace capabilities that those settings govern.
- **NUIE** provides identity, authentication, authorization, and trust contracts where integrated.
- **Host OS and device vendors** retain authority over device-wide security, biometric hardware, global permissions, firmware, and factory reset.

This document is an architecture reference for later contract design and implementation. It does not certify that any listed feature currently exists.
