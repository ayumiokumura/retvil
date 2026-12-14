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
    };
    header.addEventListener("click", toggle);
    header.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });
});
