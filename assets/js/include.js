// ── i18n ────────────────────────────────────────────────
window.rvLang = localStorage.getItem('rv-lang') || 'ja';

const RV_TITLES = {
  'index.html':      { ja: 'Ret.Village | 那須の森に、1日1組だけの北欧ヴィラ', en: 'Ret.Village | A Nordic villa in the Nasu forest, one group per day' },
  'facilities.html': { ja: '基本情報 | Ret.Village', en: 'Info | Ret.Village' },
  'photos.html':     { ja: '写真 | Ret.Village', en: 'Photos | Ret.Village' },
  'features.html':   { ja: '魅力 | Ret.Village', en: 'Highlights | Ret.Village' },
  'access.html':     { ja: 'アクセス | Ret.Village', en: 'Access | Ret.Village' },
  'around.html':     { ja: '周辺情報 | Ret.Village', en: 'Experiences | Ret.Village' },
  'owner.html':      { ja: 'オーナー紹介 | Ret.Village', en: 'Owner | Ret.Village' },
  'links.html':      { ja: 'リンク集 | Ret.Village', en: 'Links | Ret.Village' }
};

// English translations for photo descriptions entered in Japanese in the admin screen
const RV_ALT_EN = {
  '和室': 'Japanese-style room',
  'リビング': 'Living room',
  'リビング広角': 'Living room (wide view)',
  'バーカウンター・TV': 'Bar counter and TV',
  'キッチン': 'Kitchen',
  '暖炉': 'Fireplace',
  'ビールサーバー': 'Beer server',
  'ロフト': 'Loft',
  '洗面': 'Washroom',
  '洗面・ランドリー': 'Washroom and laundry',
  'バスルーム': 'Bathroom',
  '浴室': 'Bathroom',
  'お風呂': 'Bath',
  'トイレ': 'Toilet',
  'インテリア': 'Interior',
  '外観全景': 'Exterior',
  'デッキ': 'Deck',
  'デッキBBQ': 'BBQ on the deck',
  'デッキ（昼）': 'Deck (daytime)',
  'デッキ（夜）': 'Deck (night)',
  'デッキ夜景': 'Deck at night',
  '外遊び': 'Playing outside',
  'BBQ小屋': 'BBQ hut',
  'BBQ小屋 焚き火': 'Campfire at the BBQ hut',
  'BBQ小屋（夜）': 'BBQ hut at night',
  '看板（昼）': 'Sign (daytime)',
  '看板（夜）': 'Sign (night)',
  '雪景色': 'Snowy scenery',
  '食器棚': 'Cupboard',
  'キッチン家電': 'Kitchen appliances',
  'ワインセラー': 'Wine cellar',
  'ワイングラス': 'Wine glasses',
  'BBQグリル': 'BBQ grill',
  'BBQツール': 'BBQ tools',
  '薪': 'Firewood',
  'ライトアップ': 'Garden illumination',
  '駐車場': 'Parking',
  'ダブル1台 シングル1台': 'One double bed and one single bed',
  'シングル布団 2組': 'Two single futon sets',
  'ロフト シングル布団 2組': 'Loft with two single futon sets',
  '20260429＿landbreeze708様 Model (建屋)Rev2': 'Floor plan'
};

window.rvAltEn = function (altJa) {
  return RV_ALT_EN[altJa] || altJa || '';
};

window.applyLang = function (lang) {
  window.rvLang = lang;
  localStorage.setItem('rv-lang', lang);
  document.documentElement.lang = lang;
  const page = location.pathname.split('/').pop() || 'index.html';
  if (RV_TITLES[page]) document.title = RV_TITLES[page][lang] || RV_TITLES[page].ja;
  document.querySelectorAll('[data-ja], [data-en]').forEach(el => {
    const val = el.getAttribute('data-' + lang);
    if (val !== null) el.textContent = val;
  });
  document.querySelectorAll('img[data-alt-ja]').forEach(img => {
    img.alt = lang === 'en' ? window.rvAltEn(img.dataset.altEn || img.dataset.altJa) : img.dataset.altJa;
  });
  document.querySelectorAll('[data-aria-ja]').forEach(el => {
    el.setAttribute('aria-label', lang === 'en' ? (el.dataset.ariaEn || el.dataset.ariaJa) : el.dataset.ariaJa);
  });
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  });
  // Reveal the page once the saved language is applied (see head snippet)
  document.documentElement.classList.remove('rv-pending-en');
};

// Language buttons live in the fetched header partial, so delegate from
// document: taps work whenever the header arrives, no init timing to miss.
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.lang-btn');
  if (btn) window.applyLang(btn.dataset.lang);
});

// ── partials ─────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {

  // Load lightbox
  const lbScript = document.createElement('script');
  lbScript.src = 'assets/js/lightbox.js';
  document.body.appendChild(lbScript);

  // Apply lang to page-level content first
  window.applyLang(window.rvLang);

  const load = (id, path, callback) => {
    fetch(path)
      .then(res => res.text())
      .then(data => {
        document.getElementById(id).innerHTML = data;
        window.applyLang(window.rvLang);
        if (callback) callback();
      });
  };

  load("header-include", "partials/header.html", markActiveNav);

  function markActiveNav() {
    const here = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav a, .mobile-nav a, .footer-nav a").forEach(a => {
      const href = a.getAttribute("href");
      const target = href === "/" ? "index.html" : href;
      if (target === here) {
        a.classList.add("active");
        a.setAttribute("aria-current", "page");
      }
    });
  }

  // Hamburger lives in the fetched header partial. Delegate from document
  // so taps are never lost to fetch/init timing, and drive open/close purely
  // with a class (CSS owns the height) instead of measuring scrollHeight.
  function setNav(open) {
    const btn = document.getElementById("hamburger-btn");
    const nav = document.getElementById("mobile-nav");
    if (!btn || !nav) return;
    nav.classList.toggle("open", open);
    btn.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  }

  document.addEventListener("click", (e) => {
    const nav = document.getElementById("mobile-nav");
    if (!nav) return;
    if (e.target.closest("#hamburger-btn")) {
      setNav(!nav.classList.contains("open"));
    } else if (e.target.closest(".mobile-nav a")) {
      setNav(false);
    } else if (!e.target.closest("#header-include") && nav.classList.contains("open")) {
      setNav(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setNav(false);
  });

  load("footer-include", "partials/footer.html", markActiveNav);

  fetch("partials/cta.html")
    .then(res => res.text())
    .then(data => {
      document.body.insertAdjacentHTML("beforeend", data);
      window.applyLang(window.rvLang);

      const ctaFloat = document.getElementById("cta-float");
      const minBtn   = document.getElementById("cta-minimize");
      let minimized  = false;

      function minimize() {
        ctaFloat.classList.add("minimized");
        minimized = true;
      }

      function restore() {
        ctaFloat.classList.remove("minimized");
        minimized = false;
      }

      minBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        minimize();
      });

      ctaFloat.addEventListener("click", (e) => {
        if (minimized) {
          e.preventDefault();
          e.stopPropagation();
          restore();
        }
      }, true);

      const updateCta = () => {
        ctaFloat.classList.toggle("show", window.scrollY > 320);
      };
      window.addEventListener("scroll", updateCta, { passive: true });
      updateCta();
    });
});

// ── scroll reveal ────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    els.forEach(el => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
});
