const nav = document.getElementById("nav");
const btn = nav.querySelector(".toggle");
const setOpen = (open) => {
  nav.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", String(open));
  btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";
};
btn.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
nav.querySelectorAll("#menu a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
window.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !nav.classList.contains("open")) return;
  setOpen(false);
  btn.focus(); // the focused link is hidden now, so hand focus back to the button
});

// Mark the project on screen in the index (home page only; case studies mark theirs in the HTML).
const indexLinks = [...document.querySelectorAll(".index a[data-spy]")];
if (indexLinks.length) {
  const spy = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        for (const a of indexLinks) {
          if (a.dataset.spy !== e.target.id) continue;
          if (e.isIntersecting) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        }
      }
    },
    { rootMargin: "-50% 0px -50% 0px" },
  );
  new Set(indexLinks.map((a) => a.dataset.spy)).forEach((id) => spy.observe(document.getElementById(id)));
}

// Cursor position in the corner, as a fraction of the window. Decorative, mouse only.
const readout = document.getElementById("readout");
if (readout && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  window.addEventListener(
    "pointermove",
    (e) => {
      const x = (e.clientX / window.innerWidth).toFixed(3);
      const y = (e.clientY / window.innerHeight).toFixed(3);
      readout.textContent = `X ${x} · Y ${y}`;
    },
    { passive: true },
  );
}
