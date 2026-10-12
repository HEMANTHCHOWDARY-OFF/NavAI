/**
 * Vite AI Gateway Proxy Plugin
 * Securely proxies Google Gemini and Groq AI requests on the server side.
 * ZERO API keys are ever sent to or exposed in the browser DevTools!
 */

export function aiProxyPlugin(env = {}) {
  return {
    name: 'vite-ai-gateway-proxy',
    configureServer(server) {
      const getGeminiKey = () => env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
      const getGroqKey = () => env.GROQ_API_KEY || process.env.GROQ_API_KEY || '';

      // Middleware: Gemini Secure Proxy
      server.middlewares.use('/api/ai/gemini', async (req, res, next) => {
        if (req.method !== 'POST') {
          return next();
        }

        const apiKey = getGeminiKey();
        if (!apiKey) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Server GEMINI_API_KEY is not configured in .env' }));
          return;
        }

        const chunks = [];
        let totalSize = 0;
        const MAX_SIZE = 35 * 1024 * 1024; // 35MB to comfortably allow high-res PDF base64 payloads

        req.on('data', (chunk) => {
          totalSize += chunk.length;
          if (totalSize > MAX_SIZE) {
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });

        req.on('end', async () => {
          try {
            const rawBody = Buffer.concat(chunks).toString('utf-8');
            const { model = 'gemini-3.5-flash-lite', ...requestPayload } = JSON.parse(rawBody);

            const targetUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
              apiKey
            )}`;

            const upstreamRes = await fetch(targetUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(requestPayload),
            });

            const responseData = await upstreamRes.text();
            res.statusCode = upstreamRes.status;
            res.setHeader('Content-Type', 'application/json');
            res.end(responseData);
          } catch (err) {
            console.error('[Vite Gemini Proxy Error]:', err);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message || 'Gemini proxy internal failure' }));
            }
          }
        });
      });

      // Middleware: Groq Chat Completion Proxy
      server.middlewares.use('/api/ai/groq/chat', async (req, res, next) => {
        if (req.method !== 'POST') {
          return next();
        }

        const apiKey = getGroqKey();
        if (!apiKey) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Server GROQ_API_KEY is not configured in .env' }));
          return;
        }

        const chunks = [];
        req.on('data', (chunk) => chunks.push(chunk));

        req.on('end', async () => {
          try {
            const rawBody = Buffer.concat(chunks).toString('utf-8');
            const upstreamRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
              },
              body: rawBody,
            });

            const responseData = await upstreamRes.text();
            res.statusCode = upstreamRes.status;
            res.setHeader('Content-Type', 'application/json');
            res.end(responseData);
          } catch (err) {
            console.error('[Vite Groq Chat Proxy Error]:', err);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message || 'Groq chat proxy internal failure' }));
            }
          }
        });
      });

      // Middleware: Groq Whisper Audio Transcription Proxy
      server.middlewares.use('/api/ai/groq/transcribe', async (req, res, next) => {
        if (req.method !== 'POST') {
          return next();
        }

        const apiKey = getGroqKey();
        if (!apiKey) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Server GROQ_API_KEY is not configured in .env' }));
          return;
        }

        const chunks = [];
        req.on('data', (chunk) => chunks.push(chunk));

        req.on('end', async () => {
          try {
            const buffer = Buffer.concat(chunks);
            const upstreamRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': req.headers['content-type'] || 'multipart/form-data',
              },
              body: buffer,
            });

            const responseData = await upstreamRes.text();
            res.statusCode = upstreamRes.status;
            res.setHeader('Content-Type', 'application/json');
            res.end(responseData);
          } catch (err) {
            console.error('[Vite Groq Transcribe Proxy Error]:', err);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: err.message || 'Groq transcribe proxy internal failure' }));
            }
          }
        });
      });
    },
  };
}
