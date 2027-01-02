import test from "node:test";
import assert from "node:assert/strict";
import { createPlatformConsumerWorker } from "../src/worker.js";

const principal = { subject: "owner-123", principalType: "user" };

function makeWorker({
  verify = async () => principal,
  append = async () => ({ ok: true }),
  resolveOwner = async () => "owner-123",
  dispatch = async ({ principal: actor, owner, url }) => ({
    ok: true,
    actor,
    owner,
    path: url.pathname,
  }),
} = {}) {
  const auditEvents = [];
  const dispatchCalls = [];
  const worker = createPlatformConsumerWorker({
    coreContractVersion: "1.0.0",
    authRuntime: { verifyRequest: verify },
    coreCatalog: { list: async () => [] },
    coreAudit: {
      append: async (event) => {
        auditEvents.push(event);
        return append(event, auditEvents.length);
      },
    },
    resolveExpectedOwner: resolveOwner,
    dispatchOperation: async (input) => {
      dispatchCalls.push(input);
      return dispatch(input);
    },
  });
  return { worker, auditEvents, dispatchCalls };
}

const post = (path = "/workspace/update", headers = {}) =>
  new Request(`https://platform.test${path}`, { method: "POST", headers });

test("health identifies Platform and reports Core compatibility", async () => {
  const { worker } = makeWorker();
  const response = await worker.fetch(new Request("https://platform.test/health"), {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.service, "neiltzy-platform");
  assert.equal(body.compatibility.compatible, true);
});

test("rejects non-POST routes outside health", async () => {
  const { worker, auditEvents, dispatchCalls } = makeWorker();
  const response = await worker.fetch(new Request("https://platform.test/workspace"), {});
  assert.equal(response.status, 405);
  assert.deepEqual(await response.json(), { ok: false, code: "METHOD_NOT_ALLOWED" });
  assert.equal(auditEvents.length, 0);
  assert.equal(dispatchCalls.length, 0);
});

test("dispatches only after NUIE verification and intent audit", async () => {
  const order = [];
  const { worker, auditEvents, dispatchCalls } = makeWorker({
    append: async (event) => {
      order.push(`audit:${event.status}`);
      return { ok: true };
    },
    dispatch: async ({ principal: actor, owner, url }) => {
      order.push("dispatch");
      return { ok: true, actor, owner, path: url.pathname };
    },
  });
  const response = await worker.fetch(post(), {});
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.actor.subject, "owner-123");
  assert.equal(body.owner, "owner-123");
  assert.deepEqual(order, ["audit:started", "dispatch", "audit:ok"]);
  assert.equal(auditEvents.length, 2);
  assert.equal(dispatchCalls.length, 1);
});

test("passes request, environment, URL and execution context to dispatcher", async () => {
  const env = { marker: "environment" };
  const ctx = { marker: "execution-context" };
  const { worker, dispatchCalls } = makeWorker();
  const request = post("/workspace/run");
  await worker.fetch(request, env, ctx);
  assert.equal(dispatchCalls[0].request, request);
  assert.equal(dispatchCalls[0].env, env);
  assert.equal(dispatchCalls[0].ctx, ctx);
  assert.equal(dispatchCalls[0].url.pathname, "/workspace/run");
});

test("rejects spoofed identity before dispatch or audit", async () => {
  const { worker, auditEvents, dispatchCalls } = makeWorker();
  const response = await worker.fetch(post("/workspace", {
    "x-neiltzy-principal": "attacker",
  }), {});
  assert.equal(response.status, 403);
  assert.equal((await response.json()).code, "FORGED_IDENTITY_HEADER");
  assert.equal(auditEvents.length, 0);
  assert.equal(dispatchCalls.length, 0);
});

test("fails closed when NUIE verification fails", async () => {
  const { worker, auditEvents, dispatchCalls } = makeWorker({
    verify: async () => null,
  });
  const response = await worker.fetch(post(), {});
  assert.equal(response.status, 401);
  assert.equal(dispatchCalls.length, 0);
  assert.equal(auditEvents.length, 0);
});

test("fails closed when owner scope resolution fails", async () => {
  const { worker, auditEvents, dispatchCalls } = makeWorker({
    resolveOwner: async () => { throw new Error("scope unavailable"); },
  });
  const response = await worker.fetch(post(), {});
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, "OWNER_SCOPE_RESOLUTION_FAILED");
  assert.equal(auditEvents.length, 0);
  assert.equal(dispatchCalls.length, 0);
});

test("does not dispatch when required intent audit is unavailable", async () => {
  const { worker, auditEvents, dispatchCalls } = makeWorker({
    append: async () => ({ ok: false, code: "AUDIT_UNAVAILABLE" }),
  });
  const response = await worker.fetch(post(), {});
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, "AUDIT_WRITE_FAILED");
  assert.equal(auditEvents.length, 1);
  assert.equal(dispatchCalls.length, 0);
});

test("reports dispatcher exceptions as operation failures", async () => {
  const { worker, auditEvents, dispatchCalls } = makeWorker({
    dispatch: async () => { throw new Error("dispatcher unavailable"); },
  });
  const response = await worker.fetch(post(), {});
  assert.equal(response.status, 500);
  assert.equal((await response.json()).code, "OPERATION_FAILED");
  assert.equal(dispatchCalls.length, 1);
  assert.deepEqual(auditEvents.map((event) => event.status), ["started", "failed"]);
});

test("requires a dispatcher", () => {
  assert.throws(() => createPlatformConsumerWorker({
    coreContractVersion: "1.0.0",
    authRuntime: { verifyRequest: async () => principal },
    coreCatalog: { list: async () => [] },
    coreAudit: { append: async () => ({ ok: true }) },
    resolveExpectedOwner: async () => "owner-123",
  }), /dispatchOperation must be a function/);
});
