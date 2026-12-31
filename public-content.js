(function(){
"use strict";
const cfg=window.RAW_WAY_FIT_CONFIG||{supabaseUrl:window.RAWWAYFIT_SUPABASE_URL,supabasePublishableKey:window.RAWWAYFIT_SUPABASE_PUBLISHABLE_KEY};
if(!window.supabase||!cfg)return;
const c=window.supabase.createClient(cfg.supabaseUrl,cfg.supabasePublishableKey);
function url(path){
 if(/^https?:\/\//i.test(path||""))return path;
 return c.storage.from("images").getPublicUrl(path).data.publicUrl;
}
function escapeMarkup(value){
 return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
}
async function load(){
const style=document.createElement("style");style.textContent=`.rw-expandable-wrapper{width:100%;text-align:center}.rw-expand-controls{display:flex;justify-content:center;align-items:center;gap:10px;margin:0 auto 28px}.rw-expand-controls[hidden]{display:none}.rw-expand-controls .rw-expand-more{margin:0}.rw-expandable-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));justify-content:center;justify-items:center;gap:15px;width:100%;margin:0 auto 28px}.rw-expandable-grid[data-count="1"]{grid-template-columns:minmax(0,420px)}.rw-expandable-grid[data-count="2"]{grid-template-columns:repeat(2,minmax(0,420px))}.rw-expandable-grid[data-count="3"]{grid-template-columns:repeat(3,minmax(0,320px))}.rw-expandable-grid>*{min-width:0;width:100%}.rw-expandable-grid img{width:100%;height:220px;object-fit:cover;border-radius:12px}.rw-expand-more{display:flex;align-items:center;justify-content:center;min-height:44px;width:max-content;margin:0 auto 28px;padding:10px 18px;border:1px solid #dc2626;border-radius:8px;background:#dc2626;color:#fff;font:700 14px/1.2 Arial,Helvetica,sans-serif;cursor:pointer}.rw-expand-more:hover{background:#b91c1c;border-color:#b91c1c}.rw-expand-more:active{background:#991b1b;border-color:#991b1b}.rw-expand-more:focus-visible{outline:3px solid rgb(220 38 38 / 22%);outline-offset:3px}[data-rw-videos]{width:100%}[data-rw-videos] article{min-width:0}[data-rw-videos] iframe{width:100%;aspect-ratio:16/9;border:0}[data-rw-videos] .instagram-media{max-width:100%!important}.rw-expandable-grid[data-media-type="videos"]>*{max-width:420px}[data-rw-gallery]{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:15px;padding:20px}[data-rw-gallery] img{width:100%;height:220px;object-fit:cover}@media(max-width:700px){.rw-expandable-grid,.rw-expandable-grid[data-count="2"],.rw-expandable-grid[data-count="3"]{grid-template-columns:minmax(0,1fr);max-width:420px}.rw-expandable-grid img{height:auto;aspect-ratio:4/3}.rw-expand-more{width:min(100%,260px)}}`;document.head.appendChild(style);
  const testimonialMobileStyle=document.createElement("style");testimonialMobileStyle.textContent=`@media(max-width:700px){#feedback .container{display:flex;flex-direction:column;max-width:100%;overflow:hidden}#feedback .container>[data-rw-testimonials]{order:-1;width:100%;max-width:420px;margin:0 auto 18px}#feedback .container>h2{order:-2;width:100%;max-width:360px;margin:0 auto 22px;text-align:center}#feedback .container>.feedback-controls{order:0;width:100%}#feedback .container>.feedback-carousel{order:1;width:100%}#feedback .container>.feedback-form-wrapper{order:2;width:100%}[data-rw-testimonials].rw-expandable-wrapper,[data-rw-videos].rw-expandable-wrapper{box-sizing:border-box;padding:0}[data-rw-testimonials] .rw-expandable-grid,[data-rw-testimonials] .rw-expandable-grid[data-count="1"],[data-rw-testimonials] .rw-expandable-grid[data-count="2"],[data-rw-testimonials] .rw-expandable-grid[data-count="3"]{display:flex!important;flex-wrap:nowrap;grid-template-columns:none!important;width:100%;max-width:420px;margin:0 auto 14px;gap:0;overflow:hidden;touch-action:pan-y;transition:transform .35s ease}[data-rw-videos].rw-expandable-wrapper{width:100%;max-width:420px;margin:0 auto}[data-rw-videos] .rw-expandable-grid,[data-rw-videos] .rw-expandable-grid[data-count="1"],[data-rw-videos] .rw-expandable-grid[data-count="2"],[data-rw-videos] .rw-expandable-grid[data-count="3"]{display:grid!important;grid-template-columns:minmax(0,1fr)!important;width:100%;max-width:420px;margin:0 auto 16px;gap:16px;overflow:hidden;transform:none!important;touch-action:auto}[data-rw-testimonials] .rw-expandable-grid>* ,[data-rw-videos] .rw-expandable-grid>*{justify-self:center;width:100%;max-width:420px}[data-rw-videos] .rw-expandable-grid>*{flex:none}[data-rw-testimonials] .rw-expandable-grid img{display:block;width:100%;height:clamp(220px,66vw,290px);object-fit:cover;object-position:center;border-radius:12px}[data-rw-videos] .rw-expandable-grid article{box-sizing:border-box;width:100%;max-width:420px;padding:0}[data-rw-testimonials] .rw-expand-controls,[data-rw-videos] .rw-expand-controls,[data-rw-videos] .rw-mobile-carousel-dots,[data-rw-videos] .rw-mobile-carousel-nav{display:none!important}.rw-mobile-carousel-dots{display:flex!important;justify-content:center;align-items:center;gap:7px;width:100%;min-height:18px;margin:0 auto 10px}.rw-mobile-carousel-dots[hidden]{display:none!important}.rw-mobile-carousel-dot{width:7px;height:7px;min-width:7px;min-height:7px;padding:0;border:0;border-radius:50%;background:#a6aaa8;opacity:.8;cursor:pointer;transition:width .25s ease,background .25s ease,opacity .25s ease}.rw-mobile-carousel-dot.active{width:18px;border-radius:999px;background:#dc2626;opacity:1}.rw-mobile-carousel-nav{display:flex!important;justify-content:center;align-items:center;gap:12px;width:100%;margin:0 auto 18px}.rw-mobile-carousel-nav[hidden]{display:none!important}.rw-mobile-carousel-nav button{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;border:1px solid #d2d6d4;border-radius:50%;background:#fff;color:#26343b;font-size:22px;font-weight:800;line-height:1;box-shadow:0 3px 10px rgba(28,41,34,.08);cursor:pointer}.rw-mobile-carousel-nav button:focus-visible{outline:3px solid rgba(220,38,38,.25);outline-offset:2px}} @media(max-width:380px){#feedback .container>[data-rw-testimonials]{max-width:100%}[data-rw-testimonials] .rw-expandable-grid,[data-rw-testimonials] .rw-expand-controls,[data-rw-videos] .rw-expandable-grid{max-width:100%}[data-rw-testimonials] .rw-expandable-grid img{height:clamp(210px,68vw,260px)}}@media(min-width:701px){.rw-mobile-carousel-dots,.rw-mobile-carousel-nav{display:none!important}}`;document.head.appendChild(testimonialMobileStyle);
  const mobileVideoStyle=document.createElement("style");mobileVideoStyle.textContent=`.rw-mobile-testimonials-subtitle{display:none}.rw-video-frame{display:block;width:100%}.rw-video-frame iframe,.rw-video-frame video{display:block;width:100%}@media(max-width:700px){section[aria-label="Social media videos"]{width:100%;overflow:hidden;background:radial-gradient(circle at 8% 5%,#dce8ff 0,transparent 28%),radial-gradient(circle at 95% 20%,#ffe6dc 0,transparent 25%),#f2f6ff;color:#18233a;padding:52px 0 58px}section[aria-label="Social media videos"]>.container{width:calc(100% - 32px);max-width:430px}section[aria-label="Social media videos"]>.container>.eyebrow{display:none}.rw-home-theme section[aria-label="Social media videos"] h2,section[aria-label="Social media videos"] h2{width:100%;margin:0 auto 8px;color:#18233a!important;font-size:30px;line-height:1.1;letter-spacing:1.5px;text-align:center;text-transform:uppercase}.rw-mobile-testimonials-subtitle{display:block!important;width:min(100%,340px);margin:0 auto 28px!important;color:#5e6b82;font-size:14px;line-height:1.5;text-align:center}[data-rw-videos].rw-expandable-wrapper{display:flex;flex-direction:column;width:100%;max-width:340px;margin:0 auto;transform:none!important}[data-rw-videos] .rw-mobile-carousel-nav{order:-1;display:flex!important;justify-content:center;align-items:center;gap:12px;width:100%;height:44px;margin:0 0 12px}[data-rw-videos] .rw-mobile-carousel-nav[hidden]{display:none!important}[data-rw-videos] .rw-mobile-carousel-nav button{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;border:1px solid #ed321f;border-radius:50%;background:#ed321f;color:#fff;font-size:24px;line-height:1;box-shadow:0 5px 14px rgba(237,50,31,.18);cursor:pointer}[data-rw-videos] .rw-mobile-carousel-nav button:focus-visible{outline:3px solid rgba(237,50,31,.22);outline-offset:3px}[data-rw-videos] .rw-expandable-grid,[data-rw-videos] .rw-expandable-grid[data-count="1"],[data-rw-videos] .rw-expandable-grid[data-count="2"],[data-rw-videos] .rw-expandable-grid[data-count="3"]{display:grid!important;grid-template-columns:minmax(0,1fr)!important;width:100%;max-width:340px;margin:0 auto;gap:0;overflow:visible;transform:none!important}[data-rw-videos] .rw-expandable-grid article{display:flex;flex-direction:column;box-sizing:border-box;width:min(340px,100%);max-width:340px;height:auto;min-height:0;margin:0 auto;padding:8px;border:1px solid #292929;border-radius:16px;background:#111;text-align:left;line-height:1.5}[data-rw-videos] .rw-expandable-grid article[hidden]{display:none!important}[data-rw-videos] .rw-video-frame{order:1;display:grid;place-items:center;width:100%;max-width:none;height:auto;margin:0 auto;overflow:hidden;border-radius:11px;background:#080808}[data-rw-videos] .rw-video-frame.rw-video-portrait{aspect-ratio:9/16}[data-rw-videos] .rw-video-frame.rw-video-landscape{aspect-ratio:16/9}[data-rw-videos] .rw-video-frame iframe,[data-rw-videos] .rw-video-frame video{position:static;display:block;width:100%!important;min-width:0!important;max-width:none!important;height:100%!important;min-height:0!important;max-height:none!important;margin:0!important;border:0!important;border-radius:11px!important;object-fit:contain}[data-rw-videos] article h3{order:2;width:100%;margin:12px 0 4px!important;padding:0 4px!important;color:#fff;font-size:16px;line-height:1.35;text-align:left}[data-rw-videos] .rw-video-description{display:none!important}[data-rw-videos] article>p:not(.rw-video-description),[data-rw-videos] article>a{order:4}[data-rw-videos] .rw-description-toggle{display:inline;border:0;padding:0!important;margin:0!important;background:none!important;color:#ed321f;font-weight:800;line-height:1.5!important;text-decoration:none;cursor:pointer}[data-rw-videos] .rw-description-toggle:focus-visible{outline:2px solid #ed321f;outline-offset:3px}[data-rw-videos] .rw-expand-controls,[data-rw-videos] .rw-mobile-carousel-dots{display:none!important}}@media(max-width:380px){section[aria-label="Social media videos"]>.container{width:calc(100% - 24px)}section[aria-label="Social media videos"] h2{font-size:28px}[data-rw-videos].rw-expandable-wrapper,[data-rw-videos] .rw-expandable-grid{max-width:310px}[data-rw-videos] .rw-expandable-grid article{width:100%;max-width:310px}}`;document.head.appendChild(mobileVideoStyle);
  const mobileVideoFitStyle=document.createElement("style");mobileVideoFitStyle.textContent=`@media(max-width:700px){[data-rw-videos] .rw-expandable-grid article{width:100%!important;max-width:340px}[data-rw-videos] .rw-video-frame{width:100%!important;max-width:100%!important}[data-rw-videos] .rw-video-frame.rw-video-portrait{aspect-ratio:auto!important;height:clamp(420px,62svh,520px)!important}[data-rw-videos] .rw-video-frame.rw-video-landscape{aspect-ratio:auto!important;height:clamp(180px,56vw,220px)!important}[data-rw-videos] .rw-video-frame iframe,[data-rw-videos] .rw-video-frame video{width:100%!important;height:100%!important}}@media(max-width:380px){[data-rw-videos] .rw-expandable-grid article{max-width:310px}[data-rw-videos] .rw-video-frame.rw-video-portrait{height:clamp(400px,62svh,480px)!important}}`;document.head.appendChild(mobileVideoFitStyle);
 function setupExpandableGrid(wrapper, items, renderItem, mediaType){
  if(!wrapper||!Array.from(items||[]).length)return;
  if(typeof wrapper._rwCarouselCleanup==="function")wrapper._rwCarouselCleanup();
  const normalized=Array.from(items);
  let visibleCount=Math.min(3,normalized.length);
  let currentIndex=0;
  let autoplayTimer=null;
  let touchStartX=null;
  let paused=false;
  wrapper.innerHTML="";
  const grid=document.createElement("div");
  grid.className="rw-expandable-grid";
  if(mediaType)grid.dataset.mediaType=mediaType;
   grid.addEventListener("click",(event)=>{
    const toggle=event.target.closest(".rw-description-toggle");
    if(!toggle)return;
    event.preventDefault();
    const description=toggle.closest(".rw-video-description");
    if(!description)return;
    const isExpanded=toggle.getAttribute("aria-expanded")==="true";
    description.querySelector(".rw-description-short").hidden=isExpanded?false:true;
    description.querySelector(".rw-description-full").hidden=isExpanded?true:false;
    toggle.textContent=isExpanded?"Read More":"Read Less";
    toggle.setAttribute("aria-expanded",String(!isExpanded));
   });
  const dots=document.createElement("div");
  dots.className="rw-mobile-carousel-dots";
  dots.setAttribute("aria-label","Testimonial pagination");
  dots.setAttribute("role","tablist");
  const nav=document.createElement("div");
  nav.className="rw-mobile-carousel-nav";
  nav.setAttribute("aria-label","Testimonial navigation");
  const previous=document.createElement("button");
  previous.type="button";
  previous.className="rw-mobile-carousel-prev";
  previous.setAttribute("aria-label","Previous testimonial");
  previous.textContent="‹";
  const next=document.createElement("button");
  next.type="button";
  next.className="rw-mobile-carousel-next";
  next.setAttribute("aria-label","Next testimonial");
  next.textContent="›";
  nav.append(previous,next);
  const mobileQuery=window.matchMedia("(max-width: 700px)");

  const clearAutoplay=()=>{
   if(autoplayTimer!==null){
    window.clearInterval(autoplayTimer);
    autoplayTimer=null;
   }
  };
  const showIndex=(index,animate=true)=>{
   const cards=Array.from(grid.children);
   if(!cards.length)return;
   currentIndex=((index%cards.length)+cards.length)%cards.length;
   if(mediaType==="videos"){
    cards.forEach((card,cardIndex)=>{
     card.hidden=cardIndex!==currentIndex;
    });
    grid.style.transition="none";
    grid.style.transform="";
    return;
   }
   grid.style.transition=animate?"transform .35s ease":"none";
   grid.style.transform=`translate3d(-${currentIndex*100}%,0,0)`;
   dots.querySelectorAll("button").forEach((dot,dotIndex)=>{
    const active=dotIndex===currentIndex;
    dot.classList.toggle("active",active);
    dot.setAttribute("aria-selected",String(active));
    dot.setAttribute("tabindex",active?"0":"-1");
   });
  };
  const syncDots=()=>{
   const cards=Array.from(grid.children);
   dots.innerHTML="";
   if(mediaType==="videos"&&mobileQuery.matches){
    dots.hidden=true;
    nav.hidden=cards.length<=1;
    grid.style.transform="";
    if(currentIndex>=cards.length)currentIndex=cards.length-1;
    showIndex(currentIndex,false);
    return;
   }
   if(mediaType==="videos"||!mobileQuery.matches||cards.length<=1){
    dots.hidden=true;
    nav.hidden=true;
    grid.style.transform="";
    return;
   }
   dots.hidden=false;
   nav.hidden=false;
   cards.forEach((_,index)=>{
    const dot=document.createElement("button");
    dot.type="button";
    dot.className="rw-mobile-carousel-dot";
    dot.setAttribute("role","tab");
    dot.setAttribute("aria-label",`Show testimonial ${index+1}`);
    dot.addEventListener("click",()=>{
     showIndex(index);
     resetAutoplay();
    });
    dots.appendChild(dot);
   });
   if(currentIndex>=cards.length)currentIndex=cards.length-1;
   showIndex(currentIndex,false);
  };
  const startAutoplay=()=>{
   clearAutoplay();
   if(mediaType==="videos"||!mobileQuery.matches||paused||grid.children.length<=1)return;
   const interval=2000;
   autoplayTimer=window.setInterval(()=>{
    showIndex(currentIndex+1);
   },interval);
  };
  const pauseAutoplay=()=>{
   clearAutoplay();
  };
  const resetAutoplay=()=>{
   paused=false;
   clearAutoplay();
   startAutoplay();
  };
  const render=()=>{
   const visible=mobileQuery.matches
    ?normalized.slice()
    :normalized.slice(0,visibleCount);
   grid.dataset.count=String(Math.min(visible.length,3));
   grid.innerHTML=visible.map(renderItem).join("");
   syncDots();
   startAutoplay();
  };
  wrapper.classList.add("rw-expandable-wrapper");
  wrapper.appendChild(grid);
  wrapper.appendChild(dots);
  wrapper.appendChild(nav);
  render();

  previous.addEventListener("click",()=>{
   showIndex(currentIndex-1);
   resetAutoplay();
  });
  next.addEventListener("click",()=>{
   showIndex(currentIndex+1);
   resetAutoplay();
  });

  grid.addEventListener("touchstart",(event)=>{
   if(mediaType==="videos")return;
   if(event.touches.length!==1)return;
   paused=true;
   pauseAutoplay();
   touchStartX=event.touches[0].clientX;
  },{passive:true});
  grid.addEventListener("touchmove",(event)=>{
   if(mediaType==="videos")return;
   if(touchStartX===null||event.touches.length!==1)return;
   const delta=event.touches[0].clientX-touchStartX;
   grid.style.transition="none";
   grid.style.transform=`translate3d(calc(${-currentIndex*100}% + ${delta}px),0,0)`;
  },{passive:true});
  grid.addEventListener("touchend",(event)=>{
   if(mediaType==="videos")return;
   if(touchStartX===null)return;
   const changedTouch=event.changedTouches&&event.changedTouches[0];
   const delta=changedTouch?changedTouch.clientX-touchStartX:0;
   touchStartX=null;
   if(Math.abs(delta)>=40){
    showIndex(delta<0?currentIndex+1:currentIndex-1);
   }else{
    showIndex(currentIndex);
   }
   resetAutoplay();
  },{passive:true});
  grid.addEventListener("pointerenter",pauseAutoplay);
  grid.addEventListener("pointerleave",startAutoplay);
  grid.addEventListener("focusin",pauseAutoplay);
  grid.addEventListener("focusout",(event)=>{
   if(!grid.contains(event.relatedTarget))startAutoplay();
  });
  const onMobileChange=()=>{
   render();
  };
  mobileQuery.addEventListener("change",onMobileChange);
  wrapper._rwCarouselCleanup=()=>{
   clearAutoplay();
   mobileQuery.removeEventListener("change",onMobileChange);
  };

  if(normalized.length>3){
   const controls=document.createElement("div");
   controls.className="rw-expand-controls";
   const less=document.createElement("button");
   less.type="button";
   less.className="rw-expand-more rw-expand-less";
   less.textContent="View Less";
   less.setAttribute("aria-expanded","true");
   less.addEventListener("click",()=>{
    visibleCount=Math.min(3,normalized.length);
    currentIndex=0;
    less.hidden=true;
    update();
   });
   const more=document.createElement("button");
   more.type="button";
   more.className="rw-expand-more rw-expand-more-button";
   more.textContent="View More";
   more.setAttribute("aria-expanded","false");
   more.addEventListener("click",()=>{
    visibleCount=Math.min(normalized.length,visibleCount+3);
    update();
   });
   controls.append(less,more);
   wrapper.appendChild(controls);
   const update=()=>{
    less.hidden=visibleCount<=3;
    less.setAttribute("aria-expanded",String(visibleCount>3));
    more.hidden=visibleCount>=normalized.length;
    more.setAttribute("aria-expanded",String(more.hidden));
    render();
   };
   update();
  }
 }
 async function optionalQuery(query) {
  try {
    const result=await query;
    if(result.error){
      return [];
    }
    return result.data||[];
  } catch (_) {
    return [];
  }
 }
 const[media,videos,content,settings]=await Promise.all([
  optionalQuery(c.from("website_media").select("*").eq("is_published",true).order("display_order")),
  optionalQuery(c.from("website_videos").select("*").eq("is_published",true).order("display_order")),
  optionalQuery(c.from("website_content").select("*").eq("is_published",true)),
  optionalQuery(c.from("website_settings").select("*"))
 ]);
 const sectionAliases={
  hero:["hero","home-hero"],
  trainer:["trainer","about","trainer-photos"],
  certifications:["certifications","certificates"],
  "trainer-journey":["trainer-journey","trainer-transformation"],
  "main-logo":["main-logo","logo"],
  favicon:["favicon"],
  testimonials:["testimonials","testimonial"]
 };
 const orderedMedia=(media||[]).slice().sort((a,b)=>(a.display_order??0)-(b.display_order??0));
 Object.entries(sectionAliases).forEach(([category,sections])=>{
  const items=orderedMedia.filter(x=>{
   const itemCategory=x.category||category;
   return itemCategory===category||sections.includes(x.section)||sections.includes(x.category);
  });
  if(!items.length)return;
  if(["hero","trainer","main-logo"].includes(category)){
   const names=sectionAliases[category];
   const nodes=names.flatMap(name=>Array.from(document.querySelectorAll(`[data-rw-media="${name}"]`)));
   if(nodes.length)nodes.forEach(n=>{n.src=url(items[0].storage_path);n.alt=items[0].title||n.alt});
   return;
  }
  if(category==="certifications"){
   const nodes=document.querySelectorAll('[data-rw-media="certificates"]');
   items.forEach((item,index)=>{if(nodes[index]){nodes[index].src=url(item.storage_path);nodes[index].alt=item.title||nodes[index].alt}});
   return;
  }
  if(category==="trainer-journey"){
   const carousel=document.querySelector("#journey .journey-carousel");
   if(carousel){
    if(typeof window.journeyAutoSlide==="number"){
     window.clearInterval(window.journeyAutoSlide);
     window.journeyAutoSlide=null;
    }
    if(typeof journeyAutoSlide==="number"){
     window.clearInterval(journeyAutoSlide);
     journeyAutoSlide=null;
    }
    if(typeof carousel._rwJourneyCleanup==="function")carousel._rwJourneyCleanup();
    carousel.classList.remove("rw-journey-grid");
    const slides=carousel.querySelector(".journey-slides");
    if(slides){
     carousel.querySelectorAll(".rw-expand-controls").forEach(controls=>controls.remove());
     slides.innerHTML=items.map((item,index)=>`<div class="journey-slide${index===0?" active":""}"><img src="${escapeMarkup(url(item.storage_path))}" alt="${escapeMarkup(item.title||"Rakesh fitness journey")}" loading="lazy"></div>`).join("");
     let currentIndex=0;
     let timer=null;
     const show=(index)=>{
      const journeyItems=Array.from(slides.querySelectorAll(".journey-slide"));
      if(!journeyItems.length)return;
      currentIndex=((index%journeyItems.length)+journeyItems.length)%journeyItems.length;
      journeyItems.forEach((slide,index)=>slide.classList.toggle("active",index===currentIndex));
      const counter=document.getElementById("journeyCounter");
      if(counter)counter.textContent=`${currentIndex+1} / ${journeyItems.length}`;
     };
     const start=()=>{
      if(timer!==null)window.clearInterval(timer);
      if(slides.querySelectorAll(".journey-slide").length>1){
       timer=window.setInterval(()=>show(currentIndex+1),5000);
      }
     };
     const previous=document.getElementById("journeyPrevious");
     const next=document.getElementById("journeyNext");
     const previousClone=previous?.cloneNode(true);
     const nextClone=next?.cloneNode(true);
     if(previous&&previousClone)previous.replaceWith(previousClone);
     if(next&&nextClone)next.replaceWith(nextClone);
     previousClone?.addEventListener("click",()=>{show(currentIndex-1);start();});
     nextClone?.addEventListener("click",()=>{show(currentIndex+1);start();});
     show(0);
     start();
     carousel._rwJourneyCleanup=()=>{
      if(timer!==null)window.clearInterval(timer);
      timer=null;
     };
    }
     }
   return;
  }
  if(category==="testimonials"){
   const box=document.querySelector("[data-rw-testimonials]");
   if(box){
    setupExpandableGrid(box,items,item=>`<img src="${escapeMarkup(url(item.storage_path))}" alt="${escapeMarkup(item.title||"Client testimonial")}" loading="lazy">`,"images");
   }
  }
 });
 (content||[]).forEach(x=>document.querySelectorAll(`[data-rw-content="${x.content_key}"]`).forEach(n=>n.textContent=x.content_value));
 (settings||[]).forEach(x=>document.querySelectorAll(`[data-rw-setting="${x.setting_key}"]`).forEach(n=>n.textContent=x.setting_value));
 const box=document.querySelector("[data-rw-videos]");
 if(box){
  const escapeText=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
   const descriptionMarkup=value=>{
    const full=String(value??"").trim();
    if(!full)return "";
    if(full.length<=20)return`<p class="rw-video-description">${escapeText(full)}</p>`;
    return`<p class="rw-video-description"><span class="rw-description-short">${escapeText(full.slice(0,20))}</span><span class="rw-description-full" hidden>${escapeText(full)}</span> <button type="button" class="rw-description-toggle" aria-expanded="false">Read More</button></p>`;
   };
  const detect=raw=>{
   try{
    const u=new URL(raw);
    const host=u.hostname.toLowerCase().replace(/^www\./,"").replace(/^m\./,"");
    if(host==="youtu.be"){
     const id=u.pathname.split("/").filter(Boolean)[0];return id?{type:"youtube",embed:`https://www.youtube.com/embed/${encodeURIComponent(id)}`}:null;
    }
    if(host==="youtube.com"||host.endsWith(".youtube.com")){
     let id=u.searchParams.get("v");const parts=u.pathname.split("/").filter(Boolean);
     if(!id&&(parts[0]==="shorts"||parts[0]==="embed"||parts[0]==="live"))id=parts[1];
     return id?{type:"youtube",short:parts[0]==="shorts",embed:`https://www.youtube.com/embed/${encodeURIComponent(id)}`}:null;
    }
    if(host==="instagram.com"){
     const parts=u.pathname.split("/").filter(Boolean);
     if(parts[0]==="reel"&&parts[1])return{type:"instagram",short:true,embed:`https://www.instagram.com/reel/${encodeURIComponent(parts[1])}/embed`,original:u.href};
     if((parts[0]==="p"||parts[0]==="tv")&&parts[1])return{type:"instagram",embed:`https://www.instagram.com/p/${encodeURIComponent(parts[1])}/embed`,original:u.href};
    }
   }catch(_){}
   return null;
  };
  const ordered=(videos||[]).slice().sort((a,b)=>{
   const aOrder=Number(a.display_order);
   const bOrder=Number(b.display_order);
   const ao=a.display_order==null||aOrder===0||aOrder<1?Number.MAX_SAFE_INTEGER:aOrder;
   const bo=b.display_order==null||bOrder===0||bOrder<1?Number.MAX_SAFE_INTEGER:bOrder;
   if(ao!==bo)return ao-bo;
   return String(a.created_at||"").localeCompare(String(b.created_at||""));
  });
  const rendered=ordered.map(x=>{
   const raw=x.video_url||x.url||"";const info=detect(raw);
   if(!info)return "";
   const description=descriptionMarkup(x.description||x.caption||"");
   if(info.type==="youtube")return`<article class="${info.short?"rw-video-short":""}"><h3>${escapeText(x.title||"Testimonial video")}</h3><div class="rw-video-frame ${info.short?"rw-video-portrait":"rw-video-landscape"}"><iframe src="${info.embed}" title="${escapeText(x.title||"Testimonial video")}" loading="lazy" allowfullscreen></iframe></div>${description}</article>`;
   return`<article class="${info.short?"rw-video-short":""}"><h3>${escapeText(x.title||"Instagram testimonial")}</h3><div class="rw-video-frame ${info.short?"rw-video-portrait":"rw-video-landscape"}"><iframe src="${info.embed}" title="${escapeText(x.title||"Instagram testimonial")}" loading="lazy"></iframe></div>${description}<p><a href="${escapeText(info.original)}" target="_blank" rel="noopener">View on Instagram</a></p></article>`;
  }).filter(Boolean);
  if(rendered.length)setupExpandableGrid(box,rendered,x=>x,"videos");
 }
}
load().catch(e=>console.error("RAWWAYFIT public content error:",e));
})();
