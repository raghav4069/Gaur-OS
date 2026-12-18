(() => {
 const API="https://gaur-os-control.rgaur8321.workers.dev/api";
 const drawer=document.querySelector("#drawer"), panelTitle=document.querySelector("#panelTitle"), panelBody=document.querySelector("#panelBody");
 const accountBtn=document.querySelector("#accountBtn"), accountState=document.querySelector("#accountState");
 const tokenKey="gaur-session-token";
 const token=()=>sessionStorage.getItem(tokenKey);
 async function call(path,options={}) {
  const headers={"content-type":"application/json",...(options.headers||{})};
  if(token()) headers.Authorization="Bearer "+token();
  const response=await fetch(API+path,{...options,headers});
  const data=await response.json().catch(()=>({error:"Invalid server response"}));
  if(!response.ok) throw new Error(data.error||"Request failed");
  return data;
 }
 function show(title,html){panelTitle.textContent=title;panelBody.innerHTML='<div class="panelcontent">'+html+'</div>';drawer.classList.add("show");}
 function signedIn(user){accountBtn.textContent="My account";accountState.textContent="SIGNED IN · "+user.email;}
 function signedOut(){sessionStorage.removeItem(tokenKey);accountBtn.textContent="Sign in";accountState.textContent="GUEST SESSION";}
 function authScreen(mode="login"){
  show(mode==="signup"?"Create your GAUR account":"Sign in to GAUR OS",
   '<div class="notice">Your account keeps your virtual phone profiles private and synced between supported clients.</div>'+
   '<label>Email address</label><input id="gaurEmail" type="email" autocomplete="email" placeholder="you@example.com">'+
   '<label>Password (10+ characters)</label><input id="gaurPassword" type="password" autocomplete="'+(mode==="signup"?"new-password":"current-password")+'" placeholder="Password">'+
   '<button class="primary" id="authSubmit">'+(mode==="signup"?"Create account":"Sign in")+'</button>'+
   '<button class="glassbtn" id="authSwitch">'+(mode==="signup"?"Already have an account? Sign in":"New here? Create account")+'</button><p id="authMessage"></p>');
  document.querySelector("#authSwitch").onclick=()=>authScreen(mode==="signup"?"login":"signup");
  document.querySelector("#authSubmit").onclick=async()=>{
   const email=document.querySelector("#gaurEmail").value.trim(),password=document.querySelector("#gaurPassword").value,msg=document.querySelector("#authMessage"),btn=document.querySelector("#authSubmit");
   btn.disabled=true;msg.textContent="Connecting securely…";
   try{const data=await call("/auth/"+mode,{method:"POST",body:JSON.stringify({email,password})});sessionStorage.setItem(tokenKey,data.token);signedIn(data.user);await phonesScreen();}
   catch(e){msg.textContent=e.message;btn.disabled=false;}
  };
 }
 async function phonesScreen(){
  if(!token())return authScreen();
  show("My virtual phones",'<div class="notice">260 GB is the requested storage quota per profile. Real storage is allocated only when an Android host is connected.</div><button class="primary" id="addPhone">＋ Create virtual phone</button><div id="phoneList">Loading your phones…</div><p id="phoneMessage"></p>');
  try{
   const data=await call("/phones");
   const list=document.querySelector("#phoneList");
   if(!data.phones.length)list.innerHTML='<div class="notice">No phone profiles yet. Create your first one.</div>';
   else list.innerHTML=data.phones.map(p=>'<div class="notice"><strong>'+escapeText(p.name)+'</strong><br><small>Requested storage: 260 GB · Android runtime: '+escapeText(p.runtime_status||"not provisioned")+'</small></div>').join("");
  }catch(e){document.querySelector("#phoneList").textContent=e.message;}
  document.querySelector("#addPhone").onclick=async()=>{const name=prompt("Name your virtual phone","My GAUR Phone");if(name===null)return;try{await call("/phones",{method:"POST",body:JSON.stringify({name})});await phonesScreen();}catch(e){document.querySelector("#phoneMessage").textContent=e.message;}};
 }
 function escapeText(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 accountBtn.addEventListener("click",()=>token()?show("My account",'<div class="notice">Signed in. Your account data is stored in GAUR OS Cloud.</div><button class="primary" id="accountPhones">Manage phones</button><button class="glassbtn" id="accountLogout">Sign out</button>') : authScreen());
 panelBody.addEventListener("click",e=>{if(e.target.id==="accountPhones")phonesScreen();if(e.target.id==="accountLogout"){signedOut();authScreen();}});
 document.querySelectorAll('[data-app="Virtual Phones"]').forEach(b=>b.addEventListener("click",phonesScreen));
 if(token())call("/me").then(d=>signedIn(d.user)).catch(signedOut);
 window.GAURAuth={phonesScreen,authScreen};
})();