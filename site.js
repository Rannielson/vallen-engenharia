const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const menu = document.querySelector(".menu");
const nav = document.querySelector("#links");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.firstChild.textContent = open ? "Fechar " : "Menu ";
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", (event) => {
  if (!event.target.closest("header")) setMenu(false);
});
window
  .matchMedia("(max-width:1219px)")
  .addEventListener("change", () => setMenu(false));

function slideshow(hero) {
  const scenes = [...hero.querySelectorAll(".scene")];
  const current = hero.querySelector("#current");
  const pause = hero.querySelector("#pause");
  const track = hero.querySelector(".track i");
  const interval = 9000;
  let paused = !motion.matches,
    index = 0,
    visible = true;
  let timer, progress, touch;
  function schedule(reset = false) {
    clearTimeout(timer);
    if (reset) progress?.cancel();
    if (!progress || reset) {
      progress = track.animate(
        [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
        { duration: interval, fill: "forwards" },
      );
    }
    const playing = !paused && !document.hidden && visible;
    pause.classList.toggle("play", paused);
    pause.setAttribute(
      "aria-label",
      paused ? "Iniciar apresentação" : "Pausar apresentação",
    );
    if (playing) {
      progress.play();
      timer = setTimeout(
        () => move(1),
        Math.max(interval - (progress.currentTime || 0), 0),
      );
    } else progress.pause();
  }
  function move(delta) {
    index = (index + delta + scenes.length) % scenes.length;
    scenes.forEach((item, i) => item.classList.toggle("active", i === index));
    const { href, title } = scenes[index].dataset;
    current.querySelector("span").textContent = title;
    current.href = href;
    hero.querySelector("#number").textContent = String(index + 1).padStart(
      2,
      "0",
    );
    if (motion.matches)
      current.animate(
        [
          { opacity: 0.35, transform: "translateY(5px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 440, easing: "ease-out" },
      );
    schedule(true);
  }
  hero.querySelector("#prev").addEventListener("click", () => move(-1));
  hero.querySelector("#next").addEventListener("click", () => move(1));
  pause.addEventListener("click", () => {
    paused = !paused;
    schedule();
  });
  motion.addEventListener("change", () => {
    paused = !motion.matches;
    schedule(true);
  });
  document.addEventListener("visibilitychange", () => schedule());
  hero.addEventListener(
    "touchstart",
    (e) => {
      touch = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  hero.addEventListener(
    "touchend",
    (e) => {
      if (!touch) return;
      const finger = e.changedTouches[0],
        dx = finger.clientX - touch.clientX,
        dy = finger.clientY - touch.clientY;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5)
        move(dx > 0 ? -1 : 1);
      touch = null;
    },
    { passive: true },
  );
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(hero);
  schedule();
}
const hero = document.querySelector(".hero");

// Use the same construction lines for the intro, the footer and the VA detail.
function addGuides(svg) {
  const guides = document.createElementNS(svg.namespaceURI, "g");
  guides.setAttribute("class", "guides");
  guides.setAttribute("fill", "none");
  for (const d of [
    "M-76 0H920 M920 128H-76",
    "M0 -52V180 M844 180V-52",
    "M-21 -43L105 193 M202 -47L61 197 M290 173L165 -45",
    "M313 174V-46 M430 -46V174 M548 174V-46 M682 -46V174",
  ]) {
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", d);
    guides.append(path);
  }
  svg.prepend(guides);
  svg
    .querySelectorAll("path")
    .forEach((path) => path.setAttribute("pathLength", 1000));
  return guides;
}

function traceBrand(svg, timeline, subtle = false) {
  const letters = svg.querySelectorAll("path");
  const guides = addGuides(svg);
  const draw = {
    strokeDasharray: 1000,
    strokeDashoffset: 1000,
    fillOpacity: 0,
  };
  timeline
    .fromTo(guides.children, draw, {
      strokeDashoffset: 0,
      duration: 0.86,
      stagger: 0.055,
    })
    .fromTo(
      letters,
      { ...draw, fillOpacity: subtle ? 0.22 : 0 },
      {
        strokeDashoffset: 0,
        duration: 1,
        stagger: 0.075,
        ease: "power1.inOut",
      },
      0.08,
    )
    .to(letters, { fillOpacity: 1, duration: 0.5, stagger: 0.08 }, 0.7)
    .to(guides, { opacity: 0, duration: 0.55 }, 1)
    .to(letters, { strokeOpacity: 0, duration: 0.25 }, 1.35);
  return () => guides.remove();
}

function panelDrawing() {
  const panel = document.querySelector(".intro-panel, .split");
  if (!panel) return;
  const logo = document.querySelector("header .logo svg");
  const detail = logo.cloneNode(false);
  detail.setAttribute("viewBox", "-40 -40 410 208");
  detail.setAttribute("fill", "none");
  detail.classList.add("linework");
  for (const letter of logo.querySelectorAll("path:nth-child(-n + 2)")) {
    detail.append(letter.cloneNode());
  }
  addGuides(detail);
  panel.append(detail);
  return detail;
}

function brandAccents(detail) {
  const mark = document.querySelector("footer .logo svg");
  const footerTrace = gsap.timeline({
    defaults: { ease: "power2.out" },
    scrollTrigger: { trigger: mark, start: "top 94%", once: true },
  });
  const clearGuides = traceBrand(mark, footerTrace, true);
  footerTrace.timeScale(1.35);

  if (detail) {
    gsap.fromTo(
      detail.querySelectorAll("path"),
      { strokeDasharray: 1000, strokeDashoffset: 1000 },
      {
        strokeDashoffset: 0,
        duration: 1.45,
        stagger: 0.075,
        ease: "power1.inOut",
        scrollTrigger: {
          trigger: detail.parentElement,
          start: "top 90%",
          once: true,
        },
      },
    );
  }
  for (const label of document.querySelectorAll("main .tag:not(.hero .tag)")) {
    gsap.from(label, {
      "--trace": 0,
      duration: 0.85,
      ease: "power2.inOut",
      scrollTrigger: { trigger: label, start: "top 93%", once: true },
    });
  }
  return clearGuides;
}

function brandIntro(intro) {
  const root = document.documentElement;
  const switching = intro.classList.contains("intro-short");
  const logo = document.querySelector("header .logo svg");
  const mark = intro.querySelector(".intro-mark");
  const copy = logo.cloneNode(true);
  mark.append(copy);

  const start = mark.getBoundingClientRect();
  const end = logo.getBoundingClientRect();
  const width = window.innerWidth;
  const listeners = new AbortController();
  function revealPage() {
    listeners.abort();
    root.classList.remove("opening");
    intro.remove();
    if (hero) slideshow(hero);
  }
  const timeline = gsap.timeline({ defaults: { ease: "power2.out" } });
  traceBrand(copy, timeline);
  // Reuse the opening drawing, with a shorter hold for menu navigation.
  if (switching) timeline.timeScale(2.15);
  timeline
    .addLabel("reveal", switching ? "+=0.08" : "+=0.5")
    .to(
      mark,
      {
        x: end.left - start.left,
        y: end.top - start.top,
        scale: end.width / start.width,
        duration: 1.1,
        ease: switching ? "power2.inOut" : "power3.inOut",
      },
      "reveal",
    )
    .to(
      intro.querySelector(".intro-veil"),
      { scaleY: 0, duration: 1, ease: "power3.inOut" },
      "reveal+=0.1",
    )
    .call(revealPage);
  const selected = nav.querySelector("a[aria-current]");
  if (switching && selected) {
    timeline.fromTo(
      selected,
      { "--underline": 0 },
      { "--underline": 1, duration: 0.78, clearProps: "--underline" },
      "reveal+=0.88",
    );
  }
  // Once GSAP takes over, the script-loading fallback must not cut the intro short.
  clearTimeout(window.vallenIntroFallback);

  // Let the visitor go straight to the page on any deliberate interaction.
  const skip = () => timeline.progress(1);
  // Finish the reveal even if the browser throttles animation frames.
  const deadline = setTimeout(
    skip,
    (timeline.totalDuration() / timeline.timeScale() + 1) * 1000,
  );
  listeners.signal.addEventListener("abort", () => clearTimeout(deadline));
  const options = { signal: listeners.signal, passive: true };
  for (const event of ["keydown", "wheel", "click", "pagehide"]) {
    window.addEventListener(event, skip, options);
  }
  // Mobile browsers can emit an initial resize while applying the viewport.
  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth !== width) skip();
    },
    options,
  );
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 0) skip();
    },
    options,
  );
  motion.addEventListener("change", skip, options);
  return timeline;
}

function refreshLayout() {
  requestAnimationFrame(() => window.ScrollTrigger?.refresh());
}
document
  .querySelectorAll("details")
  .forEach((item) => item.addEventListener("toggle", refreshLayout));

function enableSearch(field) {
  const reset = field.parentElement.querySelector("button");
  const empty = document.querySelector(".empty");
  const count = document.querySelector(".count");
  const grid = document.querySelector(".listing .grid");
  const cards = [...grid.querySelectorAll(".card")];
  const normalize = (value) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  const data = cards.map((card) => normalize(card.textContent));
  function filter() {
    const term = normalize(field.value);
    let found = 0;
    cards.forEach((card, i) => {
      card.hidden = !data[i].includes(term);
      if (!card.hidden) found++;
    });
    grid.classList.toggle("single", found === 1);
    reset.hidden = !field.value;
    empty.hidden = found !== 0;
    count.textContent = term
      ? found + (found === 1 ? " resultado" : " resultados")
      : "";
    refreshLayout();
  }
  function clear() {
    field.value = "";
    filter();
    field.focus();
  }
  reset.addEventListener("click", clear);
  empty.querySelector("button").addEventListener("click", clear);
  field.addEventListener("input", filter);
  window.addEventListener("pageshow", filter);
  filter();
}
const search = document.querySelector(".search input");
if (search) enableSearch(search);

const form = document.querySelector("form");
if (form) {
  const { nome, cidade, obra, email, telefone } = form.elements;
  const output = form.querySelector("output");
  const copy = form.querySelector("[readonly]");
  const button = form.querySelector("button");
  button.disabled = false;
  const topic = new URLSearchParams(location.search).get("assunto");
  const subjects = [
    "gestão da obra",
    "controle financeiro",
    "qualidade e prazos",
    "reparos pós-obra",
    "reformas",
  ];
  if (topic && /^[0-4]$/.test(topic))
    obra.value = "Gostaria de conversar sobre " + subjects[topic] + ".";
  form.addEventListener("input", () => {
    output.textContent = "";
    copy.hidden = true;
    obra.setCustomValidity(
      obra.value && !obra.value.trim() ? "Descreva a obra." : "",
    );
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text =
      "Olá, Vallen! Sou " +
      nome.value.trim() +
      ". Minha obra fica em " +
      cidade.value.trim() +
      ".\n" +
      obra.value.trim() +
      [email.value.trim(), telefone.value.trim()]
        .filter(Boolean)
        .map((value) => "\n" + value)
        .join("");
    button.disabled = true;
    try {
      await navigator.clipboard.writeText(text);
      copy.hidden = true;
      output.textContent = "Mensagem copiada.";
    } catch {
      copy.hidden = false;
      copy.value = text;
      copy.focus();
      copy.select();
      output.textContent = "Selecione e copie sua mensagem.";
    } finally {
      button.disabled = false;
      refreshLayout();
    }
  });
}
const share = document.querySelector(".share");
if (share) {
  let reset;
  const label = share.querySelector("span");
  label.setAttribute("aria-live", "polite");
  share.addEventListener("click", async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(location.href);
      label.textContent = "Link copiado";
      reset = setTimeout(() => (label.textContent = "Copiar link"), 2400);
    } catch {
      const link = share.nextElementSibling;
      link.hidden = false;
      link.value = location.href;
      link.focus();
      link.select();
    }
  });
}
let smoothScroll;
const dialog = document.querySelector("dialog");
if (dialog) {
  document.querySelector(".expand").addEventListener("click", () => {
    dialog.showModal();
    smoothScroll?.stop();
  });
  dialog.addEventListener("close", () => smoothScroll?.start());
  dialog.addEventListener("click", () => dialog.close());
}
function animations() {
  gsap.registerPlugin(ScrollTrigger);
  let opening;
  const intro = document.querySelector(".intro");
  if (intro && motion.matches && scrollY === 0) {
    opening = brandIntro(intro);
  } else {
    document.documentElement.classList.remove("opening");
    intro?.remove();
    if (hero) slideshow(hero);
  }
  const progress = document.querySelector(".reading");
  if (progress)
    gsap.to(progress, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: "main article",
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });
  const detail = panelDrawing();
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const title = document.querySelector("h1");
    if (title && !location.hash && scrollY < 10) {
      const parts = hero ? hero.querySelectorAll(".tag,h1>*,.cta") : [title];
      const entrance = gsap.from(parts, {
        opacity: 0,
        y: 22,
        duration: 0.68,
        ease: "power3.out",
        stagger: 0.075,
        clearProps: "transform,opacity",
      });
      if (opening) opening.add(entrance, "reveal+=0.45");
    }
    for (const section of document.querySelectorAll(
      ".pillars,.values,.home .grid,.history,.team,.split,.home .contact",
    )) {
      if (section.getBoundingClientRect().top < innerHeight * 0.95) continue;
      gsap.from(section.querySelectorAll(":scope > :not(.linework)"), {
        y: 24,
        opacity: 0.35,
        stagger: 0.07,
        duration: 0.66,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: section, start: "top 94%", once: true },
      });
    }
    for (const image of document.querySelectorAll(".photo img")) {
      const surface = image.parentElement;
      gsap.fromTo(
        image,
        { scale: 1.1, yPercent: -4 },
        {
          scale: 1.1,
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: surface,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    }
    return brandAccents(detail);
  });
  if (window.Lenis)
    media.add(
      "(prefers-reduced-motion: no-preference) and (pointer: fine)",
      () => {
        const lenis = new Lenis({
          autoRaf: false,
          anchors: true,
          lerp: 0.13,
          prevent: (element) => element.matches("textarea,nav,dialog"),
        });
        smoothScroll = lenis;
        const tick = (seconds) => lenis.raf(seconds * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        return () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
          smoothScroll = null;
        };
      },
    );
  document.fonts.ready.then(refreshLayout);
  window.addEventListener("pageshow", refreshLayout);
}
if (window.gsap && window.ScrollTrigger) animations();
else {
  document.documentElement.classList.remove("opening");
  document.querySelector(".intro")?.remove();
  if (hero) slideshow(hero);
}
