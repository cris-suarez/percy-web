// Percy García: menú móvil, apariciones, árbol que se dibuja con el scroll y reserva por WhatsApp.
(() => {
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // menú móvil
  const btn = document.querySelector(".top-btn");
  const menu = document.getElementById("menu");
  if (btn && menu) {
    const cerrar = () => { btn.setAttribute("aria-expanded", "false"); menu.classList.remove("open"); };
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("open", open);
    });
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) cerrar(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { cerrar(); btn.focus(); } });
  }

  // botón flotante de WhatsApp: aparece al pasar la portada
  const wa = document.querySelector(".wa");
  if (wa) { const f = () => wa.classList.toggle("on", scrollY > innerHeight * 0.8); addEventListener("scroll", f, { passive: true }); f(); }

  // apariciones
  const rv = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    rv.forEach((el, i) => { el.style.transitionDelay = ((i % 3) * 0.08) + "s"; io.observe(el); });
  } else rv.forEach((el) => el.classList.add("in"));

  // SECCION:arbol
  const arbol = document.querySelector(".arbol");
  if (arbol && !reduce) {
    const pasos = [...arbol.querySelectorAll(".ar-p")];
    let tick = false;
    const medir = () => {
      tick = false;
      if (!matchMedia("(min-width: 64rem)").matches) { ["--s1", "--s2", "--s3"].forEach((k) => arbol.style.setProperty(k, 1)); pasos.forEach((p) => p.classList.add("on")); return; }
      const box = arbol.querySelector(".ar-pasos").getBoundingClientRect();
      const p = clamp((innerHeight * 0.5 - box.top) / box.height);
      [p * 3 + 0.15, p * 3 - 0.85, p * 3 - 1.85].forEach((v, i) => arbol.style.setProperty("--s" + (i + 1), clamp(v).toFixed(3)));
      const act = Math.min(2, Math.floor(p * 3));
      pasos.forEach((el, i) => el.classList.toggle("on", i === act));
    };
    const pedir = () => { if (!tick) { tick = true; requestAnimationFrame(medir); } };
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    medir();
  }
  // /SECCION:arbol

  // formularios que arman un mensaje de WhatsApp con los campos que haya
  document.querySelectorAll("[data-wa-form]").forEach((form) =>
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const lines = [...form.querySelectorAll("input:not([type=checkbox]):not([type=hidden]), select, textarea")]
        .map((el) => {
          const v = (el.value || "").trim();
          const label = el.closest("label") && el.closest("label").querySelector("span");
          return v ? `${label ? label.textContent.trim() : el.name}: ${v}` : "";
        })
        .filter(Boolean);
      const txt = [form.dataset.waIntro || "Hola, les escribo desde la web.", ...lines].join(String.fromCharCode(10));
      window.open(`${form.action}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
    }),
  );
})();
