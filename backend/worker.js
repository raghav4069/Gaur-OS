const HEADERS = {
  "content-type": "application/json",
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type,authorization",
  "access-control-allow-methods": "GET,POST,DELETE,OPTIONS"
};
const QUOTA_260_GIB = 260 * 1024 * 1024 * 1024;
const reply = (data, status=200) => new Response(JSON.stringify(data), { status, headers: HEADERS });
const encoder = new TextEncoder();
const toHex = bytes => Array.from(new Uint8Array(bytes)).map(value => value.toString(16).padStart(2, "0")).join("");

async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: encoder.encode(salt), iterations: 120000, hash: "SHA-256" }, key, 256);
  return toHex(bits);
}
async function tokenHash(token) {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(token)));
}
async function createSession(db, userId) {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const now = new Date();
  await db.prepare("INSERT INTO sessions(id,user_id,token_hash,expires_at,created_at) VALUES(?,?,?,?,?)")
    .bind(crypto.randomUUID(), userId, await tokenHash(token), new Date(now.getTime() + 7 * 86400000).toISOString(), now.toISOString()).run();
  return token;
}
async function currentUser(request, db) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  return await db.prepare("SELECT users.id,users.email FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.expires_at>?")
    .bind(await tokenHash(token), new Date().toISOString()).first() || null;
}
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: HEADERS });
    if (!env.DB) return reply({ error: "Database unavailable" }, 503);
    const path = new URL(request.url).pathname;
    try {
      if (path === "/api/health") return reply({ service: "GAUR OS", status: "online", database: "connected", androidRuntime: "not_connected", storageQuotaBytes: QUOTA_260_GIB });
      if (request.method === "POST" && path === "/api/auth/signup") {
        const body = await request.json(), email = String(body.email || "").trim().toLowerCase(), password = String(body.password || "");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10) return reply({ error: "Use a valid email and a password with at least 10 characters." }, 400);
        const id = crypto.randomUUID(), salt = toHex(crypto.getRandomValues(new Uint8Array(16))), stored = salt + ":" + await passwordHash(password, salt);
        const existing = await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first();
        if (existing) return reply({ error: "This email already has an account. Choose Log in instead." }, 409);
        try {
          await env.DB.prepare("INSERT INTO users(id,email,password_hash,created_at) VALUES(?,?,?,?)").bind(id, email, stored, new Date().toISOString()).run();
          const token = await createSession(env.DB, id);
          return reply({ token, user: { id, email } }, 201);
        } catch (error) {
          console.error("GAUR OS signup failed:", error?.stack || error?.message || String(error));
          return reply({ error: "Account creation failed on the server. Please try again." }, 500);
        }
      }
      if (request.method === "POST" && path === "/api/auth/login") {
        const body = await request.json(), email = String(body.email || "").trim().toLowerCase(), password = String(body.password || "");
        const user = await env.DB.prepare("SELECT id,email,password_hash FROM users WHERE email=?").bind(email).first();
        if (!user) return reply({ error: "Email or password is incorrect." }, 401);
        const [salt, expected] = user.password_hash.split(":");
        if (!salt || await passwordHash(password, salt) !== expected) return reply({ error: "Email or password is incorrect." }, 401);
        return reply({ token: await createSession(env.DB, user.id), user: { id: user.id, email: user.email } });
      }
      const user = await currentUser(request, env.DB);
      if (!user) return reply({ error: "Sign in required." }, 401);
      if (request.method === "GET" && path === "/api/me") return reply({ user });

      if (request.method === "GET" && path === "/api/apps") {
        const result = await env.DB.prepare("SELECT id,name,app_url,created_at FROM apps WHERE user_id=? ORDER BY created_at DESC").bind(user.id).all();
        return reply({ apps: result.results || [] });
      }
      if (request.method === "POST" && path === "/api/apps") {
        const body = await request.json(), name = String(body.name || "").trim().slice(0, 40), rawUrl = String(body.url || "").trim();
        let parsed;
        try { parsed = new URL(rawUrl); } catch { return reply({ error: "Enter a valid website URL." }, 400); }
        if (!name || parsed.protocol !== "https:" || parsed.username || parsed.password || rawUrl.length > 2048)
          return reply({ error: "Enter an app name and a valid HTTPS URL." }, 400);
        const id = crypto.randomUUID(), now = new Date().toISOString();
        await env.DB.prepare("INSERT INTO apps(id,user_id,name,app_url,created_at) VALUES(?,?,?,?,?)").bind(id, user.id, name, parsed.href, now).run();
        return reply({ app: { id, name, app_url: parsed.href, created_at: now } }, 201);
      }
      const deleteApp = path.match(/^\/api\/apps\/([0-9a-f-]{36})$/i);
      if (request.method === "DELETE" && deleteApp) {
        const result = await env.DB.prepare("DELETE FROM apps WHERE id=? AND user_id=?").bind(deleteApp[1], user.id).run();
        return reply({ deleted: (result.meta?.changes || 0) > 0 });
      }

      if (request.method === "GET" && path === "/api/phones") {
        const result = await env.DB.prepare("SELECT id,name,storage_quota_bytes,provider,runtime_status,created_at FROM virtual_phones WHERE user_id=? ORDER BY created_at DESC").bind(user.id).all();
        return reply({ phones: result.results || [], runtimeConnected: false });
      }
      if (request.method === "POST" && path === "/api/phones") {
        const body = await request.json(), id = crypto.randomUUID(), name = String(body.name || "My GAUR Phone").trim().slice(0, 40), now = new Date().toISOString();
        await env.DB.prepare("INSERT INTO virtual_phones(id,user_id,name,storage_quota_bytes,provider,runtime_status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)")
          .bind(id, user.id, name, QUOTA_260_GIB, "unassigned", "not_provisioned", now, now).run();
        return reply({ phone: { id, name, storageQuotaBytes: QUOTA_260_GIB, runtimeStatus: "not_provisioned" }, runtimeConnected: false }, 201);
      }
      return reply({ error: "Not found" }, 404);
    } catch (error) {
      console.error("GAUR OS API error:", error?.stack || error?.message || String(error));
      return reply({ error: "The account service encountered a server error. Please try again." }, 500);
    }
  }
};