(function(){
"use strict";
const cfg=window.RAW_WAY_FIT_CONFIG, $=id=>document.getElementById(id);
let client;
try{
  if(!window.supabase?.createClient)throw new Error("The Supabase library did not load. Refresh the page.");
  if(!cfg?.supabaseUrl||!cfg?.supabasePublishableKey)throw new Error("Supabase configuration is missing. Refresh the page.");
  client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabasePublishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
}catch(error){
  window.addEventListener("DOMContentLoaded",()=>showLoginError(error.message||"The portal could not initialize."));
}
let editingMedia=null, editingVideo=null, media=[], videos=[];
let activeUserId=null;
let dashboardInitialized=false;
let startInitializationStarted=false;
let trainerProfilePoll=null;
const toast=m=>{$("toast").textContent=m;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",3000)};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
function initCustomSelects(){
  document.querySelectorAll(".custom-select[data-native-select]").forEach(shell=>{
    const select=$(shell.dataset.nativeSelect);
    if(!select||shell.querySelector(".custom-select-trigger"))return;
    select.classList.add("native-select");
    select.tabIndex=-1;
    select.setAttribute("aria-hidden","true");
    const trigger=document.createElement("button");
    trigger.type="button";
    trigger.className="custom-select-trigger";
    const associatedLabel=document.querySelector(`label[for="${select.id}"]`);
    if(associatedLabel)trigger.setAttribute("aria-label",associatedLabel.textContent.trim());
    trigger.setAttribute("role","combobox");
    trigger.setAttribute("aria-haspopup","listbox");
    trigger.setAttribute("aria-expanded","false");
    const menu=document.createElement("div");
    menu.className="custom-select-menu";
    menu.setAttribute("role","listbox");
    const sync=()=>{
      const selected=select.options[select.selectedIndex];
      trigger.textContent=selected?.text||"";
      menu.querySelectorAll(".custom-select-option").forEach(option=>{
        const active=option.dataset.value===select.value;
        option.setAttribute("aria-selected",String(active));
      });
    };
    const positionMenu=()=>{
      shell.classList.remove("menu-up");
      requestAnimationFrame(()=>{
        if(!shell.classList.contains("open"))return;
        const triggerRect=trigger.getBoundingClientRect();
        const estimatedHeight=Math.min(menu.scrollHeight||220,innerWidth<=430?Math.min(180,innerHeight*.45):220);
        const opensDown=triggerRect.bottom+estimatedHeight+8<=innerHeight;
        const opensUp=triggerRect.top-estimatedHeight-8>=0;
        if(!opensDown&&opensUp)shell.classList.add("menu-up");
      });
    };
    Array.from(select.options).forEach(option=>{
      const item=document.createElement("button");
      item.type="button";
      item.className="custom-select-option";
      item.dataset.value=option.value;
      item.setAttribute("role","option");
      item.textContent=option.text;
      item.onclick=()=>{
        select.value=option.value;
        select.dispatchEvent(new Event("change",{bubbles:true}));
        sync();
        shell.classList.remove("open");
        shell.classList.remove("menu-up");
        trigger.setAttribute("aria-expanded","false");
        trigger.focus();
      };
      menu.appendChild(item);
    });
    trigger.onclick=()=>{
      document.querySelectorAll(".custom-select.open").forEach(other=>{
        if(other!==shell){other.classList.remove("open");const otherTrigger=other.querySelector(".custom-select-trigger");if(otherTrigger)otherTrigger.setAttribute("aria-expanded","false")}
      });
      const open=!shell.classList.contains("open");
      shell.classList.toggle("open",open);
      trigger.setAttribute("aria-expanded",String(open));
      if(open){
        positionMenu();
        (menu.querySelector('[aria-selected="true"]')||menu.querySelector(".custom-select-option"))?.focus();
      }else{
        shell.classList.remove("menu-up");
      }
    };
    trigger.onkeydown=event=>{
      if(["ArrowDown","ArrowUp","Enter"," ","Home","End"].includes(event.key)){
        event.preventDefault();
        shell.classList.add("open");
        trigger.setAttribute("aria-expanded","true");
        positionMenu();
        const items=Array.from(menu.querySelectorAll(".custom-select-option"));
        const selectedIndex=Math.max(0,items.findIndex(item=>item.dataset.value===select.value));
        (event.key==="End"?items[items.length-1]:event.key==="Home"?items[0]:items[selectedIndex])?.focus();
      }
    };
    menu.onkeydown=event=>{
      const items=Array.from(menu.querySelectorAll(".custom-select-option"));
      const current=items.indexOf(document.activeElement);
      if(event.key==="Escape"){event.preventDefault();shell.classList.remove("open");shell.classList.remove("menu-up");trigger.setAttribute("aria-expanded","false");trigger.focus()}
      else if(event.key==="ArrowDown"){event.preventDefault();items[Math.min(items.length-1,current+1)]?.focus()}
      else if(event.key==="ArrowUp"){event.preventDefault();items[Math.max(0,current-1)]?.focus()}
      else if(event.key==="Home"){event.preventDefault();items[0]?.focus()}
      else if(event.key==="End"){event.preventEvent?.();event.preventDefault();items[items.length-1]?.focus()}
    };
    select.addEventListener("change",sync);
    shell.append(trigger,menu);
    sync();
  });
  document.addEventListener("click",event=>{
    if(event.target.closest(".custom-select"))return;
    document.querySelectorAll(".custom-select.open").forEach(shell=>{
      shell.classList.remove("open");
      shell.classList.remove("menu-up");
      shell.querySelector(".custom-select-trigger")?.setAttribute("aria-expanded","false");
    });
  });
}
function setSubmitBusy(button,busy,busyText,normalText){
  if(!button)return;
  button.disabled=busy;
  button.textContent=busy?busyText:normalText;
  button.classList.toggle("is-busy",busy);
}
function showSubmitStatus(statusId,state,message){
  const status=$(statusId);
  if(!status)return;
  status.hidden=false;
  status.className=`submit-status ${state||""}`;
  if(state==="loading"){
    status.innerHTML=`<span class="status-spinner" aria-hidden="true"></span><span>${esc(message)}</span><span class="status-progress" aria-hidden="true"></span>`;
  }else if(state==="success"){
    status.innerHTML=`<span class="status-check" aria-hidden="true">✓</span><span>${esc(message)}</span>`;
  }else if(state==="error"){
    status.innerHTML=`<span class="status-error-icon" aria-hidden="true">!</span><span>${esc(message)}</span>`;
  }else{
    status.textContent=message||"";
  }
}
async function admin(user){
  if(!user)return false;
  const{data,error}=await client.from("admin_users").select("user_id").eq("user_id",user.id).maybeSingle();
  if(error){
    if(isMissingTableError(error)){
      throw new Error("Administrator setup is incomplete: admin_users is missing or unavailable. Run the existing SUPABASE-SETUP.sql instructions.");
    }
    throw error;
  }
  return!!data;
}
function isMissingTableError(error){
  return Boolean(error && (
    error.code === "PGRST205" ||
    error.status === 404 ||
    /could not find the table|relation .* does not exist|404/i.test(String(error.message||""))
  ));
}
function withTimeout(promise, milliseconds, timeoutMessage){
  let timer;
  const timeout=new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(new Error(timeoutMessage)),milliseconds);
  });
  return Promise.race([promise,timeout]).finally(()=>clearTimeout(timer));
}
async function start(){
  if(startInitializationStarted)return;
  startInitializationStarted=true;
  if(!client){
    showLoginError("The portal could not initialize.");
    return;
  }
  try {
    const { data, error } = await withTimeout(
      client.auth.getSession(),
      15000,
      "Supabase is not responding. Check the network and try again."
    );
    if (error) throw error;
    if (data.session) {
      const authorized = await admin(data.session.user);
      if (authorized) {
        enter(data.session.user);
        return;
      }
      await client.auth.signOut();
      showLoginError("This account is not authorized to access the Central Admin Portal.");
      return;
    }
    showLoginError("");
  } catch (error) {
    showLoginError(error.message || "Could not restore your admin session.");
  }
}
client?.auth.onAuthStateChange((event)=>{
  if(event==="SIGNED_OUT"&&$("portal")&&!$("portal").hidden){
    showLoginError("You have been signed out.");
  }
});
function showLoginError(message){$("loginScreen").hidden=false;$("portal").hidden=true;$("loginMessage").textContent=message||""}
function enter(user){
  if(!user)return;
  activeUserId=user.id||activeUserId;
  $("loginScreen").hidden=true;
  $("portal").hidden=false;
  $("adminEmail").textContent=user.email||"";
  $("loginPassword").value="";
  $("loginMessage").textContent="";
  setAdminProfilePhoto("");
  loadAdminTrainerProfile().catch(()=>setAdminProfilePhoto(""));
  window.addEventListener("focus",()=>loadAdminTrainerProfile().catch(()=>setAdminProfilePhoto("")),{once:false});
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden)loadAdminTrainerProfile().catch(()=>setAdminProfilePhoto(""));
  });
  if(trainerProfilePoll)clearInterval(trainerProfilePoll);
  trainerProfilePoll=setInterval(()=>{
    if(!document.hidden)loadAdminTrainerProfile().catch(()=>setAdminProfilePhoto(""));
  },30000);
  const view=location.hash.slice(1)||"dashboard";
  try{
    show(view);
  }catch(error){
    toast("Navigation could not initialize. Dashboard access remains available.");
  }
  if(!dashboardInitialized){
    dashboardInitialized=true;
    Promise.resolve(loadDashboard()).catch(()=>{
      toast("Some dashboard information could not be loaded.");
    });
  }
}
$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();
  if(!client){
    showLoginError("The portal could not initialize.");
    return;
  }
  const button=$("loginButton");
  button.disabled=true;
  button.textContent="Signing in…";
  $("loginMessage").textContent="Signing in…";
  try{
    const login=await withTimeout(
      client.auth.signInWithPassword({
        email:$("loginEmail").value.trim(),
        password:$("loginPassword").value
      }),
      15000,
      "Sign-in timed out. Check the network and try again."
    );
    if(login.error)throw login.error;
    if(!login.data?.user)throw new Error("Sign-in did not create a valid session.");
    const authorized=await withTimeout(
      admin(login.data.user),
      15000,
      "Administrator verification timed out. Try again."
    );
    if(!authorized){
      await client.auth.signOut();
      throw new Error("This account is not authorized to access the Central Admin Portal.");
    }
    enter(login.data.user);
  }catch(x){
    showLoginError(x.message||"Could not sign in.");
  }finally{
    button.disabled=false;
    button.textContent="Sign in";
  }
});
$("logoutButton").onclick=async()=>{
  if(!client){showLoginError("The portal could not sign out.");return}
  const{error}=await client.auth.signOut();
  if(error){toast(error.message||"Could not sign out.");return}
  activeUserId=null;
  dashboardInitialized=false;
  if(trainerProfilePoll){clearInterval(trainerProfilePoll);trainerProfilePoll=null;}
  history.replaceState(null,"",location.pathname);
  location.reload();
};
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>show(b.dataset.view));
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>show(b.dataset.go));
function show(v){
  const view=["dashboard","trainer","feedback","brand","media","videos"].includes(v)?v:"dashboard";
  document.querySelectorAll(".view").forEach(x=>x.classList.remove("active"));
  $(view+"View").classList.add("active");
  document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("active",x.dataset.view===view));
  $("viewTitle").textContent=view==="trainer"?"Trainer Management":view==="feedback"?"Feedback Management":view==="brand"?"Brand & Website Images":view==="media"?"Image Management":view==="videos"?"Video Management":view.charAt(0).toUpperCase()+view.slice(1);
  history.replaceState(null,"","#"+view);
  if(view==="brand")loadBrandMedia();
  if(view==="media")loadMedia();
  if(view==="videos")loadVideos();
  $("sidebar").classList.remove("open");
}
window.addEventListener("hashchange",()=>{if(!$("portal").hidden)show(location.hash.slice(1)||"dashboard")});
function setAdminDrawer(open){
  $("sidebar").classList.toggle("open",open);
  $("sidebarBackdrop").classList.toggle("open",open);
  $("sidebarBackdrop").setAttribute("aria-hidden",String(!open));
  document.body.classList.toggle("drawer-open",open);
  $("menuButton").setAttribute("aria-expanded",String(open));
}
$("menuButton").onclick=()=>setAdminDrawer(!$("sidebar").classList.contains("open"));
$("sidebarBackdrop").onclick=()=>setAdminDrawer(false);
document.querySelectorAll("[data-view], [data-go]").forEach(button=>{
  button.addEventListener("click",()=>{if(window.innerWidth<=900)setAdminDrawer(false)});
});
window.addEventListener("keydown",event=>{if(event.key==="Escape")setAdminDrawer(false)});
async function countTable(table, publishedOnly=false){
  let query=client.from(table).select("*",{count:"exact",head:true});
  if(publishedOnly)query=query.eq("is_published",true);
  try{
    const{count,error}=await withTimeout(query,10000,"Table count timed out.");
    if(error){
      if(isMissingTableError(error))return "missing";
      return null;
    }
    return count??0;
  }catch(error){
    if(isMissingTableError(error))return "missing";
    return null;
  }
}
async function loadRecentActivity(){
  const list=$("recentActivity");
  const recent=[];
  try{
    const clientResult=await withTimeout(
      client.from("client_assessments").select("client_name,created_at").order("created_at",{ascending:false}).limit(3),
      10000,
      "Recent assessments timed out."
    );
    if(!clientResult.error)(clientResult.data||[]).forEach(x=>recent.push({date:x.created_at,text:`Client assessment submitted${x.client_name?" by "+x.client_name:""}`}));
  }catch(error){
    if(!isMissingTableError(error))list.textContent="Recent client activity is temporarily unavailable.";
  }
  try{
    const feedbackResult=await withTimeout(
      client.from("feedback").select("name,created_at").order("created_at",{ascending:false}).limit(3),
      10000,
      "Recent feedback timed out."
    );
    if(!feedbackResult.error)(feedbackResult.data||[]).forEach(x=>recent.push({date:x.created_at,text:`Feedback received${x.name?" from "+x.name:""}`}));
  }catch(error){
    if(!isMissingTableError(error)&&recent.length===0)list.textContent="Recent activity is temporarily unavailable.";
  }
  recent.sort((a,b)=>new Date(b.date||0)-new Date(a.date||0));
  list.innerHTML=recent.length?recent.slice(0,5).map(x=>`<div><strong>${esc(x.text)}</strong><br><small>${x.date?new Date(x.date).toLocaleString():""}</small></div>`).join(""):"No recent client or feedback activity.";
}
async function loadDashboard(){
  try{
    $("clientCount").textContent="—";
    $("feedbackCount").textContent="—";
    $("mediaCount").textContent="—";
    $("publishedMediaCount").textContent="—";
    $("videoCount").textContent="—";
    const[c1,c2,c3,c4,c5]=await Promise.all([
      countTable("client_assessments"),
      countTable("feedback"),
      countTable("website_media"),
      countTable("website_media",true),
      countTable("website_videos",true)
    ]);
    $("clientCount").textContent=c1===null?"Unavailable":c1;
    $("feedbackCount").textContent=c2===null?"Unavailable":c2;
    $("mediaCount").textContent=c3==="missing"?"Not installed":c3===null?"Unavailable":c3;
    $("publishedMediaCount").textContent=c4==="missing"?"Not installed":c4===null?"Unavailable":c4;
    $("videoCount").textContent=c5==="missing"?"Not installed":c5===null?"Unavailable":c5;
  }catch(error){
    ["clientCount","feedbackCount","mediaCount","publishedMediaCount","videoCount"].forEach(id=>$(id).textContent="Unavailable");
  }
  await loadRecentActivity().catch(()=>{
    $("recentActivity").textContent="Recent activity is temporarily unavailable.";
  });
}
const mediaCategories={
  hero:{label:"Hero Photo",folder:"hero",section:"hero",multiple:false},
  trainer:{label:"Trainer Photo",folder:"trainer",section:"trainer",multiple:false},
  certifications:{label:"Certifications Photos",folder:"certifications",section:"certifications",multiple:true},
  "trainer-journey":{label:"Trainer Journey Photos",folder:"trainer-journey",section:"trainer-journey",multiple:true},
  "main-logo":{label:"Main Logo",folder:"main-logo",section:"main-logo",multiple:false},
  favicon:{label:"Favicon Logo",folder:"favicon",section:"favicon",multiple:false},
  testimonials:{label:"Testimonials Photos",folder:"testimonials",section:"testimonials",multiple:true}
};
const singleMediaCategories=new Set(["hero","trainer","main-logo","favicon"]);
function publicMediaUrl(path){
  if(/^https?:\/\//i.test(path||""))return path;
  return client.storage.from("images").getPublicUrl(path).data.publicUrl;
}
let trainerProfileLoadGeneration=0;
function defaultProfileAvatar(){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#e8edf3"/><circle cx="32" cy="24" r="10" fill="#94a3b8"/><path d="M14 56c2-12 9-18 18-18s16 6 18 18" fill="#94a3b8"/><circle cx="32" cy="32" r="31" fill="none" stroke="#cbd5e1" stroke-width="2"/></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
function setAdminProfilePhoto(url){
  const image=$("adminProfilePhoto");
  if(!image)return;
  image.onerror=()=>{image.onerror=null;image.src=defaultProfileAvatar();};
  image.src=url||defaultProfileAvatar();
}
function cacheBustMediaUrl(url,updatedAt){
  if(!url)return url;
  if(!updatedAt)return url;
  const separator=url.includes("?")?"&":"?";
  return `${url}${separator}rw=${encodeURIComponent(updatedAt)}`;
}
async function loadAdminTrainerProfile(){
  const image=$("adminProfilePhoto");
  if(!client||!image)return;
  const generation=++trainerProfileLoadGeneration;
  try{
    const {data,error}=await withTimeout(
      client.from("website_media")
        .select("storage_path,updated_at")
        .eq("category","trainer")
        .eq("is_published",true)
        .order("updated_at",{ascending:false})
        .limit(1)
        .maybeSingle(),
      10000,
      "Trainer profile photo timed out."
    );
    if(generation!==trainerProfileLoadGeneration)return;
    if(error)throw error;
    if(!data?.storage_path){
      setAdminProfilePhoto("");
      return;
    }
    const url=cacheBustMediaUrl(publicMediaUrl(data.storage_path),data.updated_at);
    setAdminProfilePhoto(url);
  }catch(_){
    if(generation===trainerProfileLoadGeneration)setAdminProfilePhoto("");
  }
}
const legacyMedia=[
 {id:"legacy-hero",title:"Hero Photo",description:"Existing website hero photo",category:"hero",section:"hero",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/hero-photo/hero-01.png",display_order:0,is_published:true,legacy:true},
 {id:"legacy-trainer",title:"Trainer Photo",description:"Existing trainer profile photo",category:"trainer",section:"trainer",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/about-img/about.jpg",display_order:0,is_published:true,legacy:true},
 {id:"legacy-certificate-1",title:"Certified Personal Trainer",description:"Existing certification photo",category:"certifications",section:"certifications",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/certification-img/CF_01.png",display_order:1,is_published:true,legacy:true},
 {id:"legacy-certificate-2",title:"Certified Nutrition Coach",description:"Existing certification photo",category:"certifications",section:"certifications",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/certification-img/CF_03.png",display_order:2,is_published:true,legacy:true},
 {id:"legacy-certificate-3",title:"CPR AED Certificate",description:"Existing certification photo",category:"certifications",section:"certifications",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/certification-img/CF_02.png",display_order:3,is_published:true,legacy:true},
 {id:"legacy-main-logo",title:"Main Logo",description:"Existing website logo",category:"main-logo",section:"main-logo",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/logo-img/main_logo.png",display_order:0,is_published:true,legacy:true},
 {id:"legacy-favicon",title:"Favicon",description:"Existing browser tab icon",category:"favicon",section:"favicon",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/favicon-img/favicon-03.png",display_order:0,is_published:true,legacy:true},
 {id:"legacy-journey-1",title:"Trainer Journey 1",description:"Existing journey photo",category:"trainer-journey",section:"trainer-journey",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-before-1.jpeg",display_order:1,is_published:true,legacy:true},
 {id:"legacy-journey-2",title:"Trainer Journey 2",description:"Existing journey photo",category:"trainer-journey",section:"trainer-journey",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-after-1.jpeg",display_order:2,is_published:true,legacy:true},
 {id:"legacy-journey-3",title:"Trainer Journey 3",description:"Existing journey photo",category:"trainer-journey",section:"trainer-journey",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-before-2.jpeg",display_order:3,is_published:true,legacy:true},
 {id:"legacy-journey-4",title:"Trainer Journey 4",description:"Existing journey photo",category:"trainer-journey",section:"trainer-journey",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-after-2.jpeg",display_order:4,is_published:true,legacy:true},
 {id:"legacy-journey-5",title:"Trainer Journey 5",description:"Existing journey photo",category:"trainer-journey",section:"trainer-journey",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-before-3.jpeg",display_order:5,is_published:true,legacy:true},
 {id:"legacy-journey-6",title:"Trainer Journey 6",description:"Existing journey photo",category:"trainer-journey",section:"trainer-journey",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-after-3.jpg",display_order:6,is_published:true,legacy:true},
 {id:"legacy-journey-7",title:"Trainer Journey 7",description:"Existing journey photo",category:"trainer-journey",section:"trainer-journey",storage_path:"https://wwsiwomvwfqrjufgyfgp.supabase.co/storage/v1/object/public/images/journey-img/rakesh-before-4.jpeg",display_order:7,is_published:true,legacy:true}
];
function validateImage(file){
  if(!file)return null;
  if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type))throw new Error("Choose a JPG, PNG, WebP or AVIF image.");
  if(file.size>10*1024*1024)throw new Error("Image size must be 10 MB or smaller.");
  return null;
}
$("mediaFile").onchange=()=>{
  const file=$("mediaFile").files[0];
  if(!file){$("mediaPreview").hidden=true;return}
  try{validateImage(file)}catch(error){toast(error.message);$("mediaFile").value="";$("mediaPreview").hidden=true;return}
  const reader=new FileReader();
  reader.onload=()=>{$("mediaPreviewImage").src=reader.result;$("mediaPreview").hidden=false};
  reader.readAsDataURL(file);
};
$("brandMediaFile").onchange=()=>{
  const file=$("brandMediaFile").files[0];
  if(!file){$("brandMediaPreview").hidden=true;return}
  try{validateImage(file)}catch(error){toast(error.message);$("brandMediaFile").value="";$("brandMediaPreview").hidden=true;return}
  const reader=new FileReader();
  reader.onload=()=>{$("brandMediaPreviewImage").src=reader.result;$("brandMediaPreview").hidden=false};
  reader.readAsDataURL(file);
};
async function loadMedia(){
  const{data,error}=await client.from("website_media").select("*").order("display_order");
  if(error){
    if(isMissingTableError(error)){$("mediaList").innerHTML='<p class="empty-state">Website image tables are not installed yet. This module is waiting for database setup.</p>';return}
    toast(error.message||"Could not load website images.");return;
  }
  const databaseMedia=(data||[]).filter(x=>Object.prototype.hasOwnProperty.call(mediaCategories,x.category));
  const databasePaths=new Set(databaseMedia.map(x=>x.storage_path));
  const missingLegacy=legacyMedia.filter(x=>!databasePaths.has(x.storage_path));
  media=[...databaseMedia,...missingLegacy];
  renderBrandMedia();
  renderMedia();
  loadAdminTrainerProfile().catch(()=>setAdminProfilePhoto(""));
}
async function loadBrandMedia(){
  await loadMedia();
}
function renderBrandMedia(){
  const singles=[
    ["main-logo","mainLogoActive","Main Logo"],
    ["favicon","faviconActive","Favicon"],
    ["hero","heroActive","Hero Photo"],
    ["trainer","trainerActive","Trainer Photo"]
  ];
  singles.forEach(([category,id,label])=>{
    const active=media.filter(x=>x.category===category).find(x=>x.is_published)||null;
    const card=$(id);
    if(!card)return;
    card.className=`single-media-card${active?"":" empty"}`;
    if(!active){
      card.innerHTML=`<h2>${esc(label)}</h2><div class="single-meta"><span class="status-unpublished">No published image</span><small>Existing website fallback is retained.</small></div><div class="media-actions"><button onclick="window.prepareBrandMedia('${category}')">Upload / Replace</button></div>`;
      return;
    }
    const url=publicMediaUrl(active.storage_path);
    card.innerHTML=`<h2>${esc(label)}</h2><img src="${esc(url)}" alt="${esc(active.title||label)}"><div class="single-meta"><strong>${esc(active.title||label)}</strong><span>${esc(active.description||"")}</span><span class="status-published">Published</span></div><div class="media-actions"><button onclick="window.prepareBrandMedia('${category}')">Publish / Replace</button><button onclick="window.toggleMedia('${active.id}')">Unpublish</button><button class="danger" onclick="window.deleteMedia('${active.id}')">Delete</button></div><a class="public-url" href="${esc(url)}" target="_blank" rel="noopener">View public URL</a>`;
  });
}
function renderMedia(){
  const q=$("mediaSearch").value.toLowerCase(),filter=$("mediaFilter").value;
  const multipleCategories=new Set(["certifications","trainer-journey","testimonials"]);
  const filtered=media.filter(x=>multipleCategories.has(x.category)&&(!filter||x.category===filter)&&(!q||`${x.title||""} ${x.description||""}`.toLowerCase().includes(q)));
  $("mediaList").innerHTML=filtered.length?filtered.sort((a,b)=>(a.display_order??0)-(b.display_order??0)).map(x=>{
    const info=mediaCategories[x.category];
    const url=publicMediaUrl(x.storage_path);
    return`<article class="media-card"><img src="${esc(url)}" alt="${esc(x.title||info?.label||"Website image")}"><strong>${esc(x.title||info?.label||"Website image")}</strong><p>${esc(x.description||"")}</p><small>${esc(info?.label||x.category)} · order ${x.display_order||0} · ${x.is_published?"Published":"Unpublished"}</small><div class="media-actions"><button onclick="window.editMedia('${x.id}')">Edit</button><button onclick="window.replaceMedia('${x.id}')">Replace</button><button class="${x.is_published?"":"media-publish"}" onclick="window.toggleMedia('${x.id}')">${x.is_published?"Unpublish":"Publish"}</button><button class="danger" onclick="window.deleteMedia('${x.id}')">Delete</button></div><a class="public-url" href="${esc(url)}" target="_blank" rel="noopener">View public URL</a></article>`;
  }).join(""):'<p class="empty-state">No images match this view.</p>';
}
$("mediaSearch").oninput=renderMedia;$("mediaFilter").onchange=renderMedia;
window.prepareSingleMedia=category=>{
  editingMedia=null;
  $("mediaCategory").value=category;
  $("mediaTitle").value="";
  $("mediaDescription").value="";
  $("mediaOrder").value=0;
  $("mediaPublished").checked=true;
  $("mediaFile").value="";
  $("mediaPreview").hidden=true;
  showSubmitStatus("mediaSubmitStatus","",`Choose a replacement for ${mediaCategories[category].label}.`);
  $("mediaForm").scrollIntoView({behavior:"smooth",block:"start"});
};
window.prepareBrandMedia=category=>{
  $("brandMediaCategory").value=category;
  $("brandMediaFile").value="";
  $("brandMediaPreview").hidden=true;
  showSubmitStatus("brandMediaSubmitStatus","",`Choose a replacement for ${mediaCategories[category].label}.`);
  $("brandMediaForm").scrollIntoView({behavior:"smooth",block:"start"});
};
async function activateSingleMedia(category,newId){
  if(typeof client.rpc!=="function"){
    throw new Error("The publish_website_media_active RPC is unavailable.");
  }
  const{error}=await client.rpc("publish_website_media_active",{
    p_category:category,
    p_media_id:newId
  });
  if(error)throw new Error(error.message||"Could not publish the replacement image.");
}
$("brandMediaForm").onsubmit=async e=>{
  e.preventDefault();
  const button=$("brandMediaSubmitButton");
  if(button.disabled)return;
  setSubmitBusy(button,true,"Uploading...","Upload / Replace");
  showSubmitStatus("brandMediaSubmitStatus","loading","Uploading image to RAWWAYFIT...");
  try{
    const file=$("brandMediaFile").files[0];
    if(!file)throw new Error("Choose an image before publishing.");
    validateImage(file);
    const category=$("brandMediaCategory").value;
    const info=mediaCategories[category];
    if(!singleMediaCategories.has(category))throw new Error("Choose a Brand & Website Images category.");
    const safeName=file.name.replace(/[^a-zA-Z0-9_.-]/g,"_");
    const path=`${info.folder}/${Date.now()}-${crypto.randomUUID?.()||Math.random().toString(36).slice(2)}-${safeName}`;
    const upload=await client.storage.from("images").upload(path,file,{upsert:false});
    if(upload.error)throw upload.error;
    const row={
      title:"",
      category,
      section:info.section,
      display_order:0,
      is_published:false,
      storage_path:path
    };
    const inserted=await client.from("website_media").insert(row).select("id").maybeSingle();
    if(inserted.error)throw inserted.error;
    if(!inserted.data?.id)throw new Error("The image record was saved without a usable record ID.");
    await activateSingleMedia(category,inserted.data.id);
    $("brandMediaForm").reset();
    $("brandMediaPreview").hidden=true;
    await loadBrandMedia();
    showSubmitStatus("brandMediaSubmitStatus","success","Image uploaded successfully!");
  }catch(error){
    showSubmitStatus("brandMediaSubmitStatus","error",error?.message||"Could not upload the image.");
  }finally{
    setSubmitBusy(button,false,"Uploading...","Upload / Replace");
  }
};
$("mediaForm").onsubmit=async e=>{
  e.preventDefault();
  const button=$("mediaSubmitButton");
  if(button.disabled)return;
  setSubmitBusy(button,true,"Uploading...","Upload / Save");
  showSubmitStatus("mediaSubmitStatus","loading","Uploading image to RAWWAYFIT...");
  const file=$("mediaFile").files[0],requestedId=editingMedia;
  try{
    const selected=media.find(x=>x.id===requestedId);
    const legacy=Boolean(selected?.legacy);
    const id=legacy?null:requestedId;
    const old=legacy?null:selected;
    if(!file&&!id&&!legacy)throw new Error("Choose an image or edit existing image details.");
    const category=$("mediaCategory").value,info=mediaCategories[category];
    validateImage(file);
    let path=legacy?selected.storage_path:(old?.storage_path||null);
    if(file){
      const safeName=file.name.replace(/[^a-zA-Z0-9_.-]/g,"_");
      path=`${info.folder}/${Date.now()}-${crypto.randomUUID?.()||Math.random().toString(36).slice(2)}-${safeName}`;
      const{error}=await client.storage.from("images").upload(path,file,{upsert:false});
      if(error)throw error;
    }
    const published=$("mediaPublished").checked;
    const single=singleMediaCategories.has(category);
    const replacementNewRecord=Boolean(single&&file);
    const row={title:$("mediaTitle").value.trim(),description:$("mediaDescription").value.trim(),category,section:info.section,display_order:Number($("mediaOrder").value)||0,storage_path:path};
    if(replacementNewRecord){
      row.is_published=false;
    }else if(!single){
      row.is_published=published;
    }
    let result;
    let savedId=id;
    if(id&&!replacementNewRecord){
      result=await client.from("website_media").update(row).eq("id",id);
    }else{
      result=await client.from("website_media").insert(row).select("id").maybeSingle();
      savedId=result.data?.id||null;
    }
    if(result.error)throw result.error;
    if(single&&published){
      if(!savedId)throw new Error("The image was saved, but no record ID was returned.");
      await activateSingleMedia(category,savedId);
    }
    editingMedia=null;$("mediaForm").reset();$("mediaPreview").hidden=true;$("mediaPublished").checked=true;
    await loadMedia();
    showSubmitStatus("mediaSubmitStatus","success","Image uploaded successfully!");
  }catch(error){
    showSubmitStatus("mediaSubmitStatus","error",error?.message||"Could not save the image.");
  }finally{
    setSubmitBusy(button,false,"Uploading...","Upload / Save");
  }
};
window.editMedia=id=>{
  const x=media.find(y=>y.id===id);if(!x)return;
  editingMedia=id;$("mediaCategory").value=x.category;$("mediaTitle").value=x.title||"";$("mediaDescription").value=x.description||"";$("mediaOrder").value=x.display_order||0;$("mediaPublished").checked=x.is_published;
  $("mediaPreview").hidden=true;$("mediaFile").value="";
  scrollTo(0,0);
};
window.replaceMedia=id=>{
  editingMedia=id;
  const x=media.find(y=>y.id===id);if(!x)return;
  window.editMedia(id);$("mediaFile").click();
};
window.toggleMedia=async id=>{
  const x=media.find(y=>y.id===id);if(!x)return;
  const published=!x.is_published;
  try{
    if(x.legacy){
      const row={title:x.title||"",description:x.description||"",category:x.category,section:x.section,display_order:x.display_order||0,is_published:false,storage_path:x.storage_path};
      const result=await client.from("website_media").insert(row).select("id").maybeSingle();
      if(result.error)throw new Error(result.error.message||"Could not prepare legacy image.");
      if(published&&singleMediaCategories.has(x.category)&&result.data?.id){
        await activateSingleMedia(x.category,result.data.id);
      }
      toast(published?"Image published.":"Image unpublished.");await loadMedia();return;
    }
    if(published&&singleMediaCategories.has(x.category)){
      await activateSingleMedia(x.category,id);
      toast("Image published.");await loadMedia();return;
    }
    const{error}=await client.from("website_media").update({is_published:published}).eq("id",id);
    if(error)throw new Error(error.message||"Could not update publication status.");
    toast(published?"Image published.":"Image unpublished.");await loadMedia();
  }catch(error){
    toast(error?.message||"Could not update publication status.");
  }
};
window.deleteMedia=async id=>{
  if(!confirm("Delete this image and its Supabase Storage file?"))return;
  const x=media.find(y=>y.id===id);if(!x)return;
  if(x.legacy){
    toast("Existing fallback content requires migration approval before database deletion.");
    return;
  }
  try{
    const{error}=await client.from("website_media").delete().eq("id",id);if(error)throw error;
    await client.storage.from("images").remove([x.storage_path]);
    toast("Image deleted.");await loadMedia();
  }catch(error){toast(error.message||"Could not delete the image.");}
};
function detectVideoUrl(rawUrl){
  let url;
  try{url=new URL(rawUrl.trim())}catch(_){throw new Error("Enter a valid YouTube or Instagram URL.");}
  const host=url.hostname.toLowerCase().replace(/^www\./,"").replace(/^m\./,"");
  const protocol=url.protocol.toLowerCase();
  if(protocol!=="https:"&&protocol!=="http:")throw new Error("Unsupported video URL.");
  if(host==="youtu.be"){
    const id=url.pathname.split("/").filter(Boolean)[0];
    if(!id)return null;
    return{platform:"YouTube",type:"YouTube",embedUrl:`https://www.youtube.com/embed/${encodeURIComponent(id)}`,originalUrl:url.href};
  }
  if(host==="youtube.com"||host==="youtube-nocookie.com"||host.endsWith(".youtube.com")){
    let id=url.searchParams.get("v");
    if(!id){
      const parts=url.pathname.split("/").filter(Boolean);
      if(parts[0]==="shorts"||parts[0]==="embed"||parts[0]==="live")id=parts[1];
    }
    if(!id)return null;
    return{platform:"YouTube",type:url.pathname.includes("/shorts/")?"YouTube Shorts":"YouTube",embedUrl:`https://www.youtube.com/embed/${encodeURIComponent(id)}`,originalUrl:url.href};
  }
  if(host==="instagram.com"||host==="www.instagram.com"){
    const parts=url.pathname.split("/").filter(Boolean);
    if(parts[0]==="reel"&&parts[1]){
      return{platform:"Instagram Reel",type:"Instagram Reel",embedUrl:`https://www.instagram.com/reel/${encodeURIComponent(parts[1])}/embed`,originalUrl:url.href};
    }
    if((parts[0]==="p"||parts[0]==="tv")&&parts[1]){
      return{platform:"Instagram Post",type:"Instagram Post",embedUrl:`https://www.instagram.com/p/${encodeURIComponent(parts[1])}/embed`,originalUrl:url.href};
    }
  }
  throw new Error("Unsupported link. Paste a YouTube video, YouTube Short, Instagram Reel or Instagram post.");
}
function renderVideoPreview(){
  const raw=$("videoUrl").value.trim();
  $("videoUrlError").textContent="";
  if(!raw){$("videoPreview").hidden=true;$("videoPreview").innerHTML="";return}
  try{
    const info=detectVideoUrl(raw);
    if(!info)throw new Error("Unsupported video URL.");
    $("videoPreview").hidden=false;
    $("videoPreview").classList.toggle("video-preview-portrait",Boolean(info.type==="YouTube Shorts"||info.type==="Instagram Reel"));
    $("videoPreview").classList.toggle("video-preview-landscape",Boolean(info.type!=="YouTube Shorts"&&info.type!=="Instagram Reel"));
    $("videoPreview").innerHTML=info.type.startsWith("YouTube")?`<iframe src="${esc(info.embedUrl)}" title="Video preview" loading="lazy" allowfullscreen></iframe>`:`<a href="${esc(info.originalUrl)}" target="_blank" rel="noopener">Preview on Instagram</a>`;
  }catch(error){$("videoPreview").hidden=true;$("videoPreview").innerHTML="";$("videoUrlError").textContent=error.message}
}
$("videoUrl").oninput=renderVideoPreview;
async function loadVideos(){
  const{data,error}=await client.from("website_videos").select("*").order("display_order",{ascending:true});
  if(error){
    if(isMissingTableError(error)){$("videoList").innerHTML='<p class="empty-state">Testimonial videos are not available until website_videos is installed.</p>';return}
    toast(error.message||"Could not load testimonial videos.");return;
  }
  videos=data||[];
  renderVideos();
}
function getVideoUrl(x){return x.video_url||x.url||""}
function getVideoDescription(x){return x.description||x.caption||""}
function getVideoPlatform(x){return x.platform||""}
function renderVideos(){
  const q=$("videoSearch").value.toLowerCase();
  const filtered=videos.filter(x=>!q||`${x.title||""} ${getVideoUrl(x)} ${getVideoDescription(x)}`.toLowerCase().includes(q))
    .sort((a,b)=>{
      const aOrder=Number(a.display_order);
      const bOrder=Number(b.display_order);
      const ao=a.display_order==null||aOrder===0||aOrder<1?Number.MAX_SAFE_INTEGER:aOrder;
      const bo=b.display_order==null||bOrder===0||bOrder<1?Number.MAX_SAFE_INTEGER:bOrder;
      if(ao!==bo)return ao-bo;
      return String(a.created_at||"").localeCompare(String(b.created_at||""));
    });
  $("videoList").innerHTML=filtered.length?filtered.map(x=>{
    let info=null;
    try{info=detectVideoUrl(getVideoUrl(x))}catch(_){}
    const portrait=info?.type==="YouTube Shorts"||info?.type==="Instagram Reel";
    const previewClass=portrait?"video-portrait":info?.platform?.startsWith("Instagram")?"video-instagram":"video-landscape";
    const preview=info?.type?.startsWith("YouTube")?`<iframe src="${esc(info.embedUrl)}" title="${esc(x.title||"Testimonial video")}" loading="lazy" allowfullscreen></iframe>`:info?`<a class="video-original-link" href="${esc(info.originalUrl)}" target="_blank" rel="noopener">View original on Instagram</a>`:"";
    return`<article class="video-card"><div class="video-preview-card ${previewClass}">${preview}</div><div class="video-info"><strong>${esc(x.title||"Untitled video")}</strong><p>${esc(getVideoDescription(x))}</p><small>${esc(info?.type||getVideoPlatform(x)||"Video")} · Order ${x.display_order??"Unassigned"} · ${x.is_published?"Published":"Unpublished"}</small><div class="media-actions"><button type="button" onclick="window.editVideo('${x.id}')">Edit</button><button type="button" onclick="window.toggleVideo('${x.id}')">${x.is_published?"Unpublish":"Publish"}</button><button type="button" class="danger" onclick="window.deleteVideo('${x.id}')">Delete</button></div></div></article>`;
  }).join(""):'<p class="empty-state">No testimonial videos match this view.</p>';
}
$("videoSearch").oninput=renderVideos;
$("videoForm").onsubmit=async e=>{
  e.preventDefault();
  const button=$("videoSubmitButton");
  if(button.disabled)return;
  setSubmitBusy(button,true,"Saving...","Save video");
  showSubmitStatus("videoSubmitStatus","loading","Saving video...");
  try{
    const title=$("videoTitle").value.trim(),url=$("videoUrl").value.trim(),description=$("videoDescription").value.trim();
    if(!title||!url)throw new Error("Enter a video title and URL.");
    let info;
    try{
      info=detectVideoUrl(url);
    }catch(error){
      $("videoUrlError").textContent=error.message;
      throw error;
    }
    const selectedOrder=$("videoOrder").value?Number($("videoOrder").value):null;
    const currentPublication=editingVideo?videos.find(x=>x.id===editingVideo)?.is_published:true;
    const row={title,video_url:url,description,platform:info.platform,is_published:currentPublication};
    let result;
    let savedId=editingVideo;
    if(editingVideo){
      result=await client.from("website_videos").update(row).eq("id",editingVideo);
    }else{
      result=await client.from("website_videos").insert({...row,display_order:null}).select("id").maybeSingle();
      savedId=result.data?.id||null;
    }
    if(result.error)throw result.error;
    if(!savedId)throw new Error("The video was not saved with a usable record ID.");
    const{error}=await client.rpc("assign_testimonial_video_order",{p_video_id:savedId,p_display_order:selectedOrder});
    if(error)throw new Error(error.message||"Could not assign the testimonial video order.");
    editingVideo=null;$("videoForm").reset();$("videoPreview").hidden=true;$("videoUrlError").textContent="";
    await loadVideos();
    showSubmitStatus("videoSubmitStatus","success","Video saved successfully!");
  }catch(error){
    showSubmitStatus("videoSubmitStatus","error",error?.message||"Could not save the testimonial video.");
  }finally{
    setSubmitBusy(button,false,"Saving...","Save video");
  }
};
window.editVideo=id=>{
  const x=videos.find(y=>y.id===id);if(!x)return;
  editingVideo=id;$("videoTitle").value=x.title||"";$("videoUrl").value=getVideoUrl(x);$("videoDescription").value=getVideoDescription(x);$("videoOrder").value=x.display_order??"";renderVideoPreview();scrollTo(0,0);
};
window.toggleVideo=async id=>{
  const x=videos.find(y=>y.id===id);if(!x)return;
  const{error}=await client.from("website_videos").update({is_published:!x.is_published}).eq("id",id);
  if(error){toast(error.message||"Could not update video status.");return}
  toast(x.is_published?"Video unpublished.":"Video published.");await loadVideos();
};
window.deleteVideo=async id=>{
  if(!confirm("Delete this testimonial video?"))return;
  const{error}=await client.from("website_videos").delete().eq("id",id);
  if(error){toast(error.message||"Could not delete the video.");return}
  toast("Video deleted.");await loadVideos();
};
initCustomSelects();
start();
})();
