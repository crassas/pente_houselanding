
const galleryImages=["/images/gallery-01.webp","/images/gallery-02.webp","/images/gallery-03.webp","/images/gallery-04.webp","/images/gallery-05.webp","/images/gallery-06.webp","/images/gallery-07.webp","/images/gallery-08.webp","/images/gallery-09.webp","/images/gallery-10.webp","/images/gallery-11.webp","/images/gallery-12.webp","/images/gallery-13.webp","/images/gallery-14.webp","/images/gallery-15.webp","/images/gallery-16.webp","/images/gallery-17.webp","/images/gallery-18.webp","/images/gallery-19.webp","/images/gallery-20.webp","/images/gallery-21.webp","/images/gallery-22.webp","/images/gallery-23.webp","/images/gallery-24.webp","/images/gallery-25.webp"];

const intro=document.getElementById("intro");
const heroSection=document.querySelector("[data-depth-stage]");
let entered=false;
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobileEntry=window.matchMedia("(max-width: 900px), (pointer: coarse)").matches;
document.documentElement.classList.add("lock");
if(!reduceMotion){
  gsap.set("main",{opacity:.82,filter:"blur(7px)",scale:1.006,transformOrigin:"50% 18%"});
}
function unlockPage(){
  document.documentElement.classList.remove("lock");
  if(window.ScrollTrigger)ScrollTrigger.refresh();
  startHeroTitleCycle();
}
function enter(){
  if(entered)return;
  entered=true;
  if(reduceMotion){
    intro.remove();
    unlockPage();
    return;
  }
  const tl=gsap.timeline({onComplete:()=>{
    gsap.set("main",{clearProps:"filter,opacity,scale,transformOrigin"});
    intro.remove();
    unlockPage();
  }});
  tl.to(".intro-word",{scale:1.035,duration:.18,ease:"power1.out"})
    .to(".intro-word",{opacity:0,scale:1.055,filter:"blur(5px)",duration:.42,ease:"power2.inOut"},"+=.08")
    .to("#intro",{opacity:.18,filter:"blur(6px)",duration:.42,ease:"power2.out"},"-=.22")
    .to("main",{opacity:1,filter:"blur(0px)",scale:1,duration:.60,ease:"power2.out"},"-=.34")
    .to("#intro",{opacity:0,duration:.28,ease:"power1.out"},"-=.32");
}
if(reduceMotion){
  enter();
}else{
  ["wheel","touchstart","keydown","click"].forEach(ev=>intro.addEventListener(ev,enter,{once:true,passive:true}));
  setTimeout(enter,mobileEntry?1100:1350);
}

const menu=document.getElementById("menu"),mobileNav=document.getElementById("mobileNav");
function setMobileMenu(open){
  mobileNav.classList.toggle("open",open);
  menu.setAttribute("aria-expanded",String(open));
  menu.setAttribute("aria-label",open?"Fechar menu":"Abrir menu");
}
menu.addEventListener("click",e=>{e.stopPropagation();setMobileMenu(!mobileNav.classList.contains("open"))});
mobileNav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMobileMenu(false)));
document.addEventListener("click",e=>{
  if(mobileNav.classList.contains("open")&&!mobileNav.contains(e.target)&&e.target!==menu)setMobileMenu(false);
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")setMobileMenu(false)});

const videoLibrary=[
  {code:"Da_PDJnqJ7p",label:"Fade",source:"Pente House"},
  {code:"Da_OkRyq9kg",label:"Corte clássico",source:"Pente House"},
  {code:"DOQ9OXLiKMI",label:"Taper",source:"Pente House"},
  {code:"DOQ9FCxiOKR",label:"Buzz fade",source:"Pente House"},
  {code:"DOQ8-6SCMwX",label:"Caracóis",source:"Pente House"},
  {code:"DC_hZmyIBgN",label:"Transformação",source:"Pente House"},
  {code:"CpaSldAD3gy",label:"Corte em processo",source:"Pente House"},
  {code:"CmgYhhSDf8e",label:"Caracóis + acabamento",source:"Pente House"},
  {code:"CaqKp2voJmB",label:"Textura + fade",source:"Pente House"},
  {code:"CYeKZgDMO_m",label:"Transformação",source:"Pente House"},
  {code:"CViDkCvoowF",label:"Fade",source:"Pente House"},
  {code:"CTPyHeNokiS",label:"Barba + corte",source:"Pente House"},
  {code:"CS0EoMPIq-i",label:"Transformação",source:"Pente House"},
  {code:"CSKPYzJILXw",label:"Fade + textura",source:"Pente House"},
  {code:"Cvr77PLo5kW_01",label:"Corte e barba · antes",source:"Pente House"},
  {code:"Cvr77PLo5kW_02",label:"Corte e barba · resultado",source:"Pente House"}
]
const videoModal=document.getElementById("videoModal");
const videoList=document.getElementById("videoList");
const videoStage=document.getElementById("videoStage");
const openVideos=document.getElementById("openVideos");
const closeVideos=document.getElementById("closeVideos");

videoLibrary.forEach((item,index)=>{
  const btn=document.createElement("button");
  btn.type="button";
  btn.className="video-item";
  btn.innerHTML='<b>'+String(index+1).padStart(2,"0")+'</b><span>'+item.label+'<br>'+item.source+'</span><i>›</i>';
  btn.addEventListener("click",()=>playLibraryVideo(index));
  videoList.appendChild(btn);
});
let currentVideoIndex=-1;
let videoQueue=[];
function nextRandomVideo(){
  if(!videoQueue.length){
    videoQueue=videoLibrary.map((_,i)=>i).filter(i=>i!==currentVideoIndex);
    for(let i=videoQueue.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [videoQueue[i],videoQueue[j]]=[videoQueue[j],videoQueue[i]];
    }
  }
  return videoQueue.shift();
}
function playLibraryVideo(index,{muted=false,automatic=false}={}){
  currentVideoIndex=index;
  videoQueue=videoQueue.filter(i=>i!==index);
  const item=videoLibrary[index];
  videoStage.querySelector("video")?.pause();
  videoStage.classList.remove("video-ready");
  [...videoList.children].forEach((el,i)=>el.classList.toggle("active",i===index));
  const player=document.createElement("video");
  player.controls=true;
  player.muted=muted;
  player.playsInline=true;
  player.preload="metadata";
  player.poster="/media/reels/"+item.code+".jpg";
  player.src="/media/reels/"+item.code+".mp4";
  player.setAttribute("aria-label",item.label+" — Pente House");
  player.addEventListener("loadedmetadata",()=>videoStage.classList.add("video-ready"),{once:true});
  player.addEventListener("error",()=>{
    if(!player.isConnected)return;
    const message=document.createElement("p");
    message.className="video-stage-empty";
    message.textContent="Não foi possível carregar o vídeo. Volta a selecioná-lo para tentar novamente.";
    videoStage.replaceChildren(message);
  },{once:true});
  player.addEventListener("ended",()=>{
    if(player.isConnected)playLibraryVideo(nextRandomVideo(),{muted:player.muted,automatic:true});
  },{once:true});
  videoStage.replaceChildren(player);
  player.play().catch(()=>{});
  videoStage.closest(".video-stage")?.scrollTo({top:0,behavior:"auto"});
}
function openVideoLibrary(index){
  videoModal.classList.add("open");
  videoModal.setAttribute("aria-hidden","false");
  document.documentElement.classList.add("lock");
  playLibraryVideo(Number.isInteger(index)?index:nextRandomVideo());
}
function closeVideoLibrary(){
  videoStage.querySelector("video")?.pause();
  videoModal.classList.remove("open");
  videoModal.setAttribute("aria-hidden","true");
  videoStage.innerHTML='<div class="video-stage-empty">ESCOLHE UM VÍDEO<br>PARA VER O TRABALHO</div>';
  document.documentElement.classList.remove("lock");
}
openVideos?.addEventListener("click",()=>openVideoLibrary());
closeVideos?.addEventListener("click",closeVideoLibrary);
videoModal?.addEventListener("click",e=>{if(e.target===videoModal)closeVideoLibrary()});
document.querySelectorAll(".video-teaser").forEach(btn=>btn.addEventListener("click",()=>openVideoLibrary(Number(btn.dataset.videoIndex))));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&videoModal?.classList.contains("open"))closeVideoLibrary()});

const grenhaVideos=[
  {code:"DPFGBodDJqU",label:"Processo"},
  {code:"DPHpCGqiIrh",label:"Resultado"},
  {code:"DPUUDg1iFr8",label:"Transformação"},
  {code:"DQklNBaiLWh",label:"Design"}
];
const grenhaModal=document.getElementById("grenhaModal");
const grenhaStage=document.getElementById("grenhaStage");
const grenhaVideoTitle=document.getElementById("grenhaVideoTitle");
const closeGrenhaVideos=document.getElementById("closeGrenhaVideos");
let grenhaQueue=[];
function playGrenhaVideo(index,{muted=false}={}){
  const item=grenhaVideos[index];
  if(!item)return;
  grenhaStage.querySelector("video")?.pause();
  grenhaQueue=grenhaQueue.filter(i=>i!==index);
  grenhaVideoTitle.textContent="GRENHA";
  document.querySelectorAll("[data-grenha-switch]").forEach(btn=>{
    const active=Number(btn.dataset.grenhaSwitch)===index;
    btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));
  });
  const player=document.createElement("video");
  player.controls=true;player.playsInline=true;player.muted=muted;player.preload="metadata";
  player.poster="/media/grenha/"+item.code+".jpg";
  player.src="/media/grenha/"+item.code+".mp4";
  player.setAttribute("aria-label",item.label+" — Grenha");
  player.addEventListener("error",()=>{
    if(!player.isConnected)return;
    const message=document.createElement("p");message.className="grenha-modal-empty";
    message.textContent="Não foi possível carregar o vídeo. Seleciona-o novamente para tentar outra vez.";
    grenhaStage.replaceChildren(message);
  },{once:true});
  player.addEventListener("ended",()=>{
    if(!player.isConnected||!grenhaModal.open)return;
    if(!grenhaQueue.length)grenhaQueue=grenhaVideos.map((_,i)=>i).filter(i=>i!==index);
    const next=grenhaQueue.splice(Math.floor(Math.random()*grenhaQueue.length),1)[0];
    playGrenhaVideo(next,{muted:player.muted});
  },{once:true});
  grenhaStage.replaceChildren(player);player.play().catch(()=>{});
}
function openGrenhaVideo(index){
  document.querySelectorAll("video").forEach(player=>{if(!player.muted)player.pause()});
  grenhaModal.showModal();
  grenhaModal.setAttribute("aria-hidden","false");
  document.documentElement.classList.add("lock");
  playGrenhaVideo(index);
}
function closeGrenhaVideo(){
  grenhaStage.querySelector("video")?.pause();
  grenhaModal.close();grenhaModal.setAttribute("aria-hidden","true");
  grenhaStage.replaceChildren();
  document.documentElement.classList.remove("lock");
}
document.querySelectorAll("[data-grenha-video]").forEach(btn=>btn.addEventListener("click",()=>openGrenhaVideo(Number(btn.dataset.grenhaVideo))));
document.querySelectorAll("[data-grenha-switch]").forEach(btn=>btn.addEventListener("click",()=>playGrenhaVideo(Number(btn.dataset.grenhaSwitch))));
closeGrenhaVideos?.addEventListener("click",closeGrenhaVideo);
grenhaModal?.addEventListener("click",e=>{if(e.target===grenhaModal)closeGrenhaVideo()});
grenhaModal?.addEventListener("cancel",e=>{e.preventDefault();closeGrenhaVideo()});

const track=document.getElementById("track");
document.getElementById("prev").addEventListener("click",()=>track.scrollBy({left:-Math.min(track.clientWidth*.78,700),behavior:"smooth"}));
document.getElementById("next").addEventListener("click",()=>track.scrollBy({left:Math.min(track.clientWidth*.78,700),behavior:"smooth"}));

const galleryDialog=document.getElementById("galleryDialog"),allGrid=document.getElementById("allGrid");
allGrid.innerHTML=galleryImages.map(src=>'<img src="'+src+'" alt="Trabalho Pente House" loading="lazy">').join("");
document.getElementById("allPhotos").addEventListener("click",()=>{window.location.href="/galeria/"});
document.querySelector('[data-close="gallery"]').addEventListener("click",()=>galleryDialog.close());
galleryDialog.addEventListener("click",e=>{if(e.target===galleryDialog)galleryDialog.close()});


const videoDialog=document.getElementById("videoDialog"),tourFull=document.getElementById("tourFull"),tourPreviewVideo=document.getElementById("aboutVideoPreview");
function openTourVideo(){if(tourPreviewVideo)tourPreviewVideo.pause();videoDialog.showModal();window.PentehouseProgressive.hydrate(tourFull);tourFull.currentTime=0;tourFull.play().catch(()=>{})}
function closeTourVideo(){tourFull.pause();videoDialog.close();window.PentehouseProgressive.refresh()}
document.getElementById("aboutVideoPreview").addEventListener("click",openTourVideo);
document.querySelector('[data-close="video"]').addEventListener("click",closeTourVideo);
videoDialog.addEventListener("click",e=>{if(e.target===videoDialog)closeTourVideo()});
videoDialog.addEventListener("close",()=>{tourFull.pause();window.PentehouseProgressive.refresh()});

const bookingDialog=document.getElementById("bookingDialog"),
  selected=document.getElementById("selectedBarber"),
  selectedPhone=document.getElementById("selectedPhone"),
  bookingBarber=document.getElementById("bookingBarber"),
  bookingName=document.getElementById("bookingName"),
  bookingPhone=document.getElementById("bookingPhone"),
  bookingService=document.getElementById("bookingService"),
  bookingDate=document.getElementById("bookingDate"),
  bookingDateError=document.getElementById("bookingDateError"),
  bookingTime=document.getElementById("bookingTime"),
  bookingTerms=document.getElementById("bookingTerms"),
  bookingSubmit=document.getElementById("bookingSubmit");

const barberContacts={
  "Qualquer barbeiro":"+351 916 605 673",
  "Rascal":"+351 910 079 539",
  "Grenha":"+351 919 779 208",
  "Bruno Waya":"+351 916 605 673"
};
function syncSelectedBarber(name){
  const phone=barberContacts[name]||"";
  selected.textContent=name||"Escolher";
  if(phone){
    selectedPhone.textContent=phone;
    selectedPhone.href="tel:"+phone.replace(/\D/g,"");
    selectedPhone.hidden=false;
  }else{
    selectedPhone.hidden=true;
    selectedPhone.removeAttribute("href");
    selectedPhone.textContent="";
  }
}

bookingBarber.addEventListener("change",()=>{
  syncSelectedBarber(bookingBarber.value);
  populateBookingTimes();
});

function lisbonDateISO(offsetDays=0){
  const now=new Date(Date.now()+offsetDays*86400000);
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Lisbon",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
  const get=t=>parts.find(p=>p.type===t)?.value||"";
  return get("year")+"-"+get("month")+"-"+get("day");
}
function setBookingDateBounds(){
  bookingDate.min=lisbonDateISO(0);
  bookingDate.max=lisbonDateISO(180);
}
function bookingDateConflict(){
  if(!bookingDate.value)return "";
  if(bookingDate.validity.rangeUnderflow||bookingDate.validity.rangeOverflow)return "Escolhe uma data até 180 dias a contar de hoje.";
  const day=new Date(bookingDate.value+"T12:00:00").getDay();
  if(day===0)return "A barbearia está fechada ao domingo. Escolhe outra data.";
  if(day===2&&bookingBarber.value==="Grenha")return "O Grenha está de folga à terça-feira. Escolhe outra data ou outro barbeiro.";
  return "";
}
function populateBookingTimes(){
  bookingDate.setCustomValidity("");
  bookingDate.removeAttribute("aria-invalid");
  bookingDate.classList.remove("field-error");
  bookingDateError.textContent="";
  const current=bookingTime.value;
  bookingTime.innerHTML='<option value="">Sem preferência de hora</option>';
  if(!bookingDate.value||!bookingDate.validity.valid||bookingDateConflict())return;
  const day=new Date(bookingDate.value+"T12:00:00").getDay();
  const close=day===6?18:20;
  for(let h=10;h<close;h++){
    for(const m of [0,30]){
      const value=String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");
      bookingTime.insertAdjacentHTML("beforeend",'<option value="'+value+'">'+value+'</option>');
    }
  }
  if([...bookingTime.options].some(o=>o.value===current))bookingTime.value=current;
}
bookingDate.addEventListener("change",populateBookingTimes);

const serviceChoices=[...document.querySelectorAll(".service-choice")];
const selectedServiceLine=document.getElementById("selectedServiceLine");
const flowSteps=[...document.querySelectorAll("[data-flow-step]")];
let selectedServiceValue="";

let bookingReturnFocus;

function openBookingDialog(name,trigger){
  bookingReturnFocus=trigger;
  const safeName=barberContacts[name]?name:"Qualquer barbeiro";
  bookingBarber.value=safeName;
  bookingService.value=selectedServiceValue;
  syncSelectedBarber(safeName);
  setBookingDateBounds();
  populateBookingTimes();
  setFlowStage("reserve");
  bookingDialog.classList.add("open");
  bookingDialog.setAttribute("aria-hidden","false");
  document.documentElement.classList.add("booking-open");
  const bookingPanel=bookingDialog.querySelector(".booking-dialog");
  if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    gsap.fromTo(bookingPanel,{scale:.965,y:14},{scale:1,y:0,duration:.34,ease:"back.out(1.35)"});
    gsap.fromTo(bookingPanel.querySelectorAll(".signal,label,#bookingSubmit"),{x:-10,opacity:0},{x:0,opacity:1,duration:.3,stagger:.045,ease:"power2.out"});
  }
  setTimeout(()=>{
    if(bookingDialog.classList.contains("open")&&!bookingDialog.contains(document.activeElement)){
      bookingBarber.focus({preventScroll:true});
    }
  },80);
}
function setFlowStage(stage){
  const order=["service","barber","reserve"];
  const activeIndex=order.indexOf(stage);
  flowSteps.forEach(step=>{
    const idx=order.indexOf(step.dataset.flowStep);
    step.classList.toggle("active",idx===activeIndex);
    step.classList.toggle("done",idx<activeIndex);
  });
}

function selectService(value,scrollToBarber=true){
  if(!value)return;
  selectedServiceValue=value;
  bookingService.value=value;
  serviceChoices.forEach(card=>{
    const active=card.dataset.service===value;
    card.classList.toggle("selected",active);
    card.setAttribute("aria-pressed",String(active));
  });
  selectedServiceLine.textContent="✓ "+value.toUpperCase();
  selectedServiceLine.classList.add("ready");
  setFlowStage("barber");
  if(scrollToBarber){
    const chosen=serviceChoices.find(card=>card.dataset.service===value);
    if(chosen&&!reduceMotion)gsap.fromTo(chosen,{scale:.97},{scale:1,duration:.38,ease:"back.out(1.8)"});
    setTimeout(()=>document.getElementById("marcar").scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"center"}),170);
  }
}

serviceChoices.forEach(card=>{
  card.addEventListener("click",()=>selectService(card.dataset.service));
  card.addEventListener("keydown",e=>{
    if(e.key==="Enter"||e.key===" "){e.preventDefault();selectService(card.dataset.service)}
  });
});

bookingService.addEventListener("change",()=>{
  if(bookingService.value)selectService(bookingService.value,false);
});

document.querySelectorAll(".start-booking").forEach(btn=>btn.addEventListener("click",()=>{
  const firstService=document.querySelector(".service-choice");
  (firstService||document.getElementById("precos")).scrollIntoView({
    behavior:reduceMotion?"auto":"smooth",
    block:"center",
    inline:"nearest"
  });
  setFlowStage("service");
  if(firstService&&!reduceMotion){
    gsap.fromTo(firstService,{scale:.985},{scale:1,duration:.38,ease:"back.out(1.5)"});
  }
}));

document.querySelectorAll(".book").forEach(btn=>btn.addEventListener("click",()=>{
  if(!selectedServiceValue){
    document.getElementById("precos").scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"start"});
    setFlowStage("service");
    const grid=document.querySelector(".price-grid");
    if(grid&&!reduceMotion)gsap.fromTo(grid,{x:-5},{x:0,duration:.42,ease:"elastic.out(1,.35)"});
    return;
  }
  const name=btn.dataset.barber||"";
  openBookingDialog(name,btn);
}));

function markBookingError(el){
  el.classList.add("field-error");
  if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    gsap.fromTo(el,{x:-5},{x:0,duration:.32,ease:"elastic.out(1,.35)"});
  }
  el.focus();
}

[bookingBarber,bookingName,bookingPhone,bookingService,bookingDate,bookingTime,bookingTerms].forEach(el=>{
  el.addEventListener("input",()=>el.classList.remove("field-error"));
  el.addEventListener("change",()=>el.classList.remove("field-error"));
});

bookingSubmit.addEventListener("click",()=>{
  const barber=bookingBarber.value;
  const name=bookingName.value.trim();
  const phone=bookingPhone.value.trim();
  const service=bookingService.value;
  const preferredDate=bookingDate.value;
  const preferredTime=bookingTime.value;

  if(!barber){markBookingError(bookingBarber);return}
  bookingDate.setCustomValidity(bookingDateConflict());
  if(!bookingDate.validity.valid){
    bookingDate.setAttribute("aria-invalid","true");
    bookingDateError.textContent=bookingDate.validationMessage;
    markBookingError(bookingDate);
    return;
  }
  if(!name){markBookingError(bookingName);return}
  if(!phone){markBookingError(bookingPhone);return}
  if(!service){markBookingError(bookingService);return}
  if(!bookingTerms.checked){markBookingError(bookingTerms);return}

  const barberPhone=(barberContacts[barber]||"").replace(/\D/g,"");
  if(!barberPhone)return;

  const message=[
    "Olá "+barber+", quero marcar na Pente House.",
    "",
    "Nome: "+name,
    "Telemóvel: "+phone,
    "Serviço: "+service,
    ...(preferredDate?["Data preferida: "+preferredDate]:[]),
    ...(preferredTime?["Hora preferida: "+preferredTime]:[]),
    "",
    "Confirmem, por favor, se existe disponibilidade para este pedido.",
    "Pago na barbearia.",
    "Li e aceito as condições da marcação. Nas marcações de tarde, aviso até 6 horas antes para cancelar ou reagendar. Nas marcações de manhã, aviso até às 20h00 do dia anterior."
  ].join("\n");

  const url="https://wa.me/"+barberPhone+"?text="+encodeURIComponent(message);
  bookingSubmit.disabled=true;
  const previousLabel=bookingSubmit.innerHTML;
  bookingSubmit.innerHTML='A ABRIR WHATSAPP <span>›</span>';
  setTimeout(()=>{
    bookingSubmit.disabled=false;
    bookingSubmit.innerHTML=previousLabel;
  },1800);
  window.location.href=url;
});

function closeBooking(){
  if(!bookingDialog.classList.contains("open"))return;
  bookingDialog.classList.remove("open");
  document.documentElement.classList.remove("booking-open");
  bookingReturnFocus?.focus({preventScroll:true});
  bookingReturnFocus=null;
  bookingDialog.setAttribute("aria-hidden","true");
}
document.querySelector('[data-close="booking"]').addEventListener("click",closeBooking);
bookingDialog.addEventListener("click",e=>{if(e.target===bookingDialog)closeBooking()});
document.addEventListener("keydown",event=>{
  if(!bookingDialog.classList.contains("open"))return;
  if(event.key==="Escape"){
    event.preventDefault();
    closeBooking();
    return;
  }
  if(event.key!=="Tab")return;
  const targets=[...bookingDialog.querySelectorAll("a[href],button,input,select,textarea,[tabindex]")]
    .filter(node=>node.tabIndex>=0&&!node.matches(":disabled")&&node.getClientRects().length);
  if(!targets.length)return;
  const active=document.activeElement;
  const first=targets[0],last=targets.at(-1);
  if(!targets.includes(active)||(event.shiftKey?active===first:active===last)){
    event.preventDefault();
    (event.shiftKey?last:first).focus();
  }
});


function lisbonBusinessState(){
  try{
    const parts=new Intl.DateTimeFormat("en-GB",{
      timeZone:"Europe/Lisbon",weekday:"short",hour:"2-digit",minute:"2-digit",hour12:false
    }).formatToParts(new Date());
    const get=type=>parts.find(p=>p.type===type)?.value||"";
    const day=get("weekday");
    const hour=Number(get("hour"));
    const minute=Number(get("minute"));
    const minutes=hour*60+minute;
    const isSunday=day==="Sun";
    const isSaturday=day==="Sat";
    const isWeekday=["Mon","Tue","Wed","Thu","Fri"].includes(day);
    const isOpen=(isWeekday&&minutes>=600&&minutes<1200)||(isSaturday&&minutes>=600&&minutes<1080);
    return {day,isSunday,isSaturday,isOpen};
  }catch{
    return {day:"",isSunday:false,isSaturday:false,isOpen:false};
  }
}
function lisbonOpenNow(){
  return lisbonBusinessState().isOpen;
}

function startHeroTitleCycle(){
  if(startHeroTitleCycle.started||reduceMotion)return;
  const title=document.querySelector(".arcade-title");
  const lines=title?[...title.querySelectorAll(".arcade-line")]:[];
  if(lines.length!==2)return;
  startHeroTitleCycle.started=true;

  const brandCycle=[
    "ATITUDE",
    "PENTE HOUSE",
    "STAY CLEAN",
    "BEM-VINDOS",
    "WELCOME",
    "RESERVA JÁ",
    "BOOK NOW",
    "RASCAL",
    "GRENHA",
    "BRUNO WAYA"
  ];

  const scheduleCycle=[
    ["DOMINGO","FECHADO"],
    ["SUNDAYS","WE'RE CLOSED"],
    ["SÁBADO","ABERTO ATÉ 18H"],
    ["SATURDAY","OPEN UNTIL 6 PM"],
    ["FERIADOS","ATÉ ÀS 19H"],
    ["HOLIDAYS","UNTIL 7 PM"]
  ];

  let lastBrandText="STAY CLEAN";
  let lastScheduleKey="";
  let lastWasSchedule=false;
  let turnsSinceSchedule=3;

  const pickMain=()=>{
    const shouldShowSchedule=!lastWasSchedule&&(turnsSinceSchedule>=4||Math.random()<.32);

    if(shouldShowSchedule){
      let candidates=scheduleCycle.filter(words=>words.join("|")!==lastScheduleKey);
      const words=candidates[Math.floor(Math.random()*candidates.length)];
      lastScheduleKey=words.join("|");
      lastWasSchedule=true;
      turnsSinceSchedule=0;
      return words;
    }

    let candidates=brandCycle.filter(text=>text!==lastBrandText);
    const value=candidates[Math.floor(Math.random()*candidates.length)];
    lastBrandText=value;
    lastWasSchedule=false;
    turnsSinceSchedule+=1;
    return [value,""];
  };

  const charsFor=word=>[...word].map((char,index)=>{
    const span=document.createElement("span");
    span.className="hero-letter";
    span.textContent=char===" "?"\u00A0":char;
    span.dataset.i=String(index);
    return span;
  });

  const makeLayer=(word,className)=>{
    const layer=document.createElement("span");
    layer.className="hero-word-layer "+className;
    charsFor(word).forEach(char=>layer.appendChild(char));
    return layer;
  };

  const setTitleMode=(words)=>{
    title.classList.add("is-message");
    title.classList.remove("is-long-message");
    title.classList.toggle("has-second-line",Boolean(words[1]));
    title.setAttribute("aria-label",words.filter(Boolean).join(" "));
  };

  const renderStatic=(words)=>{
    setTitleMode(words);
    lines.forEach((line,i)=>{
      line.replaceChildren(makeLayer(words[i]||"","hero-word-current"));
    });
  };

  const transitionTo=(words)=>{
    const tl=gsap.timeline();

    // Evita sobreposição de duas palavras durante a troca:
    // primeiro desaparece totalmente a mensagem atual,
    // depois troca o conteúdo e só então mostra a seguinte.
    tl.to(lines,{
      opacity:0,
      y:4,
      filter:"blur(3px)",
      duration:.34,
      ease:"power2.in",
      stagger:.02
    });

    tl.call(()=>{
      setTitleMode(words);
      lines.forEach((line,i)=>{
        line.replaceChildren(makeLayer(words[i]||"","hero-word-current"));
      });
    });

    tl.set(lines,{y:-4,filter:"blur(3px)"});

    tl.to(lines,{
      opacity:1,
      y:0,
      filter:"blur(0px)",
      duration:.46,
      ease:"power2.out",
      stagger:.02
    });

    tl.call(()=>gsap.set(lines,{clearProps:"opacity,transform,filter"}));

    return tl;
  };

  let titleTimer, titleTransition;
  const isPaused=()=>heroSection.classList.contains("is-depth-paused");
  function scheduleTitle(words,delay,done){
    titleTimer=setTimeout(()=>{
      if(!isPaused()){
        titleTransition=transitionTo(words()).eventCallback("onComplete",done);
      }
    },delay);
  }
  const runRandom=()=>scheduleTitle(pickMain,2100,runRandom);
  function resetTitle(){
    clearTimeout(titleTimer);
    titleTransition?.kill();
    gsap.set(lines,{clearProps:"opacity,transform,filter"});
    renderStatic(["ATITUDE",""]);
    if(isPaused())return;

    // Keep the opening sequence used by the site.
    scheduleTitle(()=>["PENTE HOUSE",""],2400,()=>
      scheduleTitle(()=>["STAY CLEAN",""],2200,runRandom));
  }
  heroSection.addEventListener("hero-motion-change",resetTitle);
  resetTitle();
}
const heroFeatureItems=[...document.querySelectorAll(".hero-features .feature")];
const barberCards=[...document.querySelectorAll(".barber")];
let heroFeatureIndex=0,barberIndex=0;
function rotateArcadeFocus(items,index){
  items.forEach((el,i)=>el.classList.toggle("arcade-focus",i===index));
}
if(!reduceMotion){
  if(heroFeatureItems.length){
    rotateArcadeFocus(heroFeatureItems,heroFeatureIndex);
    setInterval(()=>{
      if(heroSection.classList.contains("is-depth-paused"))return;
      heroFeatureIndex=(heroFeatureIndex+1)%heroFeatureItems.length;
      rotateArcadeFocus(heroFeatureItems,heroFeatureIndex);
    },1450);
  }
  if(barberCards.length){
    rotateArcadeFocus(barberCards,barberIndex);
    setInterval(()=>{barberIndex=(barberIndex+1)%barberCards.length;rotateArcadeFocus(barberCards,barberIndex)},1900);
  }
}

gsap.registerPlugin(ScrollTrigger);
// First-entry scroll reveals are handled by progressive-media.js.

if(!reduceMotion){
  const motionGroups=[
    [...document.querySelectorAll(".price-item")],
    [...document.querySelectorAll(".gallery-card")],
    [...document.querySelectorAll(".local-card")]
  ].filter(group=>group.length);
  const motionIndexes=motionGroups.map(()=>0);
  motionGroups.forEach((group,g)=>{
    group[0]?.classList.add("motion-active");
    setInterval(()=>{
      group[motionIndexes[g]]?.classList.remove("motion-active");
      motionIndexes[g]=(motionIndexes[g]+1)%group.length;
      group[motionIndexes[g]]?.classList.add("motion-active");
    },g===1?2100:2600+(g*350));
  });

  const aboutVideo=document.querySelector(".about-video");
  if(aboutVideo){
    gsap.fromTo(aboutVideo,{scale:1.015},{scale:1.055,ease:"none",
      scrollTrigger:{trigger:".about",start:"top bottom",end:"bottom top",scrub:.9}
    });
  }
}

let galleryAutoTimer=null, galleryVisible=false;
function galleryStep(){
  const firstCard=track.querySelector(".gallery-card");
  if(!firstCard)return;
  const styles=getComputedStyle(track);
  const gap=parseFloat(styles.columnGap||styles.gap)||12;
  const step=firstCard.getBoundingClientRect().width+gap;
  const max=Math.max(0,track.scrollWidth-track.clientWidth);
  if(max<8)return;
  if(track.scrollLeft>=max-step*.55){
    track.scrollTo({left:0,behavior:"smooth"});
  }else{
    track.scrollBy({left:step,behavior:"smooth"});
  }
}
function startGalleryAuto(){
  if(reduceMotion||!galleryVisible||document.hidden||galleryAutoTimer)return;
  galleryAutoTimer=setInterval(galleryStep,3900);
}
function stopGalleryAuto(){
  if(galleryAutoTimer){clearInterval(galleryAutoTimer);galleryAutoTimer=null}
}
window.PentehouseProgressive.watchVisibility(track,inView=>{
  galleryVisible=inView;
  if(inView)startGalleryAuto();else stopGalleryAuto();
},{threshold:.2});
track.addEventListener("pointerenter",stopGalleryAuto);
track.addEventListener("pointerleave",startGalleryAuto);
track.addEventListener("touchstart",stopGalleryAuto,{passive:true});
track.addEventListener("touchend",()=>setTimeout(startGalleryAuto,1800),{passive:true});
document.addEventListener("visibilitychange",()=>document.hidden?stopGalleryAuto():startGalleryAuto);
