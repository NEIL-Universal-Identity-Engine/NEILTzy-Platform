import test from "node:test";
import assert from "node:assert/strict";
import { createPlatformWorker } from "../src/worker.js";

const principal = { subject: "owner-123", principalType: "user" };

function makeWorker({ verify = async () => principal, append = async () => ({ ok: true }), resolveOwner = async () => "owner-123" } = {}) {
  const auditEvents = [];
  const worker = createPlatformWorker({
    coreContractVersion: "1.0.0",
    authRuntime: { verifyRequest: verify },
    coreCatalog: { list: async () => [] },
    coreAudit: {
      append: async (event) => {
        auditEvents.push(event);
        return append(event, auditEvents.length);
      },
    },
    expectedOwnerResolver: resolveOwner,
  });
  return { worker, auditEvents };
}

test("serves health and reports Core compatibility", async () => {
  const { worker } = makeWorker();
  const response = await worker.fetch(new Request("https://platform.test/health"), {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.compatibility.compatible, true);
});

test("rejects non-POST routes outside health", async () => {
  const { worker, auditEvents } = makeWorker();
  const response = await worker.fetch(new Request("https://platform.test/workspace"), {});
  assert.equal(response.status, 405);
  assert.deepEqual(await response.json(), { ok: false, code: "METHOD_NOT_ALLOWED" });
  assert.equal(auditEvents.length, 0);
});

test("routes POST through NUIE verification and guarded audit", async () => {
  const { worker, auditEvents } = makeWorker();
  const response = await worker.fetch(
    new Request("https://platform.test/workspace/update", { method: "POST" }),
    {},
  );
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.actor.subject, "owner-123");
  assert.equal(body.owner, "owner-123");
  assert.deepEqual(auditEvents.map((event) => event.status), ["started", "ok"]);
});

test("rejects spoofed identity before audit", async () => {
  const { worker, auditEvents } = makeWorker();
  const response = await worker.fetch(
    new Request("https://platform.test/workspace", {
      method: "POST",
      headers: { "x-neiltzy-principal": "attacker" },
    }),
    {},
  );
  assert.equal(response.status, 403);
  assert.equal((await response.json()).code, "FORGED_IDENTITY_HEADER");
  assert.equal(auditEvents.length, 0);
});

test("fails closed when owner scope resolution fails", async () => {
  const { worker, auditEvents } = makeWorker({
    resolveOwner: async () => { throw new Error("scope unavailable"); },
  });
  const response = await worker.fetch(
    new Request("https://platform.test/workspace", { method: "POST" }),
    {},
  );
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, "OWNER_SCOPE_RESOLUTION_FAILED");
  assert.equal(auditEvents.length, 0);
});

test("fails closed when the required intent audit is unavailable", async () => {
  const { worker, auditEvents } = makeWorker({
    append: async () => ({ ok: false, code: "AUDIT_UNAVAILABLE" }),
  });
  const response = await worker.fetch(
    new Request("https://platform.test/workspace", { method: "POST" }),
    {},
  );
  assert.equal(response.status, 403);
  assert.equal((await response.json()).code, "AUDIT_WRITE_FAILED");
  assert.equal(auditEvents.length, 1);
});
