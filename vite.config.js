import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { spawn } from 'child_process'
import { aiProxyPlugin } from './vite-ai-proxy.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      aiProxyPlugin(env),
      {
        name: 'edge-neural-tts-server',
        configureServer(server) {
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
            let voice = 'en-IN-PrabhatNeural';
            let rate = '+0%';
            let pitch = '+0Hz';

            if (req.method === 'POST') {
              try {
                const parsed = JSON.parse(body || '{}');
                text = parsed.text || '';
                voice = parsed.voice || voice;
                rate = parsed.rate || rate;
                pitch = parsed.pitch || pitch;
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
            }

            if (!text || !text.trim()) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Text parameter required' }));
              return;
            }

            res.setHeader('Content-Type', 'audio/mpeg');
            res.setHeader('Cache-Control', 'public, max-age=3600');

            const child = spawn('python', [
              '-m',
              'edge_tts',
              '-f',
              '-',
              `--voice=${voice}`,
              `--rate=${rate}`,
              `--pitch=${pitch}`,
              '--write-media=-'
            ]);

            child.stdout.pipe(res);

            child.on('error', (err) => {
              console.warn('[Vite TTS Server Error]:', err.message);
              if (!res.headersSent) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'TTS process spawn failed' }));
              }
            });

            child.stdin.write(text.trim());
            child.stdin.end();
          });
        });
      }
    }
  ],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false
      }
    }
  }
  }
})

