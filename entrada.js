// Run before the header is painted so the new page never flashes under the logo.
(() => {
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const visit = performance.getEntriesByType("navigation")[0]?.type;
  const key = "vallen:menu";
  let destination;
  try {
    destination = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
  } catch {
    // Navigation also works when the browser blocks tab storage.
  }

  // Leave the actual navigation, history and new-tab behavior to the browser.
  document.addEventListener("click", (event) => {
    const link = event.target.closest("header a[href]");
    if (
      !link ||
      !motion.matches ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target ||
      link.origin !== location.origin ||
      link.pathname === location.pathname ||
      link.hash
    )
      return;
    try {
      sessionStorage.setItem(
        key,
        JSON.stringify({ path: link.pathname, time: Date.now() }),
      );
    } catch {
      // Fall back to the regular page transition.
    }
  });

  if (!motion.matches || location.hash || visit === "back_forward") return;
  const switching =
    visit !== "reload" &&
    destination?.path === location.pathname &&
    Date.now() - destination.time < 15000;
  const firstVisit =
    document.body.classList.contains("home") &&
    (visit === "reload" ||
      !document.referrer.startsWith(new URL("./", location.href).href));
  if (!switching && !firstVisit) return;

  const intro = document.createElement("div");
  intro.className = switching ? "intro intro-short" : "intro";
  intro.setAttribute("aria-hidden", "true");
  intro.innerHTML =
    '<div class="intro-veil"></div><div class="intro-mark"></div>';
  document.body.prepend(intro);
  document.documentElement.classList.add("opening");
  // Release the page if a deferred animation script never arrives.
  window.vallenIntroFallback = setTimeout(
    () => {
      document.documentElement.classList.remove("opening");
      intro.remove();
    },
    switching ? 1500 : 3000,
  );
})();
