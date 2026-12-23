(function () {
  const toggle = document.getElementById("menuToggle");
  const links = document.getElementById("navLinks");
  const set = open => { links.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open)); };
  document.documentElement.classList.add("js");
  toggle.addEventListener("click", () => set(!links.classList.contains("open")));
  links.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && links.classList.contains("open")) { set(false); toggle.focus(); } });
  document.getElementById("year").textContent = new Date().getFullYear();
})();
