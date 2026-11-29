import http from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  createCompanionMcpServer,
  SERVER_NAME,
  SERVER_VERSION,
  type CompanionServerDependencies,
} from "./mcp-server.js";

export interface HttpServerOptions {
  host?: string;
  port?: number;
  deps?: CompanionServerDependencies;
}

export interface RunningHttpServer {
  server: http.Server;
  url: string;
  port: number;
  close(): Promise<void>;
}

/**
 * Starts a local stateless Streamable HTTP MCP server at /mcp (plus GET /health).
 * Binds strictly to 127.0.0.1 by default to avoid exposing local shortlist/audit data on the LAN.
 */
export async function startStreamableHttpServer(
  options: HttpServerOptions = {},
): Promise<RunningHttpServer> {
  const host = options.host ?? "127.0.0.1";
  const port = options.port ?? 3845;

  const httpServer = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url ?? "/", `http://${host}:${port}`);

    if (req.method === "GET" && reqUrl.pathname === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          status: "ok",
          server: SERVER_NAME,
          version: SERVER_VERSION,
          endpoint: "/mcp",
        }),
      );
      return;
    }

    if (reqUrl.pathname !== "/mcp") {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Not found. Use POST /mcp for MCP requests." }));
      return;
    }

    if (req.method !== "POST") {
      res.writeHead(405, {
        "Content-Type": "application/json",
        Allow: "POST",
      });
      res.end(JSON.stringify({ error: "Method not allowed. Stateless Streamable HTTP accepts POST /mcp." }));
      return;
    }

    const mcpServer = createCompanionMcpServer(options.deps);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    try {
      await mcpServer.connect(transport);
      await transport.handleRequest(req, res);
    } catch (error: unknown) {
      if (!res.headersSent) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            error: {
              code: -32603,
              message: error instanceof Error ? error.message : "Internal server error",
            },
            id: null,
          }),
        );
      }
    } finally {
      await transport.close().catch(() => undefined);
      await mcpServer.close().catch(() => undefined);
    }
  });

  await new Promise<void>((resolve, reject) => {
    httpServer.once("error", reject);
    httpServer.listen(port, host, () => {
      httpServer.off("error", reject);
      resolve();
    });
  });

  const address = httpServer.address();
  const actualPort =
    address && typeof address === "object" ? address.port : port;

  return {
    server: httpServer,
    port: actualPort,
    url: `http://${host}:${actualPort}/mcp`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        httpServer.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}
