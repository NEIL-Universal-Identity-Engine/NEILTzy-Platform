import { createPlatformCoreConsumer } from "./integrations/platform-core-consumer.js";

export function createPlatformWorker({
  coreContractVersion,
  authRuntime,
  coreCatalog,
  coreAudit,
  expectedOwnerResolver,
}) {
  if (typeof expectedOwnerResolver !== "function") {
    throw new TypeError("expectedOwnerResolver must be a function");
  }

  const consumer = createPlatformCoreConsumer({
    coreContractVersion,
    authRuntime,
    coreCatalog,
    coreAudit,
  });

  return Object.freeze({
    async fetch(request, env) {
      const url = new URL(request.url);

      if (url.pathname === "/health") {
        return Response.json({
          ok: true,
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
        expectedOwner = await expectedOwnerResolver(request, env);
      } catch {
        return Response.json(
          { ok: false, code: "OWNER_SCOPE_RESOLUTION_FAILED" },
          { status: 503 },
        );
      }

      const outcome = await consumer.runGuardedOperation({
        request,
        env,
        expectedOwner,
        eventType: `platform.http.${url.pathname}`,
        resource: url.pathname,
        handler: async ({ principal, owner }) => ({
          ok: true,
          actor: principal,
          owner,
        }),
      });

      const status = outcome?.ok ? 200 : 403;
      return Response.json(outcome, { status });
    },
  });
}
