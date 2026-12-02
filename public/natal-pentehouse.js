const photo = document.querySelector(".hero-photo");
const title = document.querySelector("#sobre .about-title");

if (photo && title) {
  const lights = document.createElement("div");
  lights.className = "natal-espelho";
  lights.setAttribute("aria-hidden", "true");
  photo.after(lights);

  const ornaments = document.createElement("div");
  ornaments.className = "natal-encaixe";
  ornaments.setAttribute("aria-hidden", "true");
  ornaments.innerHTML = '<div class="natal-enfeites"><i class="natal-laco"></i><i class="natal-cordao ouro"></i><i class="natal-cordao prata"></i><i class="natal-bola ouro"></i><i class="natal-bola prata"></i></div>';
  title.before(ornaments);

  const desktopPoints = [[.828,.387],[.838,.386],[.848,.383],[.858,.381],[.868,.380],[.878,.376],[.888,.374],[.897,.370],[.907,.366],[.915,.362]];
  const mobilePoints = [[.282,.403],[.288,.402],[.295,.404],[.302,.406],[.309,.404],[.316,.408],[.322,.411],[.33,.415]];

  function alignLights() {
    if (!photo.naturalWidth) return;
    const width = photo.clientWidth;
    const height = photo.clientHeight;
    const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
    const [xAlign, yAlign] = getComputedStyle(photo).objectPosition.split(" ").map(value => parseFloat(value) / 100);
    const points = matchMedia("(max-width: 600px)").matches ? mobilePoints : desktopPoints;
    lights.replaceChildren(...points.map(([x, y], index) => {
      const bulb = document.createElement("i");
      bulb.style.left = (width - photo.naturalWidth * scale) * xAlign + photo.naturalWidth * scale * x + "px";
      bulb.style.top = (height - photo.naturalHeight * scale) * yAlign + photo.naturalHeight * scale * y + "px";
      bulb.style.opacity = [.82,.96,.69,.90][index % 4];
      return bulb;
    }));
  }

  photo.addEventListener("load", alignLights);
  new ResizeObserver(alignLights).observe(photo);
  alignLights();

  new IntersectionObserver(([entry], observer) => {
    if (entry.isIntersecting) {
      ornaments.classList.add("natal-visivel");
      observer.disconnect();
    }
  }, { threshold: .22 }).observe(ornaments);
}
