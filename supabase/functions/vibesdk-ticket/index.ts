import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/**
 * vibesdk-ticket — mints a fresh WebSocket ticket for an existing VibeSDK agent.
 *
 * VibeSDK tickets are single-use and expire in ~15 seconds, so a dropped socket
 * can never be resumed with the original one. Without this endpoint a single
 * network hiccup left the build session with zero files. Reconnecting costs no
 * message credit: the agent already exists and keeps its generated state.
 *
 * POST { agentId } -> { ticket, wsUrl, agentId }
 */
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { agentId } = await req.json();
    if (!agentId) {
      return new Response(
        JSON.stringify({ error: 'agentId is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get('VIBESDK_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'VIBESDK_API_KEY not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const baseUrl = Deno.env.get('VIBESDK_BASE_URL') || 'https://build.cloudflare.dev';

    const tokenRes = await fetch(`${baseUrl}/api/auth/exchange-api-key`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    });
    if (!tokenRes.ok) {
      const detail = await tokenRes.text();
      throw new Error(`Token exchange failed (${tokenRes.status}): ${detail.slice(0, 200)}`);
    }
    const tokenData = await tokenRes.json();
    const jwt = tokenData.data?.accessToken || tokenData.accessToken || tokenData.token;
    if (!jwt) throw new Error('No token in exchange response');

    const ticketRes = await fetch(`${baseUrl}/api/ws-ticket`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${jwt}` },
      body: JSON.stringify({ resourceType: 'agent', resourceId: agentId }),
    });
    if (!ticketRes.ok) {
      const detail = await ticketRes.text();
      throw new Error(`WS ticket failed (${ticketRes.status}): ${detail.slice(0, 200)}`);
    }
    const ticketData = await ticketRes.json();
    const ticket = ticketData.data?.ticket || ticketData.ticket;
    if (!ticket) throw new Error('No ticket in response');

    console.log(`[vibesdk-ticket] Fresh ticket for agent ${agentId} (user ${user.id})`);

    return new Response(
      JSON.stringify({
        ticket,
        wsUrl: `wss://${new URL(baseUrl).host}/api/agent/${agentId}/ws`,
        agentId,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[vibesdk-ticket] error:', error);
    return new Response(
      JSON.stringify({
        error: 'Failed to mint WebSocket ticket',
        details: error instanceof Error ? error.message : String(error),
      }),
      { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
