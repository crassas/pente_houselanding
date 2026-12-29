// Shared by the two home pages. The booking stays in this tab until the visitor sends it.
(() => {
  "use strict";
  const english=document.documentElement.lang==="en";
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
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

  // No cookies, storage, visitor identifiers or booking field contents.
  function countAction(action){
    if(location.hostname!=="pentehouse.pt"||navigator.globalPrivacyControl||navigator.doNotTrack==="1")return;
    try{
      fetch("/api/acoes",{method:"POST",body:action+":"+(english?"en":"pt"),
        keepalive:true,credentials:"omit",referrerPolicy:"no-referrer"}).catch(()=>{});
    }catch{} // Booking is independent of analytics.
  }
  // Anonymous request reference: sent only in the WhatsApp message, never in analytics.
  const linkRefs=new WeakMap();
  let formRef="";
  function newReference(){
    try{
      const data=crypto.getRandomValues(new Uint8Array(8));
      return "PH-"+Array.from(data,x=>x.toString(16).padStart(2,"0")).join("").toUpperCase();
    }catch{return ""}
  }
  function appendReference(message,ref){
    return ref?message+"\n\n"+(english?"Request reference: ":"Referência do pedido: ")+ref:message;
  }
  function markWhatsAppLink(link){
    try{
      const url=new URL(link.href);
      if(url.origin!=="https://wa.me")return;
      let ref=linkRefs.get(link);
      if(!ref){ref=newReference();if(ref)linkRefs.set(link,ref)}
      if(!ref)return;
      const message=(url.searchParams.get("text")||"").replace(/\n\n(?:Request reference|Referência do pedido): PH-[0-9A-F]{16}$/,"");
      url.searchParams.set("text",appendReference(message,ref));
      link.href=url.href;
    }catch{} // A failed reference must not prevent contact.
  }
  for(const field of [bookingBarber,bookingName,bookingPhone,bookingService,bookingDate,bookingTime]){
    field.addEventListener("input",()=>{formRef=""});
    field.addEventListener("change",()=>{formRef=""});
  }
  let inProgress=false,forwarded=false,away=false,returnCounted=false;
  function start(action){
    if(!bookingDialog.open)forwarded=false;
    inProgress=true;
    countAction(action);
  }
  document.addEventListener("click",event=>{
    const link=event.target.closest("a,button");
    if(!link)return;
    if(link.matches('a[href^="https://wa.me/"]')){markWhatsAppLink(link);countAction("vagas");}
    else if(link.matches('a[href^="tel:"]'))countAction("telefone");
    else if(link.matches('a[href^="/galeria/"],a[href="#galeria"]'))countAction("galeria");
    else if(link.matches('.start-booking,.btn[href="#marcar"],.top-cta,#depois-cadeira .btn[href="#precos"],.mobile-booking-sticky a[href="#precos"],.mobile-nav a[href="#contactos"] + a:is([href="#precos"],[href="#marcar"]),.mobile-booking-sticky a[href="#marcar"]'))start("reservar");
  },true);
  window.addEventListener("pagehide",()=>{
    if(forwarded)away=true;
    else if(inProgress){countAction("saida");inProgress=false}
  });
  function onReturn(){
    if(!document.hidden&&away&&forwarded&&!returnCounted){
      returnCounted=true;
      away=false;
      countAction("regresso");
    }
  }
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden&&forwarded)away=true;
    else onReturn();
  });
  window.addEventListener("pageshow",onReturn);

  const barberButtons=[...document.querySelectorAll(".book")];
  const barberContacts=new Map(barberButtons.map(button=>[button.dataset.barber,button.dataset.phone]));
  const serviceChoices=[...document.querySelectorAll(".service-choice")];
  const serviceHint=document.getElementById("serviceHint");
  const initialHint=serviceHint.textContent;
  const selectedServiceLine=document.getElementById("selectedServiceLine");
  const servicePlaceholder=selectedServiceLine.textContent;
  const steps=[...document.querySelectorAll("[data-flow-step]")];
  const panel=bookingDialog.querySelector(".booking-dialog");
  const closeButton=bookingDialog.querySelector('[data-close="booking"]');
  let pendingBarber="";
  let opener=null;

  function syncBarber(){
    const name=bookingBarber.value;
    const phone=barberContacts.get(name);
    selected.textContent=name||(english?"Choose":"Escolher");
    selectedPhone.textContent=phone||"";
    selectedPhone.hidden=!phone;
    if(phone)selectedPhone.href="tel:+"+phone.replace(/\D/g,"");
    else selectedPhone.removeAttribute("href");
    populateBookingTimes();
  }
  bookingBarber.addEventListener("change",syncBarber);

  const lisbonCalendar=new Intl.DateTimeFormat("en-CA",{
    timeZone:"Europe/Lisbon",year:"numeric",month:"2-digit",day:"2-digit"
  });
  const dayMs=86400000;
  const rascalFirstSaturdayOff=Date.parse("2026-12-26");
  const weekday=iso=>new Date(iso).getUTCDay();
  function lisbonDateISO(){
    const parts=lisbonCalendar.formatToParts(new Date());
    return ["year","month","day"].map(type=>parts.find(p=>p.type===type).value).join("-");
  }
  // ISO calendar dates at UTC midnight keep the fortnight stable across DST.
  function isOff(name,iso){
    if(name==="Grenha")return weekday(iso)===2;
    // Christmas week: Bruno Waya works on Wednesday, 23 December 2026.
    if(name==="Bruno Waya")return iso!=="2026-12-23"&&weekday(iso)===3;
    if(name==="Rascal")return (Date.parse(iso)-rascalFirstSaturdayOff)%(14*dayMs)===0;
    return false;
  }

  let today="";
  function refreshDay(){
    const date=lisbonDateISO();
    if(today===date)return;
    today=date;
    bookingDate.min=today;
    bookingDate.max=new Date(Date.parse(today)+180*dayMs).toISOString().slice(0,10);
    for(const button of barberButtons){
      const card=button.closest(".barber");
      if(!card)continue;
      const name=button.dataset.barber;
      const off=isOff(name,today);
      card.classList.toggle("is-off",off);
      button.disabled=off;
      button.textContent=off?(english?"OFF TODAY":"DE FOLGA"):(english?"CHOOSE":"ESCOLHER");
      button.setAttribute("aria-label",off
        ?name+(english?" is off today":" está de folga hoje")
        :(english?"Choose ":"Escolher ")+name);
    }
    if(isOff(pendingBarber,today)){
      pendingBarber="";
      bookingBarber.value="";
      serviceHint.textContent=initialHint;
      showStep("barber");
    }
    populateBookingTimes();
  }

  function bookingDateConflict(){
    if(bookingDate.validity.rangeUnderflow||bookingDate.validity.rangeOverflow)
      return english?"Choose a date between today and 180 days from today.":"Escolhe uma data até 180 dias a contar de hoje.";
    if(bookingDate.value&&weekday(bookingDate.value)===0)
      return english?"The shop is closed on Sundays. Choose a different date.":"A barbearia está fechada ao domingo. Escolhe outra data.";
    const name=bookingBarber.value;
    if(isOff(name,bookingDate.value||today))
      return english?name+" is off that day. Choose another date or barber.":"O "+name+" está de folga nesse dia. Escolhe outra data ou outro barbeiro.";
    return "";
  }
  function populateBookingTimes(){
    const date=bookingDate.value||today;
    for(const option of bookingBarber.options){
      const off=isOff(option.value,date);
      if(option.disabled===off)continue;
      option.disabled=off;
      option.textContent=option.value+(off?(english?" · Off":" · De folga"):"");
    }
    const conflict=bookingDateConflict();
    bookingDate.setCustomValidity(conflict);
    bookingDate.setAttribute("aria-invalid",String(!!conflict));
    bookingDate.classList.toggle("field-error",!!conflict);
    bookingDateError.textContent=conflict;
    const current=bookingTime.value;
    bookingTime.options.length=1;
    if(!bookingDate.value||!bookingDate.validity.valid)return;
    const day=weekday(bookingDate.value);
    const close=day===6?18:20;
    for(let h=10;h<close;h++){
      for(const m of [0,30]){
        const value=String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");
        bookingTime.insertAdjacentHTML("beforeend",'<option value="'+value+'">'+value+'</option>');
      }
    }
    if([...bookingTime.options].some(o=>o.value===current))bookingTime.value=current;
  }
  bookingDate.addEventListener("input",populateBookingTimes);
  bookingDate.addEventListener("change",populateBookingTimes);

  // Late font swaps and the intro can move anchors underneath the fixed header.
  // Correct only a nearby landing point, never a visitor’s subsequent scroll.
  let settling;
  function alignAfterLayout(target){
    settling?.abort();
    const controller=new AbortController();
    settling=controller;
    const signal=controller.signal;
    const cancel=()=>controller.abort();
    for(const type of ["pointerdown","wheel","touchstart","keydown","hashchange"]){
      window.addEventListener(type,cancel,{once:true,passive:true,signal});
    }
    function align(){
      if(signal.aborted||bookingDialog.open)return;
      const top=target.getBoundingClientRect().top;
      const header=document.querySelector(".topbar").getBoundingClientRect().bottom;
      if(top<header+2&&top>-target.offsetHeight){
        target.scrollIntoView({block:"start",behavior:"instant"});
      }
    }
    // A cold font request can finish long after the intro. Stop only on user input
    // or a new navigation.
    document.addEventListener("scrollend",align,{once:true,signal});
    document.fonts.addEventListener("loadingdone",align,{signal});
    document.fonts.ready.then(align);
    requestAnimationFrame(align);
  }
  document.addEventListener("pentehouse:ready",()=>{
    const target=document.getElementById(location.hash.slice(1));
    if(target?.matches("main section[id], #grenha"))alignAfterLayout(target);
  },{once:true});
  function goToStep(id){
    const step=document.getElementById(id);
    step.focus({preventScroll:true});
    const behavior=reduced.matches?"instant":"smooth";
    const cards=step.querySelector(".barbers");
    if(cards && matchMedia("(max-width:760px)").matches){
      // On short screens keep the choice buttons above the fixed booking bar.
      const bottom=document.querySelector(".mobile-booking-sticky").getBoundingClientRect().top;
      const inset=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      const topLimit=cards.getBoundingClientRect().bottom-(bottom-inset);
      if(step.getBoundingClientRect().top<topLimit){
        if(selectedServiceLine.getBoundingClientRect().top>=topLimit){
          selectedServiceLine.scrollIntoView({behavior,block:"start"});
        }else{
          cards.scrollIntoView({behavior,block:"end"});
        }
        return;
      }
    }
    step.scrollIntoView({behavior,block:"start"});
    alignAfterLayout(step);
  }

  function showStep(stage){
    const active=steps.findIndex(step=>step.dataset.flowStep===stage);
    steps.forEach((step,i)=>{
      step.classList.toggle("active",i===active);
      step.classList.toggle("done",i<active);
      if(i===active)step.setAttribute("aria-current","step");
      else step.removeAttribute("aria-current");
    });
  }
  /* Na página portuguesa escolhe-se primeiro o barbeiro (data-ordem). */
  const barbeiroPrimeiro=!!document.querySelector('.booking-flow[data-ordem="barbeiro"]');
  function etapaAtual(){
    if(bookingDialog.open)return "reserve";
    if(barbeiroPrimeiro){
      if(!pendingBarber&&!bookingBarber.value)return "barber";
      return bookingService.value?"reserve":"service";
    }
    return bookingService.value?"barber":"service";
  }
  showStep(barbeiroPrimeiro?"barber":"service");

  // Midnight in Porto always falls on a UTC hour. Also refresh after sleep.
  function checkHour(){
    refreshDay();
    setTimeout(checkHour,3600000-Date.now()%3600000);
  }
  checkHour();
  window.addEventListener("pageshow",refreshDay);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshDay()});

  // Native summaries also work without scripts. On short screens keep the
  // opened list between the header and the booking bar after its neighbour closes.
  const groups = document.querySelectorAll(".service-group");
  function showGroup(group) {
    // Older browsers don't support exclusive groups via details[name].
    if (!("name" in group)) {
      for (const other of groups) if (other !== group) other.open = false;
    }
    if (!group.open) group.open = true;
  }
  for (const group of groups) {
    group.querySelector("summary").addEventListener("click", () => {
      requestAnimationFrame(() => {
        if (group.open) showGroup(group);
        const rect = group.getBoundingClientRect();
        const top = document.querySelector(".topbar").getBoundingClientRect().bottom + 8;
        const bar = document.querySelector(".mobile-booking-sticky");
        const bottom = (bar.getBoundingClientRect().top || innerHeight) - 8;
        if (rect.top < top || rect.bottom > bottom) {
          const delta = Math.min(rect.top - top, Math.max(0, rect.bottom - bottom));
          window.scrollBy({top:delta, behavior:reduced.matches ? "instant" : "smooth"});
        }
      });
    });
  }

  function syncService(){
    const value=bookingService.value;
    for(const card of serviceChoices){
      const active=card.dataset.service===value;
      if (active) showGroup(card.closest(".service-group"));
      card.classList.toggle("selected",active);
      card.setAttribute("aria-pressed",String(active));
    }
    selectedServiceLine.textContent=value?"✓ "+value.toUpperCase():servicePlaceholder;
    selectedServiceLine.classList.toggle("ready",!!value);
    showStep(etapaAtual());
  }
  bookingService.addEventListener("change",syncService);

  function openBooking(trigger){
    opener=trigger;
    pendingBarber="";
    serviceHint.textContent=initialHint;
    refreshDay();
    syncBarber();
    showStep("reserve");
    bookingDialog.showModal();
    start("formulario");
    document.documentElement.classList.add("booking-open");
    panel.scrollTop=0;
    closeButton.focus({preventScroll:true});
  }

  for(const button of barberButtons){
    button.addEventListener("click",()=>{
      refreshDay();
      if(button.disabled)return;
      start("barbeiro");
      bookingBarber.value=button.dataset.barber;
      if(bookingService.value){
        openBooking(button);
        return;
      }
      pendingBarber=bookingBarber.value;
      serviceHint.textContent=pendingBarber+(english?" · Choose a service to continue.":" · Escolhe um serviço para continuar.");
      showStep("service");
      goToStep("precos");
    });
  }

  for(const card of serviceChoices){
    card.addEventListener("click",()=>{
      refreshDay();
      start("servico");
      bookingService.value=card.dataset.service;
      syncService();
      if(window.gsap&&!reduced.matches){
        gsap.fromTo(card,{scale:.97},{scale:1,duration:.38,ease:"back.out(1.8)",clearProps:"transform"});
      }
      if(pendingBarber){
        bookingBarber.value=pendingBarber;
        openBooking(card);
      }else{
        if(barbeiroPrimeiro)serviceHint.textContent=english?"Now choose your barber.":"Agora escolhe o teu barbeiro.";
        goToStep("marcar");
      }
    });
  }
  document.querySelector(".start-booking").addEventListener("click",()=>{
    if(barbeiroPrimeiro){showStep(etapaAtual());goToStep("marcar");return}
    showStep("service");
    goToStep("precos");
  });

  closeButton.addEventListener("click",()=>bookingDialog.close());
  bookingDialog.addEventListener("click",event=>{
    if(event.target===bookingDialog)bookingDialog.close();
  });
  bookingDialog.addEventListener("close",()=>{
    if(!forwarded&&inProgress)countAction("fecho");
    inProgress=forwarded=away=false;
    formRef="";
    document.documentElement.classList.remove("booking-open");
    showStep(etapaAtual());
    // A different service may have been picked in the booking form.
    let target = opener;
    if (opener?.matches(".service-choice")) {
      target = serviceChoices.find(card => card.dataset.service === bookingService.value) || opener;
      showGroup(target.closest(".service-group"));
    }
    target?.focus({preventScroll:target === opener});
    opener=null;
  });
  // Native modality makes the page inert. Keep Tab inside the form even at the browser chrome boundary.
  bookingDialog.addEventListener("keydown",event=>{
    if(event.key!=="Tab")return;
    const last=bookingSubmit.disabled?bookingTerms:bookingSubmit;
    if(event.shiftKey&&document.activeElement===closeButton){
      event.preventDefault();
      last.focus();
    }else if(!event.shiftKey&&document.activeElement===last){
      event.preventDefault();
      closeButton.focus();
    }
  });

  function markBookingError(el){
    el.classList.add("field-error");
    el.setAttribute("aria-invalid","true");
    el.focus();
    el.reportValidity();
  }
  for(const field of [bookingBarber,bookingName,bookingPhone,bookingService,bookingTerms]){
    field.addEventListener("input",()=>{
      field.classList.remove("field-error");
      field.removeAttribute("aria-invalid");
      field.setCustomValidity("");
    });
  }

  bookingSubmit.addEventListener("click",()=>{
    refreshDay();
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
    bookingName.setCustomValidity(name?"":english?"Enter your name.":"Indica o teu nome.");
    bookingPhone.setCustomValidity(phone?"":english?"Enter your phone number.":"Indica o teu telemóvel.");
    if(!name){markBookingError(bookingName);return}
    if(!phone){markBookingError(bookingPhone);return}
    if(!service){markBookingError(bookingService);return}
    if(!bookingTerms.checked){markBookingError(bookingTerms);return}

    const barberPhone=(barberContacts.get(barber)||"").replace(/\D/g,"");
    if(!barberPhone)return;

    const message=(english?[
      "Hi "+barber+", I would like to book at Pente House.",
      "",
      "Name: "+name,
      "Phone: "+phone,
      "Service: "+service,
      ...(preferredDate?["Preferred date: "+preferredDate]:[]),
      ...(preferredTime?["Preferred time: "+preferredTime]:[]),
      "",
      "Please confirm availability for this request.",
      "I will pay at the shop.",
      "I have read and accept the booking conditions. Afternoon bookings can be cancelled or rescheduled up to 6 hours before. For morning bookings, I must notify you by 20:00 on the previous day."
    ]:[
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
    ]).join("\n");
    if(!formRef)formRef=newReference();
    const url="https://wa.me/"+barberPhone+"?text="+encodeURIComponent(appendReference(message,formRef));
    bookingSubmit.disabled=true;
    const previousLabel=bookingSubmit.innerHTML;
    bookingSubmit.innerHTML=english?'OPENING WHATSAPP <span>›</span>':'A ABRIR WHATSAPP <span>›</span>';
    setTimeout(()=>{
      bookingSubmit.disabled=false;
      bookingSubmit.innerHTML=previousLabel;
    },1800);
    countAction("pedido");
    try { window.contarResultado?.('pedido'); } catch {}
    forwarded=true;inProgress=false;away=returnCounted=false;
    window.location.href=url;
  });
})();
