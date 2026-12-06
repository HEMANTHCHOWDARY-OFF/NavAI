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
              let voice = 'en-US-BrianMultilingualNeural';
              let rate = '+2%';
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

              // Provider routing for NavAI AI Interviewers:
              // Arjun: en-IN-PrabhatNeural (Authentic Indian English Tech Interviewer)
              // Olivia: en-GB-SoniaNeural (Polished British English Tech Interviewer)
              // Brian & Emma: en-US neural models
              let targetVoice = voice;
              let targetPitch = pitch;
              let targetRate = rate;
              if (
                voice === 'en-IN-PrabhatNeural' ||
                voice === 'arjun' ||
                voice === 'india'
              ) {
                targetVoice = 'en-IN-PrabhatNeural';
                targetPitch = pitch || '+4Hz';
                targetRate = rate || '+4%';
              } else if (
                voice === 'en-GB-SoniaNeural' ||
                voice === 'olivia' ||
                voice === 'uk'
              ) {
                targetVoice = 'en-GB-SoniaNeural';
                targetPitch = pitch || '+0Hz';
                targetRate = rate || '+2%';
              } else if (
                voice === 'en-US-BrianMultilingualNeural' ||
                voice === 'brian' ||
                voice === 'male' ||
                voice === 'us_male'
              ) {
                targetVoice = 'en-US-BrianMultilingualNeural';
                targetPitch = pitch || '+0Hz';
                targetRate = rate || '+2%';
              } else if (
                voice === 'en-US-EmmaMultilingualNeural' ||
                voice === 'emma' ||
                voice === 'female' ||
                voice === 'us_female'
              ) {
                targetVoice = 'en-US-EmmaMultilingualNeural';
                targetPitch = pitch || '+0Hz';
                targetRate = rate || '+2%';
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
