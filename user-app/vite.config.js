import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { spawn } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'
import { aiProxyPlugin } from './vite-ai-proxy.js'
import { navaiLocalStatePlugin } from '../shared/viteLocalStatePlugin.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig(({ mode }) => {
  const env = {
    ...loadEnv(mode, path.resolve(__dirname, '..'), ''),
    ...loadEnv(mode, process.cwd(), ''),
    ...loadEnv(mode, __dirname, ''),
  }

  return {
    resolve: {
      alias: {
        '@shared': path.resolve(__dirname, '../shared'),
        'shared': path.resolve(__dirname, '../shared')
      }
    },
    plugins: [
      react(),
      navaiLocalStatePlugin(),
      aiProxyPlugin(env),
      {
        name: 'edge-neural-tts-server',
        configureServer(server) {
          const ttsCache = new Map();
          const TTS_CACHE_MAX = 100;
          const scriptPath = path.resolve(__dirname, 'scripts/edge_tts_stream.py');

          // Persistent warm Python TTS daemon (avoids ~500-900ms cold start per sentence)
          let ttsDaemon = null;
          let daemonBuf = '';
          let daemonReqSeq = 0;
          const pendingDaemonReqs = new Map();

          const startTtsDaemon = () => {
            if (ttsDaemon && !ttsDaemon.killed) return ttsDaemon;
            try {
              const proc = spawn('python', [scriptPath, '--daemon']);
              ttsDaemon = proc;
              daemonBuf = '';

              proc.stdout.on('data', (chunk) => {
                daemonBuf += chunk.toString('utf8');
                const lines = daemonBuf.split('\n');
                daemonBuf = lines.pop() || '';
                for (const rawLine of lines) {
                  const line = rawLine.trim();
                  if (!line) continue;
                  try {
                    const evt = JSON.parse(line);
                    if (evt.type === 'ready') continue;
                    const handler = pendingDaemonReqs.get(evt.id);
                    if (handler) handler(evt);
                  } catch {}
                }
              });

              proc.on('close', () => {
                ttsDaemon = null;
                for (const [id, handler] of pendingDaemonReqs.entries()) {
                  pendingDaemonReqs.delete(id);
                  try {
                    handler({ id, type: 'error', message: 'TTS daemon exited' });
                  } catch {}
                }
              });

              proc.on('error', () => {
                ttsDaemon = null;
              });

              return proc;
            } catch {
              ttsDaemon = null;
              return null;
            }
          };

          // Warm up daemon on server boot so the very first sentence is fast
          startTtsDaemon();
          server.httpServer?.on('close', () => {
            try {
              ttsDaemon?.kill();
            } catch {}
          });

          server.middlewares.use('/api/tts', (req, res, next) => {
            if (req.method !== 'POST' && req.method !== 'GET') {
              return next();
            }

            let body = '';
            req.on('data', (chunk) => {
              body += chunk;
              if (body.length > 100000) {
                req.destroy();
              }
            });

            req.on('end', () => {
              let text = '';
              let voice = 'en-GB-RyanNeural';
              let rate = '+4%';
              let pitch = '+0Hz';
              let wantStream =
                String(req.headers.accept || '').includes('application/x-ndjson');

              if (req.method === 'POST') {
                try {
                  const parsed = JSON.parse(body || '{}');
                  text = parsed.text || '';
                  voice = parsed.voice || voice;
                  rate = parsed.rate || rate;
                  pitch = parsed.pitch || pitch;
                  if (parsed.stream === true) wantStream = true;
                } catch (e) {
                  res.statusCode = 400;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: 'Invalid JSON request' }));
                  return;
                }
              } else {
                const url = new URL(req.url, 'http://localhost:3000');
                text = url.searchParams.get('text') || '';
                voice = url.searchParams.get('voice') || voice;
                rate = url.searchParams.get('rate') || rate;
                pitch = url.searchParams.get('pitch') || pitch;
                if (url.searchParams.get('stream') === 'true') wantStream = true;
              }

              if (!text || !text.trim()) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Text parameter required' }));
                return;
              }

              // Provider routing for NavAI AI Interviewers:
              // Ryan: en-GB-RyanNeural (UK Male)
              // Ava:  en-US-AvaNeural (US Female)
              let targetVoice = voice;
              let targetPitch = pitch;
              let targetRate = rate;
              if (
                voice === 'en-GB-RyanNeural' ||
                voice === 'ryan' ||
                voice === 'male' ||
                voice === 'brian' ||
                voice === 'arjun' ||
                voice === 'india' ||
                voice === 'uk'
              ) {
                targetVoice = 'en-GB-RyanNeural';
                targetPitch = pitch || '+0Hz';
                targetRate = rate || '+4%';
              } else if (
                voice === 'en-US-AvaNeural' ||
                voice === 'ava' ||
                voice === 'female' ||
                voice === 'emma' ||
                voice === 'olivia' ||
                voice === 'us_female'
              ) {
                targetVoice = 'en-US-AvaNeural';
                targetPitch = pitch || '+0Hz';
                targetRate = rate || '+4%';
              } else if (voice === 'en-IN-PrabhatNeural') {
                targetVoice = 'en-IN-PrabhatNeural';
                targetPitch = pitch || '+4Hz';
                targetRate = rate || '+4%';
              } else if (voice === 'en-GB-SoniaNeural') {
                targetVoice = 'en-GB-SoniaNeural';
                targetPitch = pitch || '+0Hz';
                targetRate = rate || '+2%';
              }

              const trimmedText = text.trim();
              const cacheKey = `${targetVoice}|${targetRate}|${targetPitch}|${trimmedText}`;

              // Streaming NDJSON mode with audio chunks + real WordBoundary timestamps
              if (wantStream) {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
                res.setHeader('Cache-Control', 'no-cache');
                res.setHeader('Connection', 'keep-alive');

                const cached = ttsCache.get(cacheKey);
                if (cached && cached.audioBuf) {
                  res.setHeader('X-TTS-Cache', 'HIT');
                  for (const wt of cached.wordTimings || []) {
                    res.write(JSON.stringify({ type: 'word', ...wt }) + '\n');
                  }
                  res.write(JSON.stringify({ type: 'audio', data: cached.audioBuf.toString('base64') }) + '\n');
                  res.write(JSON.stringify({
                    type: 'done',
                    bytes: cached.audioBuf.length,
                    durationMs: cached.durationMs || 0,
                    cacheHit: true,
                  }) + '\n');
                  res.end();
                  return;
                }

                // Use warm persistent daemon for instant zero-cold-start streaming TTS
                const daemon = startTtsDaemon();
                if (daemon && daemon.stdin && !daemon.stdin.destroyed) {
                  const reqId = `tts_${++daemonReqSeq}`;
                  const audioChunks = [];
                  const wordTimings = [];
                  let durationMs = 0;

                  const cleanup = () => {
                    pendingDaemonReqs.delete(reqId);
                  };

                  req.on('close', cleanup);

                  pendingDaemonReqs.set(reqId, (evt) => {
                    if (res.writableEnded) {
                      cleanup();
                      return;
                    }
                    if (evt.type === 'audio' && evt.data) {
                      audioChunks.push(Buffer.from(evt.data, 'base64'));
                      res.write(JSON.stringify({ type: 'audio', data: evt.data }) + '\n');
                    } else if (evt.type === 'word') {
                      const wt = {
                        text: evt.text,
                        offsetMs: evt.offsetMs,
                        durationMs: evt.durationMs,
                      };
                      wordTimings.push(wt);
                      res.write(JSON.stringify({ type: 'word', ...wt }) + '\n');
                    } else if (evt.type === 'done') {
                      durationMs = evt.durationMs || 0;
                      if (audioChunks.length > 0) {
                        const audioBuf = Buffer.concat(audioChunks);
                        if (ttsCache.size >= TTS_CACHE_MAX) {
                          const oldestKey = ttsCache.keys().next().value;
                          ttsCache.delete(oldestKey);
                        }
                        ttsCache.set(cacheKey, { audioBuf, wordTimings, durationMs });
                      }
                      res.write(JSON.stringify({ type: 'done', bytes: evt.bytes || 0, durationMs }) + '\n');
                      res.end();
                      cleanup();
                    } else if (evt.type === 'error') {
                      res.write(JSON.stringify({ type: 'error', message: evt.message || 'TTS error' }) + '\n');
                      res.end();
                      cleanup();
                    }
                  });

                  try {
                    daemon.stdin.write(
                      JSON.stringify({
                        id: reqId,
                        text: trimmedText,
                        voice: targetVoice,
                        rate: targetRate,
                        pitch: targetPitch,
                      }) + '\n'
                    );
                    return;
                  } catch {
                    cleanup();
                  }
                }

                // Fallback one-shot spawn if daemon unavailable
                const child = spawn('python', [scriptPath, targetVoice, targetRate, targetPitch]);
                const audioChunks = [];
                const wordTimings = [];
                let lineBuf = '';
                let durationMs = 0;

                req.on('close', () => {
                  try { child.kill(); } catch {}
                });

                child.stdout.on('data', (chunk) => {
                  const textChunk = chunk.toString('utf8');
                  res.write(textChunk);
                  lineBuf += textChunk;
                  const lines = lineBuf.split('\n');
                  lineBuf = lines.pop() || '';
                  for (const line of lines) {
                    if (!line.trim()) continue;
                    try {
                      const evt = JSON.parse(line);
                      if (evt.type === 'audio' && evt.data) {
                        audioChunks.push(Buffer.from(evt.data, 'base64'));
                      } else if (evt.type === 'word') {
                        wordTimings.push({
                          text: evt.text,
                          offsetMs: evt.offsetMs,
                          durationMs: evt.durationMs,
                        });
                      } else if (evt.type === 'done') {
                        durationMs = evt.durationMs || 0;
                      }
                    } catch {}
                  }
                });

                child.on('error', (err) => {
                  console.error('[Vite TTS Stream Error]:', err.message);
                  if (!res.writableEnded) {
                    res.write(JSON.stringify({ type: 'error', message: err.message }) + '\n');
                    res.end();
                  }
                });

                child.on('close', () => {
                  if (audioChunks.length > 0) {
                    const audioBuf = Buffer.concat(audioChunks);
                    if (ttsCache.size >= TTS_CACHE_MAX) {
                      const oldestKey = ttsCache.keys().next().value;
                      ttsCache.delete(oldestKey);
                    }
                    ttsCache.set(cacheKey, { audioBuf, wordTimings, durationMs });
                  }
                  if (!res.writableEnded) res.end();
                });

                child.stdin.write(trimmedText);
                child.stdin.end();
                return;
              }

              // Legacy non-streaming audio/mpeg mode (used by voice preview buttons)
              res.setHeader('Content-Type', 'audio/mpeg');
              res.setHeader('Cache-Control', 'public, max-age=3600');

              const cached = ttsCache.get(cacheKey);
              if (cached && cached.audioBuf) {
                const cachedBuf = cached.audioBuf;
                res.statusCode = 200;
                res.setHeader('Content-Type', 'audio/mpeg');
                res.setHeader('Content-Length', String(cachedBuf.length));
                res.setHeader('Cache-Control', 'public, max-age=3600');
                res.setHeader('X-TTS-Cache', 'HIT');
                res.end(cachedBuf);
                return;
              }

              // Use warm persistent daemon for fast non-streaming TTS too
              const daemon = startTtsDaemon();
              if (daemon && daemon.stdin && !daemon.stdin.destroyed) {
                const reqId = `tts_${++daemonReqSeq}`;
                const audioChunks = [];
                const wordTimings = [];
                let durationMs = 0;

                const cleanup = () => {
                  pendingDaemonReqs.delete(reqId);
                };

                req.on('close', cleanup);

                pendingDaemonReqs.set(reqId, (evt) => {
                  if (res.writableEnded || res.headersSent) {
                    cleanup();
                    return;
                  }
                  if (evt.type === 'audio' && evt.data) {
                    audioChunks.push(Buffer.from(evt.data, 'base64'));
                  } else if (evt.type === 'word') {
                    wordTimings.push({
                      text: evt.text,
                      offsetMs: evt.offsetMs,
                      durationMs: evt.durationMs,
                    });
                  } else if (evt.type === 'done') {
                    durationMs = evt.durationMs || 0;
                    cleanup();
                    if (audioChunks.length > 0) {
                      const audioBuf = Buffer.concat(audioChunks);
                      if (ttsCache.size >= TTS_CACHE_MAX) {
                        const oldestKey = ttsCache.keys().next().value;
                        ttsCache.delete(oldestKey);
                      }
                      ttsCache.set(cacheKey, { audioBuf, wordTimings, durationMs });
                      res.statusCode = 200;
                      res.setHeader('Content-Type', 'audio/mpeg');
                      res.setHeader('Content-Length', String(audioBuf.length));
                      res.setHeader('Cache-Control', 'public, max-age=3600');
                      res.setHeader('X-TTS-Cache', 'MISS');
                      res.end(audioBuf);
                    } else {
                      res.statusCode = 502;
                      res.setHeader('Content-Type', 'application/json');
                      res.end(JSON.stringify({ error: 'TTS_SYNTHESIS_FAILED', message: 'Empty audio output' }));
                    }
                  } else if (evt.type === 'error') {
                    cleanup();
                    res.statusCode = 502;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ error: 'TTS_SYNTHESIS_FAILED', message: evt.message || 'TTS error' }));
                  }
                });

                try {
                  daemon.stdin.write(
                    JSON.stringify({
                      id: reqId,
                      text: trimmedText,
                      voice: targetVoice,
                      rate: targetRate,
                      pitch: targetPitch,
                    }) + '\n'
                  );
                  return;
                } catch {
                  cleanup();
                }
              }

              const child = spawn('python', [
                '-m',
                'edge_tts',
                '-f',
                '-',
                `--voice=${targetVoice}`,
                `--rate=${targetRate}`,
                `--pitch=${targetPitch}`,
                '--write-media=-'
              ]);

              const audioChunks = [];
              const stderrChunks = [];

              child.stdout.on('data', (chunk) => audioChunks.push(chunk));
              child.stderr.on('data', (chunk) => stderrChunks.push(chunk));

              child.on('error', (err) => {
                console.error('[Vite TTS Server Error]:', err.message);
                if (!res.headersSent) {
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: 'TTS process spawn failed' }));
                }
              });

              child.on('close', (code) => {
                if (res.headersSent) return;
                const audioBuf = Buffer.concat(audioChunks);
                if (code !== 0 || audioBuf.length === 0) {
                  const stderrText = Buffer.concat(stderrChunks).toString('utf8').trim().slice(0, 300);
                  console.error('[Vite TTS Server Failure]:', { code, bytes: audioBuf.length, stderr: stderrText });
                  res.statusCode = 502;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({
                    error: 'TTS_SYNTHESIS_FAILED',
                    message: stderrText || 'edge_tts produced empty audio output',
                  }));
                  return;
                }
                if (ttsCache.size >= TTS_CACHE_MAX) {
                  const oldestKey = ttsCache.keys().next().value;
                  ttsCache.delete(oldestKey);
                }
                ttsCache.set(cacheKey, { audioBuf, wordTimings: [], durationMs: 0 });
                res.statusCode = 200;
                res.setHeader('Content-Type', 'audio/mpeg');
                res.setHeader('Content-Length', String(audioBuf.length));
                res.setHeader('Cache-Control', 'public, max-age=3600');
                res.setHeader('X-TTS-Cache', 'MISS');
                res.end(audioBuf);
              });

              child.stdin.write(trimmedText);
              child.stdin.end();
            });
          });
        }
      }
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            supabase: ['@supabase/supabase-js'],
            motion: ['framer-motion', 'gsap', 'lenis'],
            three: ['three', '@react-three/fiber'],
            documents: ['@react-pdf/renderer', 'html2pdf.js', 'docx', 'file-saver'],
          },
        },
      },
    },
    server: {
      port: 3000,
      host: true,
      allowedHosts: [
        'localhost',
        '127.0.0.1',
        'quartered-vanquish-uncivil.ngrok-free.dev',
      ],
      fs: {
        allow: ['..']
      },
      proxy: {
        '/api/auth': {
          target: 'http://127.0.0.1:8787',
          changeOrigin: true,
          secure: false,
        },
      },
    }
  }
})
