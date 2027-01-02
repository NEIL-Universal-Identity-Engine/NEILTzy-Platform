import test from "node:test";
import assert from "node:assert/strict";
import {
  createPlatformCoreConsumer,
  PLATFORM_CONSUMER_CONTRACT,
  rejectSpoofedIdentityFields,
} from "../src/integrations/platform-core-consumer.js";

const principal = {
  subject: "owner-123",
  principalType: "user",
};

function makeConsumer({ append = async () => ({ ok: true }), verify = async () => principal } = {}) {
  const events = [];
  const consumer = createPlatformCoreConsumer({
    coreContractVersion: "1.0.0",
    authRuntime: { verifyRequest: verify },
    coreCatalog: { list: async () => ["workspace"] },
    coreAudit: {
      append: async (event) => {
        events.push(event);
        return append(event, events.length);
      },
    },
  });
  return { consumer, events };
}

function request(headers = {}) {
  return new Request("https://platform.example.test/resource", { headers });
}

const baseOperation = {
  request: request(),
  env: {},
  expectedOwner: "owner-123",
  eventType: "workspace.update",
  resource: "workspace:alpha",
};

test("declares the Core/Platform contract and exposes Core compatibility", () => {
  assert.equal(PLATFORM_CONSUMER_CONTRACT.consumer, "neiltzy-core");
  assert.equal(PLATFORM_CONSUMER_CONTRACT.provider, "neiltzy-platform");
  const { consumer } = makeConsumer();
  assert.equal(consumer.compatibility.compatible, true);
});

test("rejects Platform and Core identity-spoofing headers", () => {
  for (const header of [
    "x-neiltzy-owner",
    "x-neiltzy-subject",
    "x-neiltzy-principal",
    "x-actor-id",
    "x-mells-subject",
    "x-owner-id",
    "x-user-id",
    "x-principal-id",
  ]) {
    const result = rejectSpoofedIdentityFields(request({ [header]: "forged" }));
    assert.equal(result.ok, false, header);
    assert.equal(result.code, "FORGED_IDENTITY_HEADER", header);
  }
});

test("does not authorize or execute a forged identity request", async () => {
  let verified = false;
  let executed = false;
  const { consumer, events } = makeConsumer({
    verify: async () => {
      verified = true;
      return principal;
    },
  });

  const result = await consumer.runGuardedOperation({
    ...baseOperation,
    request: request({ "x-neiltzy-owner": "attacker" }),
    handler: async () => {
      executed = true;
      return { ok: true };
    },
  });

  assert.equal(result.code, "FORGED_IDENTITY_HEADER");
  assert.equal(verified, false);
  assert.equal(executed, false);
  assert.equal(events.length, 0);
});


test("rejects x-neiltzy-principal spoofing before handler or audit", async () => {
  let executed = false;
  const { consumer, events } = makeConsumer();
  const result = await consumer.runGuardedOperation({
    ...baseOperation,
    request: request({ "x-neiltzy-principal": "attacker" }),
    handler: async () => {
      executed = true;
      return { ok: true };
    },
  });

  assert.equal(result.code, "FORGED_IDENTITY_HEADER");
  assert.equal(executed, false);
  assert.equal(events.length, 0);
});

test("fails closed for invalid NUIE verification without writing audit", async () => {
  for (const verify of [
    async () => null,
    async () => ({ ok: false, code: "TOKEN_INVALID" }),
    async () => { throw new Error("NUIE unavailable"); },
  ]) {
    let executed = false;
    const { consumer, events } = makeConsumer({ verify });
    const result = await consumer.runGuardedOperation({
      ...baseOperation,
      handler: async () => {
        executed = true;
        return { ok: true };
      },
    });

    assert.equal(result.ok, false);
    assert.equal(executed, false);
    assert.equal(events.length, 0);
  }
});

test("returns AUDIT_WRITE_FAILED when required audit append fails", async () => {
  let executed = false;
  const { consumer, events } = makeConsumer({
    append: async () => ({ ok: false, code: "AUDIT_UNAVAILABLE" }),
  });
  const result = await consumer.runGuardedOperation({
    ...baseOperation,
    handler: async () => {
      executed = true;
      return { ok: true };
    },
  });

  assert.equal(result.code, "AUDIT_WRITE_FAILED");
  assert.equal(result.phase, "before-operation");
  assert.equal(executed, false);
  assert.equal(events.length, 1);
});

test("requires an explicit owner scope and enforces the verified subject", async () => {
  const { consumer } = makeConsumer();
  const missing = await consumer.runGuardedOperation({
    ...baseOperation,
    expectedOwner: " ",
    handler: async () => ({ ok: true }),
  });
  assert.equal(missing.code, "OWNER_SCOPE_REQUIRED");

  let executed = false;
  const mismatch = await consumer.runGuardedOperation({
    ...baseOperation,
    expectedOwner: "another-owner",
    handler: async () => {
      executed = true;
      return { ok: true };
    },
  });
  assert.equal(mismatch.error, "OWNER_MISMATCH_FORBIDDEN");
  assert.equal(executed, false);
});

test("writes intent and completion audit around an authorized operation", async () => {
  const { consumer, events } = makeConsumer();
  let received;
  const result = await consumer.runGuardedOperation({
    ...baseOperation,
    handler: async (context) => {
      received = context;
      return { ok: true, value: "updated" };
    },
  });

  assert.deepEqual(result, { ok: true, value: "updated" });
  assert.equal(received.owner, "owner-123");
  assert.equal(received.principal.subject, "owner-123");
  assert.deepEqual(events.map((event) => event.status), ["started", "ok"]);
  assert.equal(events[0].resource, "workspace:alpha");
});

test("fails closed before mutation when the intent audit cannot be written", async () => {
  let executed = false;
  const { consumer, events } = makeConsumer({
    append: async () => ({ ok: false, code: "AUDIT_UNAVAILABLE" }),
  });
  const result = await consumer.runGuardedOperation({
    ...baseOperation,
    handler: async () => {
      executed = true;
      return { ok: true };
    },
  });

  assert.equal(result.code, "AUDIT_WRITE_FAILED");
  assert.equal(result.phase, "before-operation");
  assert.equal(executed, false);
  assert.equal(events.length, 1);
});

test("records handler failures and does not report success", async () => {
  const { consumer, events } = makeConsumer();
  const result = await consumer.runGuardedOperation({
    ...baseOperation,
    handler: async () => {
      throw new Error("write rejected");
    },
  });

  assert.equal(result.code, "OPERATION_FAILED");
  assert.deepEqual(events.map((event) => event.status), ["started", "failed"]);
});

test("reports when the operation ran but its completion audit failed", async () => {
  const { consumer } = makeConsumer({
    append: async (_event, index) =>
      index === 1 ? { ok: true } : { ok: false, code: "AUDIT_UNAVAILABLE" },
  });
  let executed = false;
  const result = await consumer.runGuardedOperation({
    ...baseOperation,
    handler: async () => {
      executed = true;
      return { ok: true };
    },
  });

  assert.equal(executed, true);
  assert.equal(result.code, "AUDIT_WRITE_FAILED");
  assert.equal(result.phase, "after-operation");
  assert.equal(result.operationExecuted, true);
});

test("requires a handler before entering the operation", async () => {
  const { consumer, events } = makeConsumer();
  const result = await consumer.runGuardedOperation({
    ...baseOperation,
    handler: null,
  });
  assert.equal(result.code, "OPERATION_HANDLER_REQUIRED");
  assert.equal(events.length, 0);
});
test("fails closed when the audit sink throws before the operation", async () => {
  let executed = false;
  const { consumer, events } = makeConsumer({
    append: async () => {
      throw new Error("audit storage unavailable");
    },
  });
  const result = await consumer.runGuardedOperation({
    ...baseOperation,
    handler: async () => {
      executed = true;
      return { ok: true };
    },
  });

  assert.equal(result.code, "AUDIT_WRITE_FAILED");
  assert.equal(result.phase, "before-operation");
  assert.equal(result.detail.code, "AUDIT_UNAVAILABLE");
  assert.equal(executed, false);
  assert.equal(events.length, 1);
});
