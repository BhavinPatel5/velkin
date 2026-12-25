#!/usr/bin/env node
import { createVelkinMcpHttpServer } from "./mcp-http-server.js";

const port = Number(process.env.VELKIN_MCP_HTTP_PORT ?? process.env.PORT ?? 3100);
/* Only this computer can connect, unless a host is given (0.0.0.0 for a container). */
const host = process.env.VELKIN_MCP_HTTP_HOST ?? "localhost";

createVelkinMcpHttpServer().listen(port, host, () => {
  console.log(`Velkin MCP HTTP → http://${host}:${port}/mcp`);
});
