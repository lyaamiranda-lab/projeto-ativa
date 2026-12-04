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

  // Delete the Auth identity first. The push_subscriptions foreign key is ON DELETE CASCADE.
  // If another table blocks deletion, Auth returns an error and the request can be safely retried.
  const { error: deleteAuthError } = await admin.auth.admin.deleteUser(userId);
  if (deleteAuthError) {
    return new Response(JSON.stringify({ success: false, error: "Account deletion failed" }), {
      status: 500, headers: corsHeaders,
    });
  }

  // Remove the app's synced profile data as well. This is idempotent if a foreign key
  // already removed the row during Auth deletion.
  const { error: dataError } = await admin.from("user_app_data").delete().eq("user_id", userId);
  if (dataError) {
    console.error("Account deleted but synced app data cleanup needs review:", dataError.message);
    return new Response(JSON.stringify({
      success: true,
      cleanup_pending: true,
      message: "Account deleted; data cleanup requires administrator review",
    }), { status: 200, headers: corsHeaders });
  }

  return new Response(JSON.stringify({ success: true }), { status: 200, headers: corsHeaders });
});
