import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { handleVelkinMcpHttpRequest, MCP_CORS_HEADERS } from "./mcp-http-handler.js";

const MAX_BODY_BYTES = 1024 * 1024;

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function readBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, "Request body is too large");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function toRequest(req: IncomingMessage): Promise<Request> {
  const body = await readBody(req);
  try {
    return new Request(`http://${req.headers.host ?? "localhost"}${req.url ?? "/"}`, {
      method: req.method,
      headers: req.headers as HeadersInit,
      body: body.length ? new Uint8Array(body) : undefined,
    });
  } catch {
    /* A bad Host header, or a GET with a body. */
    throw new HttpError(400, "Bad request");
  }
}

async function answer(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    const response = await handleVelkinMcpHttpRequest(await toRequest(req));
    const body = Buffer.from(await response.arrayBuffer());
    res.writeHead(response.status, Object.fromEntries(response.headers.entries()));
    res.end(body);
  } catch (error) {
    const known = error instanceof HttpError;
    if (!known && !req.destroyed) console.error("[velkin-mcp]", error);
    if (res.headersSent || res.destroyed) {
      res.destroy();
      return;
    }
    /* Closing the connection also stops a body that is still being sent. */
    res.writeHead(known ? error.status : 500, {
      ...MCP_CORS_HEADERS,
      "Content-Type": "application/json",
      Connection: "close",
    });
    res.end(JSON.stringify({ error: known ? error.message : "Internal server error" }));
  }
}

/** Node server for the MCP handler. One bad request never ends it for the other callers. */
export function createVelkinMcpHttpServer(): Server {
  return createServer((req, res) => void answer(req, res));
}
