import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STATE_FILE = path.resolve(__dirname, '.navai-runtime-state.json');

const DEFAULT_SETTINGS = [
  {
    key: 'MAINTENANCE_MODE',
    value: { enabled: false, notice: 'NavAI is briefly undergoing scheduled database optimization.' },
    description: 'Global platform maintenance toggle',
    updated_at: new Date().toISOString(),
  },
  {
    key: 'REGISTRATION_OPEN',
    value: { enabled: true },
    description: 'Allow new public user signups',
    updated_at: new Date().toISOString(),
  },
  {
    key: 'AI_RATE_LIMITS',
    value: { maxRequestsPerMinute: 30, cooldownSeconds: 60 },
    description: 'Global AI request rate limits',
    updated_at: new Date().toISOString(),
  },
  {
    key: 'STORAGE_QUOTAS',
    value: { maxResumes: 2, maxQuestionSets: 2, maxFileSizeMb: 10 },
    description: 'Private storage quotas per user',
    updated_at: new Date().toISOString(),
  },
];

function readState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      return {
        settings: Array.isArray(parsed.settings) && parsed.settings.length > 0 ? parsed.settings : DEFAULT_SETTINGS,
        userStatus: parsed.userStatus || {},
        roles: Array.isArray(parsed.roles) ? parsed.roles : [],
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : [],
      };
    }
  } catch {}
  return {
    settings: DEFAULT_SETTINGS,
    userStatus: {},
    roles: [],
    auditLogs: [],
    supportTickets: [],
  };
}

function writeState(state) {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.warn('[navai-local-state] Write failed:', err.message);
  }
}

export function navaiLocalStatePlugin() {
  return {
    name: 'navai-local-state-sync',
    configureServer(server) {
      server.middlewares.use('/__navai_local_state', (req, res, next) => {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');

        if (req.method === 'GET') {
          res.statusCode = 200;
          res.end(JSON.stringify(readState()));
          return;
        }

        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
            if (body.length > 500000) req.destroy();
          });
          req.on('end', () => {
            try {
              const incoming = JSON.parse(body || '{}');
              const state = readState();

              if (incoming.type === 'setting' && incoming.payload?.key) {
                const idx = state.settings.findIndex((s) => s.key === incoming.payload.key);
                if (idx >= 0) {
                  state.settings[idx] = { ...state.settings[idx], ...incoming.payload };
                } else {
                  state.settings.push(incoming.payload);
                }
              } else if (incoming.type === 'user_status' && incoming.payload?.userId) {
                state.userStatus[incoming.payload.userId] = incoming.payload.patch;
              } else if (incoming.type === 'roles' && Array.isArray(incoming.payload)) {
                state.roles = incoming.payload;
              } else if (incoming.type === 'audit' && incoming.payload) {
                state.auditLogs.unshift(incoming.payload);
                state.auditLogs = state.auditLogs.slice(0, 100);
              } else if (incoming.type === 'support_ticket' && incoming.payload) {
                state.supportTickets.unshift(incoming.payload);
                state.supportTickets = state.supportTickets.slice(0, 200);
              } else if (incoming.type === 'support_ticket_update' && incoming.payload?.id) {
                const idx = state.supportTickets.findIndex((t) => t.id === incoming.payload.id);
                if (idx >= 0) {
                  state.supportTickets[idx] = {
                    ...state.supportTickets[idx],
                    ...incoming.payload.patch,
                    updated_at: new Date().toISOString(),
                  };
                }
              }

              writeState(state);
              res.statusCode = 200;
              res.end(JSON.stringify({ success: true, state }));
            } catch (err) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        next();
      });
    },
  };
}
