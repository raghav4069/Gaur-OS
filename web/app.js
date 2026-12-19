(() => {
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const state={theme:"oneui",layout:"grid",clock:"classic",wall:"aurora",aodclock:"digital",aodcolor:"#c8d6ff",cccolor:"#9ab7ff",light:"#648cff",tiles:["Wi-Fi","Bluetooth","Mobile data","Torch","Airplane","Power saving"],allTiles:["Wi-Fi","Bluetooth","Mobile data","Torch","Airplane","Power saving","Location","Hotspot","Do not disturb","Screen record","Dark mode","Battery saver"]};
try{Object.assign(state,JSON.parse(localStorage.getItem("gaurLocksSettings")||"{}"))}catch(e){}
const save=()=>localStorage.setItem("gaurLocksSettings",JSON.stringify(state));
const toast=(msg="Saved on this device")=>{const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800)};
function page(id){$$(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+id));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===id));window.scrollTo({top:0,behavior:"smooth"})}
$$("[data-page]").forEach(b=>b.onclick=()=>page(b.dataset.page));
$$("[data-go]").forEach(b=>b.onclick=()=>page(b.dataset.go));
function renderTiles(){const tileIcon={"Wi-Fi":"⌁","Bluetooth":"ᛒ","Mobile data":"▥","Torch":"☼","Airplane":"✈","Power saving":"♧","Location":"⌖","Hotspot":"◉","Do not disturb":"⊖","Screen record":"▣","Dark mode":"☾","Battery saver":"♧"};["#ccTiles","#fullTiles"].forEach(sel=>{const el=$(sel);if(!el)return;el.innerHTML=state.tiles.map((t,i)=>'<button class="cc-tile '+(i<2?'on':'')+'" type="button"><span>'+tileIcon[t]+'</span><b>'+t+'</b></button>').join("");$$(".cc-tile",el).forEach(b=>b.onclick=()=>b.classList.toggle("on"))});$("#tilePicker").innerHTML=state.allTiles.map(t=>'<button class="tile-option '+(state.tiles.includes(t)?'picked':'')+'" data-tile="'+t+'">'+t+'</button>').join("");$$("[data-tile]").forEach(b=>b.onclick=()=>{const t=b.dataset.tile;if(state.tiles.includes(t)){if(state.tiles.length>2)state.tiles=state.tiles.filter(x=>x!==t)}else if(state.tiles.length<12)state.tiles.push(t);renderTiles();save()})}
function applyTheme(){document.body.dataset.theme=state.theme;$$("[data-theme]").forEach(b=>b.classList.toggle("selected",b.dataset.theme===state.theme));save()}
function applyLayout(){const p=$("#controlPreview");p.dataset.layout=state.layout;$("#fullPanel").dataset.layout=state.layout;$$("[data-layout]").forEach(b=>b.classList.toggle("selected",b.dataset.layout===state.layout));save()}
function applyAod(){const el=$("#aodPreview");el.dataset.clock=state.aodclock;el.style.setProperty("--aod-color",state.aodcolor);const glow=+($("#aodGlowRange")?.value||45);$("#aodGlow")?.style.setProperty("opacity",glow/100);const bright=+($("#aodBrightness")?.value||18);el.style.setProperty("--aod-bright",bright/45);$$("[data-aodclock]").forEach(b=>b.classList.toggle("selected",b.dataset.aodclock===state.aodclock));$$("[data-aodcolor]").forEach(b=>b.classList.toggle("selected",b.dataset.aodcolor===state.aodcolor))}
function applyLighting(){const el=$("#lightPreview");el.style.setProperty("--light-color",state.light);el.style.setProperty("--light-intensity",(+($("#lightIntensity")?.value||55))/100);el.style.setProperty("--light-size",($("#lightSize")?.value||68)+"%");el.style.setProperty("--light-dim",(+($("#lightDim")?.value||35))/100);el.classList.toggle("animate",$("#lightAnimate")?.checked!==false);$$("[data-light]").forEach(b=>b.classList.toggle("selected",b.dataset.light===state.light))}
$$("[data-theme]").forEach(b=>b.onclick=()=>{state.theme=b.dataset.theme;applyTheme();toast("Theme applied")});
$$("[data-layout]").forEach(b=>b.onclick=()=>{state.layout=b.dataset.layout;applyLayout()});
$$("[data-clock]").forEach(b=>b.onclick=()=>{state.clock=b.dataset.clock;$$("[data-clock]").forEach(x=>x.classList.toggle("selected",x===b));$("#lockPreview").dataset.clock=state.clock;save()});
$$("[data-wall]").forEach(b=>b.onclick=()=>{state.wall=b.dataset.wall;$$("[data-wall]").forEach(x=>x.classList.toggle("selected",x===b));$("#lockPreview").dataset.wall=state.wall;save()});
$$("[data-aodclock]").forEach(b=>b.onclick=()=>{state.aodclock=b.dataset.aodclock;applyAod()});
$$("[data-aodcolor]").forEach(b=>b.onclick=()=>{state.aodcolor=b.dataset.aodcolor;applyAod()});
$$("[data-cccolor]").forEach(b=>b.onclick=()=>{state.cccolor=b.dataset.cccolor;$("#controlPreview").style.setProperty("--cc-accent",state.cccolor);$("#fullPanel").style.setProperty("--cc-accent",state.cccolor);$$("[data-cccolor]").forEach(x=>x.classList.toggle("selected",x===b));save()});
$$("[data-light]").forEach(b=>b.onclick=()=>{state.light=b.dataset.light;applyLighting();save()});
$("#lockClockSize").oninput=e=>$("#lockPreview").style.setProperty("--clock-size",e.target.value+"px");
["showDate","showNotify","showShortcuts"].forEach(id=>$("#"+id).onchange=e=>{$("#lockPreview").classList.toggle("hide-"+id,!e.target.checked)});
$("#aodGlowRange").oninput=applyAod;$("#aodBrightness").oninput=applyAod;
["tileSize","panelBlur","panelOpacity"].forEach(id=>$("#"+id).oninput=()=>{const p=$("#controlPreview"),f=$("#fullPanel");const val=$("#"+id).value;if(id==="tileSize"){p.style.setProperty("--tile-size",val+"%");f.style.setProperty("--tile-size",val+"%")}if(id==="panelBlur"){p.style.setProperty("--panel-blur",val+"px");f.style.setProperty("--panel-blur",val+"px")}if(id==="panelOpacity"){p.style.setProperty("--panel-alpha",val/100);f.style.setProperty("--panel-alpha",val/100)}});
["lightIntensity","lightSize","lightDim","lightAnimate"].forEach(id=>$("#"+id).oninput=applyLighting);
$("#saveLock").onclick=()=>{save();toast("Lock screen style saved")};$("#saveAod").onclick=()=>{save();toast("AOD style saved")};$("#saveLighting").onclick=()=>{save();toast("Lighting saved")};
$("#openControl").onclick=()=>$("#fullControl").classList.add("show");$("#closeControl").onclick=()=>$("#fullControl").classList.remove("show");$("#fullControl").onclick=e=>{if(e.target.id==="fullControl")e.currentTarget.classList.remove("show")};
$("#settingsBtn").onclick=()=>page("lighting");
$("#lockPreview").dataset.clock=state.clock;$("#lockPreview").dataset.wall=state.wall;$("#controlPreview").style.setProperty("--cc-accent",state.cccolor);$("#fullPanel").style.setProperty("--cc-accent",state.cccolor);$("#aodPreview").dataset.clock=state.aodclock;
const now=new Date();const time=now.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",hour12:false});const date=now.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}).toUpperCase();$("#lockTime").textContent=time;$("#aodTime").textContent=time;$("#lockDate").textContent=date;$("#aodDate").textContent=date.replace(","," ·");
$("#lockClockSize").dispatchEvent(new Event("input"));applyTheme();applyLayout();applyAod();applyLighting();renderTiles();
})();
