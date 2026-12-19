// Retired in Phase 5: NavAI AI Gateway now lives in worker/src/ai-gateway/.
// All frontend AI traffic routes through the Cloudflare Worker (/api/ai/*).
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

serve(() => {
  return new Response(
    JSON.stringify({
      error: 'GONE',
      message: 'Supabase Edge Function ai-gateway has been retired. Use Worker /api/ai/* endpoints.',
    }),
    { status: 410, headers: { 'Content-Type': 'application/json' } }
  );
});
