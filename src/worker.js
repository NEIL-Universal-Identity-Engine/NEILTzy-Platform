import { createPlatformCoreConsumer } from "./integrations/platform-core-consumer.js";

function responseStatus(outcome) {
  if (outcome?.ok) return 200;
  if (Number.isInteger(outcome?.status) && outcome.status >= 400 && outcome.status <= 599) {
    return outcome.status;
  }
  if (outcome?.code === "AUDIT_WRITE_FAILED") return 503;
  if (outcome?.code === "OPERATION_FAILED") return 500;
  if (outcome?.code === "IDENTITY_RESOLVER_UNAVAILABLE") return 503;
  if (outcome?.code === "UNAUTHORIZED_PRINCIPAL") return 401;
  return 403;
}

export function createPlatformConsumerWorker({
  coreContractVersion,
  authRuntime,
  coreCatalog,
  coreAudit,
  resolveExpectedOwner,
  dispatchOperation,
}) {
  if (typeof resolveExpectedOwner !== "function") {
    throw new TypeError("resolveExpectedOwner must be a function");
  }
  if (typeof dispatchOperation !== "function") {
    throw new TypeError("dispatchOperation must be a function");
  }

  const consumer = createPlatformCoreConsumer({
    coreContractVersion,
    authRuntime,
    coreCatalog,
    coreAudit,
  });

  return Object.freeze({
    async fetch(request, env, ctx) {
      const url = new URL(request.url);

      if (url.pathname === "/health") {
        return Response.json({
          ok: true,
          service: "neiltzy-platform",
          compatibility: consumer.compatibility,
        });
      }

      if (request.method !== "POST") {
        return Response.json(
          { ok: false, code: "METHOD_NOT_ALLOWED" },
          { status: 405 },
        );
      }

      let expectedOwner;
      try {
        expectedOwner = await resolveExpectedOwner(request, env);
      } catch {
        return Response.json(
          { ok: false, code: "OWNER_SCOPE_RESOLUTION_FAILED" },
          { status: 503 },
        );
      }

      try {
        const outcome = await consumer.runGuardedOperation({
          request,
          env,
          expectedOwner,
          eventType: `platform.http.${url.pathname}`,
          resource: url.pathname,
          handler: ({ principal, owner, compatibility }) =>
            dispatchOperation({
              request,
              env,
              url,
              ctx,
              principal,
              owner,
              compatibility,
            }),
        });

        return Response.json(outcome, { status: responseStatus(outcome) });
      } catch {
        return Response.json(
          { ok: false, code: "PLATFORM_RUNTIME_FAILED" },
          { status: 500 },
        );
      }
    },
  });
}

// Backward-compatible export for existing consumers.
export const createPlatformWorker = createPlatformConsumerWorker;
