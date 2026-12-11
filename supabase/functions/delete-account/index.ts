import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ success: false, error: "Method not allowed" }), {
      status: 405, headers: corsHeaders,
    });
  }

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    return new Response(JSON.stringify({ success: false, error: "Authentication required" }), {
      status: 401, headers: corsHeaders,
    });
  }

  const url = Deno.env.get("SUPABASE_URL") || "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!url || !anonKey || !serviceKey) {
    return new Response(JSON.stringify({ success: false, error: "Server configuration incomplete" }), {
      status: 500, headers: corsHeaders,
    });
  }

  const authClient = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) {
    return new Response(JSON.stringify({ success: false, error: "Invalid session" }), {
      status: 401, headers: corsHeaders,
    });
  }

  const admin = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const userId = authData.user.id;

  // Delete the Auth identity directly and let PostgreSQL foreign-key cascades
  // remove user_app_data, push_subscriptions, and their notification log rows.
  // This avoids sequential cleanup calls that could leave an active account
  // after some of its data had already been removed.
  const { error: deleteAuthError } = await admin.auth.admin.deleteUser(userId);
  if (deleteAuthError) {
    console.error("Auth account deletion failed:", deleteAuthError.message);
    return new Response(JSON.stringify({
      success: false,
      error: "Could not delete the account. No manual cleanup was attempted; contact support if the problem persists.",
    }), { status: 500, headers: corsHeaders });
  }

  return new Response(JSON.stringify({ success: true, cleanup_pending: false }), {
    status: 200, headers: corsHeaders,
  });
});
