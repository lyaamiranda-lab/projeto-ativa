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

  // Remove the Auth identity first. Then explicitly clean up app-owned rows as a
  // fallback in case a production foreign key is missing its ON DELETE CASCADE.
  const { error: deleteAuthError } = await admin.auth.admin.deleteUser(userId);
  if (deleteAuthError) {
    console.error("Account deletion failed:", deleteAuthError.message);
    return new Response(JSON.stringify({ success: false, error: "Account deletion failed" }), {
      status: 500, headers: corsHeaders,
    });
  }

  const cleanupErrors: string[] = [];
  const { error: subscriptionsError } = await admin
    .from("push_subscriptions")
    .delete()
    .eq("user_id", userId);
  if (subscriptionsError) {
    console.error("Push subscription cleanup failed:", subscriptionsError.message);
    cleanupErrors.push("push_subscriptions");
  }

  const { error: appDataError } = await admin
    .from("user_app_data")
    .delete()
    .eq("user_id", userId);
  if (appDataError) {
    console.error("App data cleanup failed:", appDataError.message);
    cleanupErrors.push("user_app_data");
  }

  return new Response(JSON.stringify({
    success: true,
    cleanup_pending: cleanupErrors.length > 0,
    ...(cleanupErrors.length ? { cleanup_areas: cleanupErrors } : {}),
  }), { status: 200, headers: corsHeaders });
});
