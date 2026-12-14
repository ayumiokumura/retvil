// Top page: hero slideshow + real-photo assignment from photos.json
(function () {
  const CLD_URL = "https://res.cloudinary.com/dlbkklzyo/raw/upload/retvil/data/photos.json";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function allPhotos(data) {
    const list = [];
    (data.sections || []).forEach(sec => (sec.photos || []).forEach(p => list.push(p)));
    return list;
  }

  function findPhoto(photos, keywords) {
    for (const kw of keywords.split("|")) {
      const hit = photos.find(p => (p.alt || "").includes(kw.trim()));
      if (hit) return hit;
    }
    return null;
  }

  fetch(CLD_URL, { cache: "no-cache" })
    .then(r => (r.ok ? r.json() : Promise.reject(new Error("photos"))))
    .then(data => {
      const photos = allPhotos(data);

      // Assign highlight / teaser photos by alt keyword (fallback stays as-is)
      document.querySelectorAll("img[data-photo]").forEach(img => {
        const hit = findPhoto(photos, img.dataset.photo);
        if (hit) { img.src = hit.path; if (hit.alt) img.alt = hit.alt; }
      });
      const petImg = document.querySelector("img[data-photo-pet]");
      const petPhotos = (data.house_rule_photos && data.house_rule_photos.pet) || [];
      if (petImg && petPhotos.length) {
        petImg.src = petPhotos[0].path;
        if (petPhotos[0].alt) petImg.alt = petPhotos[0].alt;
      }
      document.querySelectorAll("[data-photo-bg]").forEach(el => {
        const hit = findPhoto(photos, el.dataset.photoBg);
        if (hit) el.style.backgroundImage = `url('${hit.path}')`;
      });

      // Hero slideshow: exterior / deck / night scenes
      const wrap = document.getElementById("hero-slides");
      if (!wrap || reduceMotion) return;
      const wanted = ["外観全景", "デッキ（夜）", "ライトアップ", "雪景色", "デッキBBQ"];
      const slides = wanted.map(kw => findPhoto(photos, kw)).filter(Boolean);
      if (!slides.length) return;
      slides.forEach(p => {
        const div = document.createElement("div");
        div.className = "hero-slide";
        div.style.backgroundImage = `url('${p.path}')`;
        wrap.appendChild(div);
      });
      const els = Array.from(wrap.children);
      let cur = 0;
      setInterval(() => {
        els[cur].classList.remove("active");
        cur = (cur + 1) % els.length;
        els[cur].classList.add("active");
      }, 6000);
    })
    .catch(() => { /* keep the default hero image */ });
})();
