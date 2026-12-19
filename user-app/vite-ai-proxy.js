/**
 * Vite Dev Proxy for NavAI Worker AI Gateway
 * All /api/ai/* requests are forwarded directly to the local Cloudflare Worker (wrangler dev).
 * Zero provider API keys are used or stored in the frontend dev server.
 */
export function aiProxyPlugin(env = {}) {
  const workerBaseUrl = env.VITE_WORKER_API_URL || process.env.VITE_WORKER_API_URL || 'http://127.0.0.1:8787';

  return {
    name: 'vite-ai-gateway-proxy',
    configureServer(server) {
      server.middlewares.use('/api/ai', async (req, res, next) => {
        const targetUrl = `${workerBaseUrl.replace(/\/$/, '')}/api/ai${req.url || ''}`;
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', async () => {
          try {
            const headers = {};
            for (const [k, v] of Object.entries(req.headers)) {
              if (k.toLowerCase() === 'host' || k.toLowerCase() === 'content-length') continue;
              if (typeof v === 'string') headers[k] = v;
            }
            const body = chunks.length > 0 && req.method !== 'GET' && req.method !== 'HEAD'
              ? Buffer.concat(chunks)
              : undefined;

            const upstream = await fetch(targetUrl, {
              method: req.method,
              headers,
              body,
            });

            res.statusCode = upstream.status;
            upstream.headers.forEach((val, key) => {
              const lower = key.toLowerCase();
              if (lower !== 'transfer-encoding' && lower !== 'content-encoding' && lower !== 'content-length') {
                res.setHeader(key, val);
              }
            });
            const buf = Buffer.from(await upstream.arrayBuffer());
            res.end(buf);
          } catch (err) {
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'WORKER_UNREACHABLE', message: err.message || 'Local Worker not running' }));
          }
        });
      });
    },
  };
}
