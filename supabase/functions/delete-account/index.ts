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

  // Clean app-owned records before deleting the Auth identity. If cleanup fails,
  // keep the account active so the user can retry and the data is not orphaned.
  const { error: appDataError } = await admin
    .from("user_app_data")
    .delete()
    .eq("user_id", userId);
  if (appDataError) {
    console.error("App data cleanup failed:", appDataError.message);
    return new Response(JSON.stringify({
      success: false,
      error: "Could not remove synchronized app data. The account was not deleted.",
    }), { status: 500, headers: corsHeaders });
  }

  const { error: subscriptionsError } = await admin
    .from("push_subscriptions")
    .delete()
    .eq("user_id", userId);
  if (subscriptionsError) {
    console.error("Push subscription cleanup failed:", subscriptionsError.message);
    return new Response(JSON.stringify({
      success: false,
      error: "Could not remove push subscriptions. The account was not deleted.",
    }), { status: 500, headers: corsHeaders });
  }

  // push_notification_log is removed through its subscription foreign key.
  const { error: deleteAuthError } = await admin.auth.admin.deleteUser(userId);
  if (deleteAuthError) {
    console.error("Auth account deletion failed after app-data cleanup:", deleteAuthError.message);
    return new Response(JSON.stringify({
      success: false,
      error: "App data was cleaned, but the account could not be deleted. Contact support.",
    }), { status: 500, headers: corsHeaders });
  }

  return new Response(JSON.stringify({ success: true, cleanup_pending: false }), {
    status: 200, headers: corsHeaders,
  });
});
