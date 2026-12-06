// supabase/functions/credits-manager/index.ts
// Supabase Edge Function: Server-side Credit & Subscription API for NavAI Platform

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.117.2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || supabaseAnonKey;

  const authHeader = req.headers.get('Authorization') || '';
  if (!authHeader) {
    return new Response(
      JSON.stringify({ success: false, error: 'Missing Authorization header' }),
      { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // Create user-scoped client with the caller's JWT
  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: { user }, error: userError } = await userClient.auth.getUser();
  if (userError || !user) {
    return new Response(
      JSON.stringify({ success: false, error: 'Unauthorized: Invalid authentication session' }),
      { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const url = new URL(req.url);
  const action = url.searchParams.get('action') || '';

  try {
    // ---------------------------------------------------------
    // 1. GET /credits (or ?action=get)
    // ---------------------------------------------------------
    if (req.method === 'GET' && (!action || action === 'get')) {
      const { data, error } = await userClient.rpc('get_user_credits', {
        p_user_id: user.id,
      });

      if (error) {
        throw new Error(error.message);
      }

      return new Response(
        JSON.stringify({ success: true, data }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ---------------------------------------------------------
    // 2. POST /credits/consume (or ?action=consume)
    // ---------------------------------------------------------
    if (req.method === 'POST' && action === 'consume') {
      const body = await req.json();
      const { feature, metadata = {} } = body;

      if (!feature) {
        return new Response(
          JSON.stringify({ success: false, error: 'Missing "feature" in request body' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { data, error } = await userClient.rpc('consume_user_credits', {
        p_feature: feature,
        p_metadata: metadata,
        p_user_id: user.id,
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data?.success) {
        // Return 402 Payment Required / Insufficient credits
        return new Response(
          JSON.stringify({ success: false, ...data }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, data }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ---------------------------------------------------------
    // 3. POST /credits/purchase (or ?action=purchase)
    // ---------------------------------------------------------
    if (req.method === 'POST' && action === 'purchase') {
      const body = await req.json();
      const { planType, paymentMetadata = {} } = body;

      if (!planType) {
        return new Response(
          JSON.stringify({ success: false, error: 'Missing "planType" in request body' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Authoritative server-side plan & price catalog (never trust client-supplied prices or credits)
      const SERVER_PLAN_CATALOG: Record<string, { code: string; priceInr: number; durationDays: number; credits: number }> = {
        STARTER: { code: 'STARTER_39', priceInr: 39, durationDays: 12, credits: 500 },
        STARTER_39: { code: 'STARTER_39', priceInr: 39, durationDays: 12, credits: 500 },
        PRO: { code: 'PRO_69', priceInr: 69, durationDays: 30, credits: 500 },
        PRO_69: { code: 'PRO_69', priceInr: 69, durationDays: 30, credits: 500 },
        PREMIUM: { code: 'PREMIUM_99', priceInr: 99, durationDays: 90, credits: 500 },
        PREMIUM_99: { code: 'PREMIUM_99', priceInr: 99, durationDays: 90, credits: 500 },
      };

      const normalizedPlan = String(planType).toUpperCase().trim();
      const resolvedPlan = SERVER_PLAN_CATALOG[normalizedPlan];
      if (!resolvedPlan) {
        return new Response(
          JSON.stringify({ success: false, code: 'INVALID_PLAN', error: `Unsupported or invalid plan "${planType}"` }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const authoritativeMetadata = {
        ...(typeof paymentMetadata === 'object' && paymentMetadata !== null ? paymentMetadata : {}),
        serverPriceInr: resolvedPlan.priceInr,
        serverCredits: resolvedPlan.credits,
        durationDays: resolvedPlan.durationDays,
      };

      const { data, error } = await userClient.rpc('purchase_user_plan', {
        p_plan_type: resolvedPlan.code,
        p_payment_metadata: authoritativeMetadata,
        p_user_id: user.id,
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.success === false) {
        return new Response(
          JSON.stringify({ success: false, ...data }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, data }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ---------------------------------------------------------
    // 4. GET /credits/transactions (or ?action=transactions)
    // ---------------------------------------------------------
    if (req.method === 'GET' && action === 'transactions') {
      const limit = parseInt(url.searchParams.get('limit') || '25', 10);
      const { data, error } = await userClient.rpc('get_user_credit_ledger', {
        p_limit: limit,
        p_user_id: user.id,
      });

      if (error) {
        throw new Error(error.message);
      }

      return new Response(
        JSON.stringify({ success: true, data }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: false, error: `Unsupported action "${action}" or method "${req.method}"` }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Server error';
    console.error('[Credits Manager Edge Function] Error:', errorMsg);

    return new Response(
      JSON.stringify({ success: false, error: errorMsg }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
