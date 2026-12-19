/**
 * NavAI AI Gateway Model Hygiene Tool (ai:doctor)
 * - Verifies which provider API keys are configured (never prints secret values).
 * - Sends one tiny probe call per enabled text deployment with an 8s timeout.
 * - Prints a status / latency / redacted-error table and recommends config updates.
 *
 * Usage: npm --prefix worker run ai:doctor
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workerRoot = path.resolve(__dirname, '..');

function loadDevVars() {
  const varsPath = path.join(workerRoot, '.dev.vars');
  const vars = { ...process.env };
  if (fs.existsSync(varsPath)) {
    const content = fs.readFileSync(varsPath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      const val = line.slice(eq + 1).trim();
      if (!vars[key]) vars[key] = val;
    }
  }
  return vars;
}

function redact(msg, secrets) {
  let clean = String(msg || '');
  for (const s of secrets) {
    if (s && s.length > 4) clean = clean.split(s).join('[REDACTED]');
  }
  clean = clean.replace(/([?&]key=)[^&\s]+/gi, '$1[REDACTED]');
  clean = clean.replace(/(Bearer\s+)[A-Za-z0-9._\-]+/gi, '$1[REDACTED]');
  return clean.replace(/\s+/g, ' ').trim().slice(0, 140);
}

const MODELS_TO_PROBE = [
  { id: 'gemini-3.5-flash-lite', vendor: 'gemini', apiModelId: 'gemini-3.5-flash-lite', keyVar: 'GEMINI_API_KEY', timeoutMs: 10000 },
  { id: 'gemini-3.1-flash-lite', vendor: 'gemini', apiModelId: 'gemini-3.1-flash-lite', keyVar: 'GEMINI_API_KEY', timeoutMs: 10000 },
  { id: 'gemini-3.8-flash', vendor: 'gemini', apiModelId: 'gemini-3.8-flash', keyVar: 'GEMINI_API_KEY', timeoutMs: 8000 },
  { id: 'gemini-3.6-flash', vendor: 'gemini', apiModelId: 'gemini-3.6-flash', keyVar: 'GEMINI_API_KEY', timeoutMs: 8000 },
  { id: 'gemini-4-hydrogen', vendor: 'gemini', apiModelId: 'gemini-4-hydrogen', keyVar: 'GEMINI_API_KEY', timeoutMs: 8000 },
  { id: 'groq-gpt-oss-120b', vendor: 'groq', apiModelId: 'openai/gpt-oss-120b', baseUrl: 'https://api.groq.com/openai/v1', keyVar: 'GROQ_API_KEY', timeoutMs: 8000 },
  { id: 'groq-qwen-3.8', vendor: 'groq', apiModelId: 'qwen/qwen3.8-27b', baseUrl: 'https://api.groq.com/openai/v1', keyVar: 'GROQ_API_KEY', timeoutMs: 8000 },
  { id: 'openrouter-qwen-free', vendor: 'openrouter', apiModelId: 'qwen/qwen3.8-27b:free', baseUrl: 'https://openrouter.ai/api/v1', keyVar: 'OPENROUTER_API_KEY', timeoutMs: 8000 },
];

async function probeModel(entry, vars, secrets) {
  const apiKey = vars[entry.keyVar];
  if (!apiKey) {
    return { id: entry.id, vendor: entry.vendor, status: 'SKIP_NO_KEY', latencyMs: 0, error: `${entry.keyVar} missing` };
  }

  const start = performance.now();
  try {
    let res;
    if (entry.vendor === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${entry.apiModelId}:generateContent?key=${encodeURIComponent(apiKey)}`;
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Return {"ok":true}' }] }],
          generationConfig: { temperature: 0, maxOutputTokens: 32, responseMimeType: 'application/json' },
        }),
        signal: AbortSignal.timeout(entry.timeoutMs),
      });
    } else {
      const url = `${entry.baseUrl}/chat/completions`;
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: entry.apiModelId,
          messages: [{ role: 'user', content: 'Return JSON: {"ok":true}' }],
          temperature: 0,
          max_tokens: 32,
          response_format: { type: 'json_object' },
        }),
        signal: AbortSignal.timeout(entry.timeoutMs),
      });
    }

    const elapsedMs = Math.max(1, Math.round(performance.now() - start));
    const text = await res.text();
    if (res.ok) {
      return { id: entry.id, vendor: entry.vendor, status: `OK (${res.status})`, latencyMs: elapsedMs, error: '' };
    }
    let msg = text;
    try {
      const parsed = JSON.parse(text);
      msg = parsed?.error?.message || text;
    } catch {
      // raw text
    }
    return {
      id: entry.id,
      vendor: entry.vendor,
      status: `HTTP_${res.status}`,
      latencyMs: elapsedMs,
      error: redact(msg, secrets),
    };
  } catch (err) {
    const elapsedMs = Math.max(1, Math.round(performance.now() - start));
    const msg = err instanceof Error ? err.message : String(err);
    const isTimeout = /timeout|abort/i.test(msg);
    return {
      id: entry.id,
      vendor: entry.vendor,
      status: isTimeout ? 'TIMEOUT' : 'ERROR',
      latencyMs: elapsedMs,
      error: redact(msg, secrets),
    };
  }
}

async function main() {
  const vars = loadDevVars();
  const keyVars = ['GEMINI_API_KEY', 'GROQ_API_KEY', 'OPENROUTER_API_KEY', 'CEREBRAS_API_KEY', 'NVIDIA_API_KEY', 'SAMBANOVA_API_KEY'];
  const secrets = keyVars.map((k) => vars[k]).filter(Boolean);

  console.log('=== NavAI AI Gateway Doctor ===');
  console.log('Configured keys:');
  for (const k of keyVars) {
    console.log(`  ${k}: ${vars[k] ? 'SET' : 'MISSING'}`);
  }
  console.log('');

  const results = [];
  for (const entry of MODELS_TO_PROBE) {
    const r = await probeModel(entry, vars, secrets);
    results.push(r);
  }
  console.table(results);

  const okLatencies = results.filter((r) => r.status.startsWith('OK')).map((r) => r.latencyMs).sort((a, b) => a - b);
  if (okLatencies.length > 0) {
    const mid = Math.floor(okLatencies.length / 2);
    const p50 = okLatencies.length % 2 === 1 ? okLatencies[mid] : Math.round((okLatencies[mid - 1] + okLatencies[mid]) / 2);
    console.log(`Healthy models: ${okLatencies.length}/${results.length} | probe p50: ${p50}ms | recommended latencyTargetMs default: ${Math.max(2500, Math.min(15000, Math.round(p50 * 2.5)))}ms`);
  } else {
    console.log('No healthy models responded.');
  }

  console.log('Recommendations:');
  for (const r of results) {
    if (r.status === 'SKIP_NO_KEY') {
      console.log(`  - ${r.id}: Add ${r.error.replace(' missing', '')} to enable this fallback pool.`);
    } else if (/HTTP_(400|403|404)/.test(r.status)) {
      console.log(`  - ${r.id}: DISABLE (returned ${r.status}: ${r.error})`);
    } else if (r.status === 'TIMEOUT') {
      console.log(`  - ${r.id}: DEMOTE OR DISABLE (timed out at ${r.latencyMs}ms)`);
    } else if (r.status === 'HTTP_429') {
      console.log(`  - ${r.id}: CHECK QUOTA (429 rate-limited: ${r.error})`);
    }
  }
}

main().catch((err) => {
  console.error('ai:doctor failed:', err?.message || err);
  process.exit(1);
});
