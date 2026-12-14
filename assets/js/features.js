document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".feature-card").forEach(card => {
    const header = card.querySelector(".feature-header");
    if (!header) return;

    const chevron = document.createElement("span");
    chevron.className = "feature-chevron";
    chevron.setAttribute("aria-hidden", "true");
    header.appendChild(chevron);

    header.setAttribute("role", "button");
    header.setAttribute("tabindex", "0");
    header.setAttribute("aria-expanded", "false");

    const toggle = () => {
      const open = card.classList.toggle("open");
      header.setAttribute("aria-expanded", String(open));
      if (open) {
        // Keep the heading (and the start of the body) clear of the sticky
        // header above and the fixed reserve bar below.
        requestAnimationFrame(() => {
          const rect = header.getBoundingClientRect();
          const topLimit = 84;
          const bottomLimit = window.innerHeight - 120;
          if (rect.top < topLimit || rect.bottom > bottomLimit) {
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({
              top: window.scrollY + rect.top - topLimit,
              behavior: reduce ? "auto" : "smooth"
            });
          }
        });
      }
    };
    header.addEventListener("click", toggle);
    header.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });
});
