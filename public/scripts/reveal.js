// Scroll reveal. Starts just before an element enters view so nothing is seen blank.
const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }
  },
  { rootMargin: "0px 0px 15% 0px", threshold: 0 },
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Tell no-js.js the reveal is running, so it doesn't fall back to showing everything.
document.documentElement.setAttribute("data-reveal", "ready");
