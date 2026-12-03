const date = document.getElementById("bookingDate");
const time = document.getElementById("bookingTime");
const panel = document.querySelector(".booking-schedule");
const barber = document.getElementById("bookingBarber");
const days = panel.querySelector(".booking-days");
const periods = panel.querySelector(".booking-periods");
const times = panel.querySelector(".booking-hours");
const status = panel.querySelector(".booking-schedule-status");
const clear = panel.querySelector(".booking-clear");
const english = document.documentElement.lang.startsWith("en");
const copy = english ? {
  day: "Choose a day to see time preferences.", closed: "Closed", off: "Grenha is off", offShort: "Off",
  invalid: "Choose another day to see times.", morning: "Morning", afternoon: "Afternoon",
  time: "Preferred time", any: "Any time", noTime: "Any time",
} : {
  day: "Escolhe um dia para veres as horas que podes pedir.", closed: "Fechado", off: "Folga do Grenha", offShort: "Folga",
  invalid: "Escolhe outro dia para veres as horas.", morning: "Manhã", afternoon: "Tarde",
  time: "Hora preferida", any: "Qualquer hora", noTime: "Qualquer hora",
};
const locale = english ? "en-GB" : "pt-PT";
const weekday = new Intl.DateTimeFormat(locale, {weekday:"short", timeZone:"UTC"});
const month = new Intl.DateTimeFormat(locale, {month:"short", timeZone:"UTC"});
const fullDate = new Intl.DateTimeFormat(locale, {dateStyle:"full", timeZone:"UTC"});
let period = "morning";
let dayKey = "";

function chooseDate(value) {
  date.value = value;
  period = "morning";
  date.dispatchEvent(new Event("change", {bubbles:true}));
}

function syncDays() {
  const key = date.min + "|" + barber.value;
  if (date.min && dayKey !== key) {
    dayKey = key;
    days.replaceChildren(...Array.from({length:5}, (_, index) => {
      const current = new Date(date.min + "T12:00:00Z");
      current.setUTCDate(current.getUTCDate() + index);
      const day = current.toISOString().slice(0,10);
      const unavailable = current.getUTCDay() === 0 ? copy.closed :
        current.getUTCDay() === 2 && barber.value === "Grenha" ? copy.off : "";
      const button = document.createElement("button");
      button.type = "button";
      button.value = day;
      button.disabled = Boolean(unavailable);
      button.setAttribute("aria-label", fullDate.format(current) + (unavailable ? ", " + unavailable : ""));
      const caption = unavailable === copy.off ? copy.offShort : unavailable || month.format(current);
      for (const [tag, label] of [["span",weekday.format(current)],["strong",current.getUTCDate()],["span",caption]]) {
        const element = document.createElement(tag);
        element.textContent = label;
        button.append(element);
      }
      button.addEventListener("click", () => chooseDate(day));
      return button;
    }));
  }
  for (const button of days.children) button.setAttribute("aria-pressed", String(button.value === date.value));
  clear.disabled = !date.value;
}

function syncHours() {
  const options = [...time.options].filter(option => option.value);
  periods.hidden = !options.length;
  times.hidden = !options.length;
  if (!options.length) {
    times.replaceChildren();
    status.textContent = date.value ? copy.invalid : copy.day;
    return;
  }
  const optionsFor = selected => options.filter(option => (option.value < "12:00") === (selected === "morning"));
  for (const button of periods.querySelectorAll("button")) {
    button.disabled = !optionsFor(button.value).length;
    button.setAttribute("aria-pressed",String(button.value === period));
  }
  status.textContent = fullDate.format(new Date(date.value+"T12:00:00Z")) + " · " + (time.value || copy.noTime);
  const group = [{value:"", textContent:copy.any}, ...optionsFor(period)];
  times.replaceChildren(...group.map(option => {
    const label = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "booking-time-choice";
    radio.value = option.value;
    radio.checked = option.value === time.value;
    radio.addEventListener("change", () => {
      time.value = radio.value;
      status.textContent = fullDate.format(new Date(date.value+"T12:00:00Z")) + " · " + (time.value || copy.noTime);
    });
    const value = document.createElement("span");
    value.textContent = option.textContent;
    label.append(radio,value);
    return label;
  }));
}

for (const button of periods.querySelectorAll("button")) {
  button.textContent = copy[button.value];
  button.addEventListener("click", () => {period=button.value;syncHours()});
}
times.setAttribute("aria-label", copy.time);
clear.addEventListener("click", () => {
  chooseDate("");
  (days.querySelector("button:not(:disabled)") || date).focus();
});
date.addEventListener("change", () => {
  period=time.value && time.value>="12:00" ? "afternoon" : "morning";
  syncDays();
  syncHours();
});
new MutationObserver(() => {syncDays();syncHours()}).observe(time, {childList:true});
panel.classList.add("booking-schedule-enhanced");
panel.querySelector(".booking-time-native").hidden = true;
syncDays();
syncHours();
