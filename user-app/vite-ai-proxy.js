/**
 * Vite AI Gateway Proxy Plugin
 * Securely proxies Google Gemini and Groq AI requests on the server side.
 * ZERO API keys are ever sent to or exposed in the browser DevTools!
 */

import { validateJobDescription, INVALID_JOB_DESCRIPTION_MESSAGE } from './src/utils/jobDescriptionValidator.js';

export function aiProxyPlugin(env = {}) {
  return {
    name: 'vite-ai-gateway-proxy',
    configureServer(server) {
      const getGeminiKey = () => env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
      const getGroqKey = () => env.GROQ_API_KEY || process.env.GROQ_API_KEY || '';

      // Middleware: Dedicated Backend Resume Screening Endpoint
      server.middlewares.use('/api/resumeScreenings', async (req, res, next) => {
        if (req.method !== 'POST') {
          return next();
        }

        const chunks = [];
        req.on('data', (chunk) => chunks.push(chunk));

        req.on('end', async () => {
          try {
            const rawBody = Buffer.concat(chunks).toString('utf-8');
            let jobDescription = '';

            // Extract jobDescription from JSON or multipart form data
            try {
              const parsed = JSON.parse(rawBody);
              jobDescription = parsed.jobDescription || '';
            } catch {
              const jdFieldMatch = rawBody.match(/name="jobDescription"[\r\n]+([\s\S]*?)[\r\n]+--/i);
              if (jdFieldMatch) {
                jobDescription = jdFieldMatch[1].trim();
              }
            }

            // Enforce authoritative backend validation
            const validation = validateJobDescription(jobDescription);
            if (!validation.isValid) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({
                error: validation.error || INVALID_JOB_DESCRIPTION_MESSAGE,
                code: 'INVALID_JOB_DESCRIPTION',
              }));
              return;
            }

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
              status: 'success',
              valid: true,
              message: 'Job description validated successfully.',
            }));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err.message || 'Server error' }));
          }
        });
      });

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
            const { model = 'gemini-3.5-flash-lite', stream = false, ...requestPayload } = JSON.parse(rawBody);

            // Hard Firewall: Block any Gemini TTS models to prevent quota drain
            if (typeof model === 'string' && (model.includes('-tts') || model.endsWith('tts'))) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Gemini TTS model requests are blocked to protect API quotas. Use /api/tts instead.' }));
              return;
            }

            // Authoritative Server-side Screening Safeguard:
            // If the incoming prompt contains a Job Description section, enforce strict backend validation
            const allText = (requestPayload.contents || [])
              .flatMap((c) => c.parts || [])
              .map((p) => p.text || '')
              .join('\n');

            if (allText.includes('=== JOB DESCRIPTION ===')) {
              const jdMatch = allText.match(/=== JOB DESCRIPTION ===\s*([\s\S]*?)(?:===|$)/);
              if (jdMatch && jdMatch[1]) {
                const jdText = jdMatch[1].trim();
                const validation = validateJobDescription(jdText);
                if (!validation.isValid) {
                  res.statusCode = 400;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({
                    error: validation.error || INVALID_JOB_DESCRIPTION_MESSAGE,
                    code: 'INVALID_JOB_DESCRIPTION',
                  }));
                  return;
                }
              }
            }

            const abortController = new AbortController();
            res.on('close', () => {
              if (!res.writableEnded) {
                abortController.abort();
              }
            });

            if (stream) {
              const targetUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(
                apiKey
              )}`;

              const upstreamRes = await fetch(targetUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestPayload),
                signal: abortController.signal,
              });

              if (!upstreamRes.ok) {
                const errText = await upstreamRes.text();
                res.statusCode = upstreamRes.status;
                res.setHeader('Content-Type', 'application/json');
                res.end(errText);
                return;
              }

              res.writeHead(200, {
                'Content-Type': 'text/event-stream; charset=utf-8',
                'Cache-Control': 'no-cache, no-transform',
                'Connection': 'keep-alive',
                'X-Accel-Buffering': 'no',
              });

              if (upstreamRes.body) {
                const reader = upstreamRes.body.getReader();
                try {
                  while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    res.write(value);
                  }
                } catch (readErr) {
                  if (readErr.name !== 'AbortError') {
                    console.warn('[Vite Gemini Proxy] Stream read error:', readErr.message);
                  }
                } finally {
                  res.end();
                }
              } else {
                res.end();
              }
              return;
            }

            const targetUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
              apiKey
            )}`;

            const upstreamRes = await fetch(targetUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(requestPayload),
              signal: abortController.signal,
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
              res.end(JSON.stringify({ error: { message: err.message || 'Gemini proxy internal failure' } }));
            }
          }
        });
      });

      // Middleware: Groq Chat Completion Proxy (Supports real-time SSE streaming)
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
            let isStreaming = false;
            try {
              const parsed = JSON.parse(rawBody);
              isStreaming = parsed.stream === true;
            } catch {}

            const abortController = new AbortController();
            res.on('close', () => {
              if (!res.writableEnded) {
                abortController.abort();
              }
            });

            const upstreamRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
              },
              body: rawBody,
              signal: abortController.signal,
            });

            if (isStreaming && upstreamRes.ok) {
              res.writeHead(200, {
                'Content-Type': 'text/event-stream; charset=utf-8',
                'Cache-Control': 'no-cache, no-transform',
                'Connection': 'keep-alive',
                'X-Accel-Buffering': 'no',
              });

              if (upstreamRes.body) {
                const reader = upstreamRes.body.getReader();
                try {
                  while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    res.write(value);
                  }
                } catch (readErr) {
                  if (readErr.name !== 'AbortError') {
                    console.warn('[Vite Groq Proxy] Stream read error:', readErr.message);
                  }
                } finally {
                  res.end();
                }
              } else {
                res.end();
              }
              return;
            }

            const responseData = await upstreamRes.text();
            res.statusCode = upstreamRes.status;
            res.setHeader('Content-Type', 'application/json');
            res.end(responseData);
          } catch (err) {
            console.error('[Vite Groq Chat Proxy Error]:', err);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: { message: err.message || 'Groq chat proxy internal failure' } }));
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
