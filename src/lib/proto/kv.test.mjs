import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

// A stand-in for Upstash that is having a bad moment.
async function failingKv() {
  const server = http.createServer((_req, res) => {
    res.writeHead(503).end("unavailable");
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return server;
}

test("a strict read fails loudly when KV answers non-OK", async () => {
  const server = await failingKv();
  process.env.KV_REST_API_URL = `http://127.0.0.1:${server.address().port}`;
  process.env.KV_REST_API_TOKEN = "test";
  try {
    const { hgetall } = await import("./kv.ts");
    await assert.rejects(hgetall("nespresso:events:gif", { strict: true }));
    // The case study keeps its quiet fallback.
    assert.deepEqual(await hgetall("nespresso:events"), {});
  } finally {
    server.close();
  }
});
