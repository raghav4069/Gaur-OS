const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };
const QUOTA_260_GIB = 260 * 1024 * 1024 * 1024;
const json = (data, status=200) => new Response(JSON.stringify(data), {status,headers:JSON_HEADERS});
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const randomId = () => crypto.randomUUID();
const enc = new TextEncoder();
async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode(salt),iterations:310000,hash:"SHA-256"},key,256);
  return b64(bits);
}
async function digest(value) { return b64(await crypto.subtle.digest("SHA-256",enc.encode(value))); }
function cors(request, response) {
  const origin = request.headers.get("Origin") || "";
  const allowed = ["https://gaur-os.pages.dev"];
  const headers = new Headers(response.headers);
  if (allowed.includes(origin)) headers.set("Access-Control-Allow-Origin",origin);
  headers.set("Vary","Origin"); headers.set("Access-Control-Allow-Methods","GET,POST,OPTIONS");
  headers.set("Access-Control-Allow-Headers","Content-Type,Authorization");
  return new Response(response.body,{status:response.status,headers});
}
async function issueSession(db,userId) {
  const token = b64(crypto.getRandomValues(new Uint8Array(32)));
  const id = randomId(), now = new Date(), expiry = new Date(now.getTime()+7*86400000).toISOString();
  await db.prepare("INSERT INTO sessions (id,user_id,token_hash,expires_at,created_at) VALUES (?,?,?,?,?)")
    .bind(id,userId,await digest(token),expiry,now.toISOString()).run();
  return token;
}
async function authenticate(request,db) {
  const token = (request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if (!token) return null;
  return (await db.prepare("SELECT users.id,users.email FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? AND sessions.expires_at>?")
    .bind(await digest(token),new Date().toISOString()).first()) || null;
}
export default {
 async fetch(request,env) {
  if (request.method==="OPTIONS") return cors(request,new Response(null,{status:204}));
  const url = new URL(request.url), path=url.pathname;
  try {
   if (!env.DB) return cors(request,json({error:"Database binding DB is not configured."},503));
   if (request.method==="GET" && path==="/api/health") return cors(request,json({service:"GAUR OS control plane",status:"online",androidRuntime:"not_connected",storageQuotaBytes:QUOTA_260_GIB}));
   if (request.method==="POST" && path==="/api/auth/signup") {
    const body=await request.json(), email=String(body.email||"").trim().toLowerCase(), password=String(body.password||"");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length<10) return cors(request,json({error:"Enter a valid email and a password of at least 10 characters."},400));
    const id=randomId(), salt=b64(crypto.getRandomValues(new Uint8Array(16))), hash=salt+"$"+await passwordHash(password,salt);
    try { await env.DB.prepare("INSERT INTO users (id,email,password_hash,created_at) VALUES (?,?,?,?)").bind(id,email,hash,new Date().toISOString()).run(); }
    catch { return cors(request,json({error:"An account with this email may already exist."},409)); }
    const token=await issueSession(env.DB,id);
    return cors(request,json({token,user:{id,email}} ,201));
   }
   if (request.method==="POST" && path==="/api/auth/login") {
    const body=await request.json(), email=String(body.email||"").trim().toLowerCase(), password=String(body.password||"");
    const user=await env.DB.prepare("SELECT id,email,password_hash FROM users WHERE email=?").bind(email).first();
    if (!user) return cors(request,json({error:"Email or password is incorrect."},401));
    const [salt,stored]=user.password_hash.split("$");
    if (!salt || await passwordHash(password,salt)!==stored) return cors(request,json({error:"Email or password is incorrect."},401));
    const token=await issueSession(env.DB,user.id);
    return cors(request,json({token,user:{id:user.id,email:user.email}}));
   }
   const user=await authenticate(request,env.DB);
   if (!user) return cors(request,json({error:"Sign in to continue."},401));
   if (request.method==="GET" && path==="/api/me") return cors(request,json({user}));
   if (request.method==="GET" && path==="/api/phones") {
    const result=await env.DB.prepare("SELECT id,name,storage_quota_bytes,provider,runtime_status,created_at FROM virtual_phones WHERE user_id=? ORDER BY created_at DESC").bind(user.id).all();
    return cors(request,json({phones:result.results||[],runtimeConnected:false}));
   }
   if (request.method==="POST" && path==="/api/phones") {
    const body=await request.json(), name=String(body.name||"My GAUR Phone").trim().slice(0,40);
    const id=randomId(), now=new Date().toISOString();
    await env.DB.prepare("INSERT INTO virtual_phones (id,user_id,name,storage_quota_bytes,provider,runtime_status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?)")
      .bind(id,user.id,name,QUOTA_260_GIB,"unassigned","not_provisioned",now,now).run();
    return cors(request,json({phone:{id,name,storageQuotaBytes:QUOTA_260_GIB,provider:"unassigned",runtimeStatus:"not_provisioned"},message:"Phone profile created. Android runtime and 260 GiB storage are not provisioned until a compatible server is connected."},201));
   }
   return cors(request,json({error:"Not found."},404));
  } catch (e) { return cors(request,json({error:"The request could not be completed.",detail:env.ENVIRONMENT==="development"?String(e):undefined},500)); }
 }
};