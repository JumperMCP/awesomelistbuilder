// Filtering, shareable filter URLs and copy buttons. The page works without this script.
(() => {
  const sheets = [...document.querySelectorAll(".sheet")];
  const q = document.getElementById("q");
  const perm = document.getElementById("perm");
  const count = document.getElementById("count");
  const empty = document.getElementById("empty");
  const reset = document.getElementById("reset");
  const list = document.getElementById("list");
  const total = sheets.length;
  const layers = new Set();
  const cats = new Set();
  const groups = [...document.querySelectorAll(".group")];

  function apply(updateUrl = true) {
    const terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const s of sheets) {
      const ok =
        (!layers.size || layers.has(s.dataset.layer)) &&
        (!cats.size || cats.has(s.dataset.category)) &&
        (!perm.checked || s.dataset.license === "permissive") &&
        terms.every((t) => s.dataset.search.includes(t));
      s.hidden = !ok;
      if (ok) shown++;
    }
    document.querySelectorAll("[data-filter-layer]").forEach((b) => {
      const on = layers.has(b.dataset.filterLayer);
      if (b.classList.contains("f-layer")) b.setAttribute("aria-pressed", on);
      else b.closest(".band").classList.toggle("on", on);
    });
    document.querySelectorAll("[data-filter-category]").forEach((b) =>
      b.setAttribute("aria-pressed", cats.has(b.dataset.filterCategory)));
    groups.forEach((g) => (g.hidden = !g.querySelector(".sheet:not([hidden])")));
    const filtered = cats.size || layers.size || perm.checked || terms.length;
    count.textContent = filtered
      ? `Showing ${shown} of ${total} projects.`
      : `Showing all ${total} projects.`;
    empty.hidden = shown > 0;
    reset.hidden = !filtered;
    if (updateUrl) {
      const p = new URLSearchParams();
      if (q.value.trim()) p.set("q", q.value.trim());
      if (cats.size) p.set("category", [...cats].join(","));
      if (layers.size) p.set("layer", [...layers].join(","));
      if (perm.checked) p.set("license", "permissive");
      const qs = p.toString();
      history.replaceState(null, "", (qs ? "?" + qs : location.pathname) + location.hash);
    }
  }

  // Restore filters from the URL, e.g. ?layer=plant,logic&q=opc
  const params = new URLSearchParams(location.search);
  q.value = params.get("q") || "";
  (params.get("layer") || "").split(",").filter(Boolean).forEach((l) => layers.add(l));
  perm.checked = params.get("license") === "permissive";
  (params.get("category") || "").split(",").filter(Boolean).forEach((c) => cats.add(c));

  q.addEventListener("input", () => apply());
  perm.addEventListener("change", () => apply());
  reset.addEventListener("click", () => {
    q.value = ""; perm.checked = false; layers.clear(); cats.clear(); apply(); q.focus();
  });
  document.querySelectorAll("[data-filter-layer]").forEach((b) =>
    b.addEventListener("click", () => {
      const l = b.dataset.filterLayer;
      layers.has(l) ? layers.delete(l) : layers.add(l);
      apply();
      if (b.classList.contains("band-name")) list.scrollIntoView();
    })
  );
  document.querySelectorAll("[data-filter-category]").forEach((b) =>
    b.addEventListener("click", () => {
      const c = b.dataset.filterCategory;
      cats.has(c) ? cats.delete(c) : cats.add(c);
      apply();
    })
  );
  // Jumping to a project from the diagram must not land on a hidden sheet.
  document.querySelectorAll("[data-jump]").forEach((a) =>
    a.addEventListener("click", () => {
      const target = document.getElementById(a.dataset.jump);
      if (target && target.hidden) { q.value = ""; perm.checked = false; layers.clear(); cats.clear(); apply(); }
    })
  );

  document.querySelectorAll(".copy").forEach((b) =>
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = "Copied";
      } catch {
        b.textContent = "Select and copy";
      }
      setTimeout(() => (b.textContent = "Copy"), 1600);
    })
  );

  apply(false);
})();
