const $=s=>document.querySelector(s),API="https://gaur-os-control.rgaur8321.workers.dev",drawer=$("#drawer"),title=$("#panelTitle"),body=$("#panelBody");
function clock(){const d=new Date();$("#clock").textContent=d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});$("#date").textContent=d.toLocaleDateString([],{weekday:"long",month:"long",day:"numeric",year:"numeric"})}clock();setInterval(clock,15000);
const token=()=>localStorage.getItem("gaur-token");
async function api(path,method="GET",data){const r=await fetch(API+path,{method,headers:{"content-type":"application/json",...(token()?{Authorization:"Bearer "+token()}:{})},...(data?{body:JSON.stringify(data)}:{})});const x=await r.json().catch(()=>({error:"Invalid server response"}));if(!r.ok)throw Error(x.error||"Request failed");return x;}
function show(name,html){title.textContent=name;body.innerHTML='<div class="panelcontent">'+html+'</div>';drawer.classList.add("show")}function close(){drawer.classList.remove("show")}document.querySelectorAll(".close").forEach(b=>b.onclick=close);drawer.addEventListener("click",e=>{if(e.target===drawer)close()});
function account(){if(token()){phoneDashboard();return;}show("GAUR OS account",'<div class="notice"><strong>Sign in or create your account</strong><br>Your phone profiles will be private to your account and sync through the GAUR OS cloud service.</div><div class="authswitch"><button class="glassbtn" id="loginTab">Log in</button><button class="glassbtn" id="signupTab">Sign up</button></div><form id="authForm"><label>Email address</label><input id="email" type="email" autocomplete="email" required placeholder="you@example.com"><label>Password</label><input id="password" type="password" minlength="10" autocomplete="current-password" required placeholder="At least 10 characters"><button class="primary" type="submit" id="authSubmit">Log in</button></form><p id="authMessage" role="status"></p>');let mode="login";const setMode=m=>{mode=m;$("#authSubmit").textContent=m==="login"?"Log in":"Create account";$("#password").autocomplete=m==="login"?"current-password":"new-password";$("#authMessage").textContent="";};$("#loginTab").onclick=()=>setMode("login");$("#signupTab").onclick=()=>setMode("signup");$("#authForm").onsubmit=async e=>{e.preventDefault();const btn=$("#authSubmit");btn.disabled=true;try{const data=await api("/api/auth/"+mode,"POST",{email:$("#email").value,password:$("#password").value});localStorage.setItem("gaur-token",data.token);localStorage.setItem("gaur-user",JSON.stringify(data.user));phoneDashboard();}catch(err){$("#authMessage").textContent=err.message;}finally{btn.disabled=false;}};}
async function phoneDashboard(){show("My GAUR phones",'<div class="notice">Loading your private phone profiles…</div>');try{const data=await api("/api/phones");body.innerHTML='<div class="panelcontent"><div class="notice"><strong>Signed in as '+escapeHtml(JSON.parse(localStorage.getItem("gaur-user")||"{}").email||"user")+'</strong><br>Each profile is private to your account.</div><div id="phoneList"></div><label>New phone name</label><input id="phoneName" maxlength="40" placeholder="My GAUR Phone"><button class="primary" id="createPhone">＋ Create virtual phone</button><p id="phoneMessage"></p><button class="glassbtn" id="logout">Log out</button><p class="muted">260 GB is the requested quota, not provisioned disk space. Android runtime is not connected yet.</p></div>';const list=$("#phoneList");list.innerHTML=(data.phones||[]).map(p=>'<div class="notice"><strong>'+escapeHtml(p.name)+'</strong><br><small>Runtime: '+escapeHtml(p.runtime_status||"not provisioned")+' · Quota target: 260 GB</small></div>').join("")||'<div class="notice">No phone profiles yet. Create your first one below.</div>';$("#createPhone").onclick=async()=>{try{const result=await api("/api/phones","POST",{name:$("#phoneName").value||"My GAUR Phone"});$("#phoneMessage").textContent="Phone profile created. Android runtime is not provisioned yet.";phoneDashboard();}catch(e){$("#phoneMessage").textContent=e.message;}};$("#logout").onclick=()=>{localStorage.removeItem("gaur-token");localStorage.removeItem("gaur-user");account();};}catch(e){if(e.message.includes("Sign in")||e.message.includes("Session")){localStorage.removeItem("gaur-token");account();}else body.innerHTML='<div class="panelcontent"><div class="notice">'+escapeHtml(e.message)+'</div></div>';}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function app(name){if(name==="Account"){account();return;}if(name==="WhatsApp"){show("WhatsApp",'<div class="notice"><strong>WhatsApp Web</strong><br>Open WhatsApp Web to link an existing WhatsApp account. This is the web version, not an Android installation inside a cloud phone.</div><a class="primary" href="https://web.whatsapp.com/" target="_blank" rel="noopener">Open WhatsApp Web ↗</a>');return;}if(name==="Play Store"){show("Google Play",'<div class="notice"><strong>Google Play Store</strong><br>Browse the official Play Store website. Installing Android apps inside GAUR OS requires a licensed Google Play-compatible Android virtual machine, which is not connected yet.</div><a class="primary" href="https://play.google.com/store" target="_blank" rel="noopener">Browse Google Play ↗</a>');return;}if(name==="Cloud Games"){show("Cloud gaming",'<div class="notice"><strong>Cloud streaming is not connected.</strong><br>A separate GPU-powered streaming host is required. Cloudflare hosts the interface and account service, not the game emulator or GPU.</div>');return;}if(name==="System Monitor"){show("System monitor",'<div class="notice"><strong>Virtual phone runtime not connected</strong><br>CPU usage, core count and RAM readings will appear when a real Android VM provider is connected. No fake metrics are shown.</div>');return;}const descriptions={Browser:"Browser access is provided by your device.",Files:"Cloud file storage requires a connected storage provider.",Settings:"GAUR OS account and device settings.",Notes:"A notes workspace is planned.",Gallery:"A gallery workspace is planned.",Store:"The GAUR OS catalogue will list supported web apps.",About:"GAUR OS is a cloud phone control panel, not yet a running Android virtual machine."};show(name,'<div class="notice"><strong>'+escapeHtml(name)+'</strong><br>'+ (descriptions[name]||"Welcome to GAUR OS.")+'</div>');}
document.querySelectorAll("[data-app]").forEach(b=>b.addEventListener("click",()=>app(b.dataset.app)));$("#openApps").onclick=()=>show("App drawer",'<div class="notice">Choose an app from your Launchpad.</div>'+[...document.querySelectorAll(".app")].map(x=>'<button class="glassbtn" style="margin:5px" data-launch="'+x.dataset.app+'">'+x.dataset.app+'</button>').join(""));body.addEventListener("click",e=>{const b=e.target.closest("[data-launch]");if(b)app(b.dataset.launch)});
$("#gamesBtn").onclick=()=>app("Cloud Games");$("#dockGames").onclick=()=>app("Cloud Games");$("#dockApps").onclick=()=>$("#openApps").click();$("#dockSettings").onclick=()=>app("Settings");$("#quickBtn").onclick=()=>show("Quick settings",'<div class="notice">Guest session · '+(navigator.onLine?"Online":"Offline")+'</div><div class="notice">Brightness and device volume remain controlled by Android.</div>');$("#customize").onclick=()=>show("Personalize",'<p>Choose your accent glow.</p><button class="glassbtn" data-accent="#758dff">Aurora blue</button><button class="glassbtn" data-accent="#b17cff">Violet</button><button class="glassbtn" data-accent="#59d9d0">Aqua</button>');body.addEventListener("click",e=>{const b=e.target.closest("[data-accent]");if(b){document.documentElement.style.setProperty("--accent",b.dataset.accent);document.querySelector(".mark").style.background=b.dataset.accent;localStorage.setItem("gaur-accent",b.dataset.accent)}});const accent=localStorage.getItem("gaur-accent");if(accent)document.querySelector(".mark").style.background=accent;window.addEventListener("online",()=>document.querySelector(".cloud").innerHTML="<i></i> CLOUD CONNECTED");window.addEventListener("offline",()=>document.querySelector(".cloud").textContent="OFFLINE MODE");$("#accountBtn").onclick=account;


const launchpad=$("#apps");
async function refreshCustomApps(){
  if(!token()) return;
  try{
    const data=await api("/api/apps");
    launchpad.querySelectorAll("[data-custom-url]").forEach(node=>node.remove());
    (data.apps||[]).forEach(item=>{
      const button=document.createElement("button");
      button.className="app custom-app";
      button.dataset.customUrl=item.app_url;
      const icon=document.createElement("span"); icon.className="appicon purple"; icon.textContent="＋";
      const label=document.createElement("span"); label.textContent=item.name;
      button.append(icon,label); launchpad.append(button);
    });
  }catch(error){ /* Sign-in is requested when the user opens the app manager. */ }
}
launchpad.addEventListener("click",event=>{
  const button=event.target.closest("[data-custom-url]");
  if(button){ window.open(button.dataset.customUrl,"_blank","noopener,noreferrer"); }
});
function addAppPanel(){
  if(!token()){account();return;}
  show("Add an app",'<div class="notice"><strong>Add a website or browser game</strong><br>Enter an HTTPS link. It will be saved to your GAUR account and appear as an icon in the Launchpad and APK.</div><form id="addWebAppForm"><label>App or game name</label><input id="newAppName" maxlength="40" required placeholder="Example: My Web Game"><label>Website URL (HTTPS)</label><input id="newAppUrl" type="url" inputmode="url" required placeholder="https://example.com"><button class="primary" type="submit" id="saveWebApp">＋ Add to Launchpad</button></form><p id="addAppMessage" role="status"></p><div class="notice"><strong>Android APK files</strong><br>APK installation is not enabled yet because GAUR OS has no Android virtual machine connected. Uploading an APK here would not make it run. The app library currently supports web apps and browser games.</div><button class="glassbtn" id="manageAppsBtn">Manage added apps</button>');
  $("#addWebAppForm").onsubmit=async event=>{
    event.preventDefault();const btn=$("#saveWebApp");btn.disabled=true;
    try{
      const result=await api("/api/apps","POST",{name:$("#newAppName").value,url:$("#newAppUrl").value});
      await refreshCustomApps();$("#addAppMessage").textContent=result.app.name+" added to your Launchpad.";
      $("#newAppName").value="";$("#newAppUrl").value="";
    }catch(error){$("#addAppMessage").textContent=error.message;}
    finally{btn.disabled=false;}
  };
  $("#manageAppsBtn").onclick=manageApps;
}
async function manageApps(){
  try{
    const data=await api("/api/apps");
    const rows=(data.apps||[]).map(item=>'<div class="notice app-manage-row"><div><strong>'+escapeHtml(item.name)+'</strong><br><small>'+escapeHtml(item.app_url)+'</small></div><button class="glassbtn danger-btn" data-remove-app="'+escapeHtml(item.id)+'">Remove</button></div>').join("");
    show("My added apps",(rows||'<div class="notice">You have not added any web apps yet.</div>')+'<button class="glassbtn" id="backAddApp">＋ Add another app</button>');
    $("#backAddApp").onclick=addAppPanel;
  }catch(error){show("My added apps",'<div class="notice">'+escapeHtml(error.message)+'</div>');}
}
body.addEventListener("click",async event=>{
  const remove=event.target.closest("[data-remove-app]");
  if(!remove)return;
  remove.disabled=true;
  try{await api("/api/apps/"+encodeURIComponent(remove.dataset.removeApp),"DELETE");await refreshCustomApps();manageApps();}
  catch(error){remove.disabled=false;alert(error.message);}
});
$("#addAppBtn").onclick=addAppPanel;
if(token()) refreshCustomApps();
