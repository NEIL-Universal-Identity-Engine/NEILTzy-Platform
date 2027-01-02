import { createPlatformCoreConnector } from "neiltzy-core/src/platform/core-connector.js";

export const PLATFORM_CONSUMER_CONTRACT = Object.freeze({
  consumer: "neiltzy-core",
  provider: "neiltzy-platform",
  version: "1.0.0",
  supportedCoreContracts: Object.freeze({
    min: "1.0.0",
    max: "1.999.999",
  }),
});

const FORBIDDEN_IDENTITY_HEADERS = Object.freeze([
  // Platform-facing identity aliases.
  "x-neiltzy-owner",
  "x-neiltzy-subject",
  "x-neiltzy-principal",
  "x-actor-id",
  // Core identity-guard headers; reject these before invoking Core as well.
  "x-mells-subject",
  "x-owner-id",
  "x-user-id",
  "x-principal-id",
]);

export function rejectSpoofedIdentityFields(request) {
  if (!request?.headers || typeof request.headers.has !== "function") {
    return { ok: false, code: "INVALID_REQUEST" };
  }

  const hit = FORBIDDEN_IDENTITY_HEADERS.find((header) =>
    request.headers.has(header)
  );

  return hit
    ? { ok: false, code: "FORGED_IDENTITY_HEADER", header: hit }
    : { ok: true };
}

export function createPlatformCoreConsumer({
  coreContractVersion,
  platformContract = PLATFORM_CONSUMER_CONTRACT,
  authRuntime,
  coreCatalog,
  coreAudit,
}) {
  const guardedAuthRuntime = {
    async verifyRequest(request, env) {
      try {
        const verified = await authRuntime?.verifyRequest?.(request, env);
        // Core's contract expects a verified principal, not an auth result
        // envelope. Any explicit denial or malformed result fails closed.
        if (!verified || verified.ok === false || !verified.subject || !verified.principalType) {
          return null;
        }
        return verified;
      } catch {
        // Authentication infrastructure errors must never reach the handler
        // or create audit records.
        return null;
      }
    },
  };

  const connector = createPlatformCoreConnector({
    coreContractVersion,
    platformContract,
    authRuntime: guardedAuthRuntime,
    coreCatalog,
    coreAudit,
  });

  async function runGuardedOperation({
    request,
    env,
    expectedOwner,
    eventType = "platform.operation",
    resource = null,
    handler,
  }) {
    const headerCheck = rejectSpoofedIdentityFields(request);
    if (!headerCheck.ok) return headerCheck;

    if (typeof expectedOwner !== "string" || expectedOwner.trim() === "") {
      return { ok: false, code: "OWNER_SCOPE_REQUIRED" };
    }
    if (typeof handler !== "function") {
      return { ok: false, code: "OPERATION_HANDLER_REQUIRED" };
    }

    const auth = await connector.authorizeRequest(
      request,
      env,
      expectedOwner.trim()
    );
    if (!auth?.ok) return auth ?? { ok: false, code: "UNAUTHORIZED" };

    // Write an intent record before allowing the mutation to execute. If the
    // audit sink is unavailable, fail closed and do not invoke the handler.
    const intentAudit = await connector.appendAudit(
      {
        type: eventType,
        resource,
        status: "started",
      },
      auth
    );
    if (!intentAudit?.ok) {
      return { ok: false, code: "AUDIT_WRITE_FAILED", phase: "before-operation", detail: intentAudit };
    }

    let result;
    try {
      result = await handler({
        principal: auth.principal,
        owner: auth.owner,
        compatibility: auth.compatibility,
      });
    } catch (error) {
      const failureAudit = await connector.appendAudit(
        {
          type: eventType,
          resource,
          status: "failed",
          error: error instanceof Error ? error.message : "OPERATION_FAILED",
        },
        auth
      );
      if (!failureAudit?.ok) {
        return {
          ok: false,
          code: "AUDIT_WRITE_FAILED",
          phase: "after-operation-failure",
          operationExecuted: true,
          detail: failureAudit,
        };
      }
      return {
        ok: false,
        code: "OPERATION_FAILED",
        detail: error instanceof Error ? error.message : undefined,
      };
    }

    const completionAudit = await connector.appendAudit(
      {
        type: eventType,
        resource,
        status: result?.ok === false ? "denied" : "ok",
      },
      auth
    );

    if (!completionAudit?.ok) {
      return {
        ok: false,
        code: "AUDIT_WRITE_FAILED",
        phase: "after-operation",
        operationExecuted: true,
        detail: completionAudit,
      };
    }

    return result;
  }

  return Object.freeze({
    compatibility: connector.compatibility,
    readCatalog: connector.readCatalog,
    runGuardedOperation,
  });
}
