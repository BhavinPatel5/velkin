// @vitest-environment node
import { strict as assert } from "node:assert";
import { request } from "node:http";
import { connect, type AddressInfo } from "node:net";
import { afterAll, beforeAll, test } from "vitest";
import { createVelkinMcpHttpServer } from "../src/mcp-http-server.js";

const server = createVelkinMcpHttpServer();
let port = 0;

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  port = (server.address() as AddressInfo).port;
});
afterAll(() => {
  server.closeAllConnections();
  server.close();
});

/** Send text as it is, so that a request a client would refuse to make still arrives. */
function raw(text: string): Promise<string> {
  return new Promise((resolve, reject) => {
    let answer = "";
    const socket = connect(port, "127.0.0.1", () => socket.write(text));
    socket.on("data", (chunk) => (answer += chunk));
    socket.on("close", () => resolve(answer));
    socket.on("error", reject);
  });
}

async function call(method: string, params: object): Promise<Record<string, any>> {
  const response = await fetch(`http://127.0.0.1:${port}/mcp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  assert.equal(response.status, 200);
  return ((await response.json()) as { result: Record<string, any> }).result;
}

test("answers a malformed request with 400 and stays up", async () => {
  assert.match(await raw("GET /mcp HTTP/1.1\r\nHost: a b[\r\n\r\n"), /^HTTP\/1\.1 400 /);
  const withBody = "GET /mcp HTTP/1.1\r\nHost: localhost\r\nContent-Length: 2\r\n\r\n{}";
  assert.match(await raw(withBody), /^HTTP\/1\.1 400 /);
  assert((await call("tools/list", {})).tools.length > 0);
});

test("refuses a body that is too large", async () => {
  const status = await new Promise<number | undefined>((resolve, reject) => {
    const req = request({ port, host: "127.0.0.1", path: "/mcp", method: "POST" }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    req.on("error", reject);
    req.end(Buffer.alloc(1024 * 1024 + 1));
  });
  assert.equal(status, 413);
});

test("does not read files for a remote caller", async () => {
  const { tools } = await call("tools/list", {});
  const lint = tools.find((tool: { name: string }) => tool.name === "velkin_lint");
  assert.deepEqual(Object.keys(lint.inputSchema.properties), ["code", "framework"]);
  const result = await call("tools/call", {
    name: "velkin_lint",
    arguments: { filePath: process.argv[1] },
  });
  assert(!JSON.stringify(result).includes("snippet"));
});
