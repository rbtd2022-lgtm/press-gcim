/* GCIM Press Office language routing — static URL edition. */
(function (global) {
  'use strict';

  const SUPPORTED_LANGUAGES = Object.freeze(['en', 'ar', 'es', 'zh', 'ru', 'fr', 'uk']);
  const STORAGE_KEY = 'gcimPreferredLanguage';
  const HOME_PAGES = Object.freeze({
    en: 'index.html', ar: 'index-ar.html', es: 'index-es.html', zh: 'index-zh.html',
    ru: 'index-ru.html', fr: 'index-fr.html', uk: 'index-uk.html'
  });
  const SECTION_PAGES = Object.freeze({
    about: Object.freeze({
      en:'about.html', ar:'about-ar.html', es:'about-es.html', zh:'about-zh.html', ru:'about-ru.html', fr:'about-fr.html', uk:'about-uk.html'
    }),
    media: Object.freeze({
      en:'media-inquiries.html', ar:'media-inquiries-ar.html', es:'media-inquiries-es.html', zh:'media-inquiries-zh.html', ru:'media-inquiries-ru.html', fr:'media-inquiries-fr.html', uk:'media-inquiries-uk.html'
    })
  });

  const INTERFACE_LABELS = Object.freeze({
    "en": {"home": "Global Citizens home", "openMenu": "Open menu", "closeMenu": "Close menu", "newsControls": "News controls", "pagination": "Pagination", "page": "Page {page}"},
    "ar": {"home": "الصفحة الرئيسية لـ Global Citizens", "openMenu": "فتح القائمة", "closeMenu": "إغلاق القائمة", "newsControls": "عناصر التحكم في المنشورات", "pagination": "التنقل بين الصفحات", "page": "الصفحة {page}"},
    "es": {"home": "Página de inicio de Global Citizens", "openMenu": "Abrir el menú", "closeMenu": "Cerrar el menú", "newsControls": "Controles de publicaciones", "pagination": "Paginación", "page": "Página {page}"},
    "zh": {"home": "Global Citizens 首页", "openMenu": "打开菜单", "closeMenu": "关闭菜单", "newsControls": "发布内容筛选", "pagination": "分页导航", "page": "第 {page} 页"},
    "ru": {"home": "Главная страница Global Citizens", "openMenu": "Открыть меню", "closeMenu": "Закрыть меню", "newsControls": "Фильтры публикаций", "pagination": "Навигация по страницам", "page": "Страница {page}"},
    "fr": {"home": "Accueil de Global Citizens", "openMenu": "Ouvrir le menu", "closeMenu": "Fermer le menu", "newsControls": "Filtres des publications", "pagination": "Pagination", "page": "Page {page}"},
    "uk": {"home": "Головна сторінка Global Citizens", "openMenu": "Відкрити меню", "closeMenu": "Закрити меню", "newsControls": "Фільтрування публікацій", "pagination": "Навігація сторінками", "page": "Сторінка {page}"}
  });

  function interfaceLabels(lang=readLanguage()) {
    return INTERFACE_LABELS[normalizeLanguage(lang)];
  }
  function setMenuExpanded(button, open, lang=readLanguage()) {
    button.setAttribute('aria-expanded', String(open));
    const labels = interfaceLabels(lang);
    button.setAttribute('aria-label', open ? labels.closeMenu : labels.openMenu);
  }
  function pageLabel(page, lang=readLanguage()) {
    return interfaceLabels(lang).page.replace('{page}', String(page));
  }

  function normalizeLanguage(lang, fallback='en') {
    return SUPPORTED_LANGUAGES.includes(lang) ? lang : fallback;
  }
  function saveLanguage(lang) {
    lang=normalizeLanguage(lang);
    try { localStorage.setItem(STORAGE_KEY, lang); } catch(e) {}
    return lang;
  }
  function readLanguage(fallback='en') {
    const pageLang=(document.documentElement.dataset.pageLanguage || document.documentElement.lang || '').toLowerCase();
    if (SUPPORTED_LANGUAGES.includes(pageLang)) return pageLang;
    try {
      const saved=localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED_LANGUAGES.includes(saved)) return saved;
    } catch(e) {}
    return normalizeLanguage(fallback);
  }
  function languageSuffix(lang) { return lang === 'en' ? '' : '-' + lang; }
  function homeUrl(lang) { lang=normalizeLanguage(lang); return HOME_PAGES[lang]; }
  function categoryUrl(category, lang) {
    lang=normalizeLanguage(lang);
    return (category && category !== 'all') ? category + languageSuffix(lang) + '.html' : homeUrl(lang);
  }
  function sectionUrl(section, lang) {
    const pages=SECTION_PAGES[section]; lang=normalizeLanguage(lang);
    return pages ? (pages[lang] || pages.en) : '';
  }
  function publicationUrl(href, lang) {
    lang=normalizeLanguage(lang);
    if (!href) return href;
    const trimmed=href.trim();
    const match=trimmed.match(/^(.+)-(?:en|ar|es|zh|ru|fr|uk)(\.html)(#[^?]*)?$/i);
    if (match) return match[1] + '-' + lang + match[2] + (match[3] || '');
    return href;
  }
  function wireHomeLinks(lang, root=document) {
    lang=normalizeLanguage(lang);
    root.querySelectorAll('a.brand').forEach(link => link.setAttribute('href', homeUrl(lang)));
  }
  function wireSectionLinks(lang, root=document) {
    const aboutUrl=sectionUrl('about',lang), mediaUrl=sectionUrl('media',lang);
    const aboutById=root.getElementById ? root.getElementById('aboutLink') : null;
    if (aboutById) aboutById.setAttribute('href',aboutUrl);
    root.querySelectorAll('a:not([data-lang-link])').forEach(link => {
      const href=link.getAttribute('href') || '';
      if (/^about(?:-(?:ar|es|zh|ru|fr|uk))?\.html(?:#.*)?$/i.test(href)) link.setAttribute('href',aboutUrl);
      if (link.classList.contains('media-link') || link.id==='mediaInquiriesLink' || /^media-inquiries(?:-(?:ar|es|zh|ru|fr|uk))?\.html(?:#.*)?$/i.test(href)) link.setAttribute('href',mediaUrl);
    });
  }
  function wirePublicationLinks(lang, root=document) {
    root.querySelectorAll('.news-item a[href]:not([target="_blank"]), a[data-publication-link][href]').forEach(link => {
      const href=link.getAttribute('href'); if (!href || href==='#') return;
      if (!link.dataset.languageBaseHref) link.dataset.languageBaseHref=href;
      link.setAttribute('href',publicationUrl(link.dataset.languageBaseHref,lang));
    });
    const featured=root.getElementById ? root.getElementById('featuredLink') : null;
    if (featured) {
      const publicationId=featured.dataset.featuredId || '2026-09-04-press-office-launch';
      featured.setAttribute('href',publicationId + '-' + lang + '.html');
    }
  }
  function wireCategoryLinks(lang, root=document) {
    root.querySelectorAll('[data-category-nav]').forEach(link => {
      const category=link.dataset.categoryNav;
      link.setAttribute('href', category === 'all' ? homeUrl(lang) : categoryUrl(category,lang));
    });
  }
  function wirePage(lang, root=document) {
    lang=saveLanguage(lang);
    wireHomeLinks(lang,root); wireSectionLinks(lang,root); wirePublicationLinks(lang,root); wireCategoryLinks(lang,root);
    return lang;
  }
  global.GCIMLanguageRouting=Object.freeze({
    SUPPORTED_LANGUAGES, STORAGE_KEY, SECTION_PAGES, HOME_PAGES,
    normalizeLanguage, saveLanguage, readLanguage, homeUrl, categoryUrl, sectionUrl, publicationUrl,
    interfaceLabels, setMenuExpanded, pageLabel,
    wireHomeLinks, wireSectionLinks, wirePublicationLinks, wireCategoryLinks, wirePage
  });
})(window);


/* Fit the mobile masthead from unchanged CSS metrics after its font is ready. */
(() => {
  const start = () => {
    const title = document.querySelector('.masthead .brand-copy strong');
    if (!title) return;
    const box = title.parentElement;
    let pending = false;
    let fontsReady = !document.fonts;
    let observedWidth = -1;

    const fit = () => {
      pending = false;
      if (innerWidth > 840) {
        if (title.style.getPropertyValue('font-size')) title.style.removeProperty('font-size');
        return;
      }
      const available = box.clientWidth - 1;
      if (available <= 0) return;

      // Measure the CSS size on an invisible copy. Never reset the visible
      // title just to measure it, or feed its height back into ResizeObserver.
      const measure = title.cloneNode(true);
      measure.removeAttribute('id');
      measure.setAttribute('aria-hidden', 'true');
      measure.style.removeProperty('font-size');
      for (const [name, value] of Object.entries({
        position: 'absolute', visibility: 'hidden', 'pointer-events': 'none',
        'inline-size': 'max-content', 'max-inline-size': 'none',
        'white-space': 'nowrap'
      })) measure.style.setProperty(name, value, 'important');
      box.appendChild(measure);
      let width, baseSize;
      try {
        baseSize = parseFloat(getComputedStyle(measure).fontSize);
        const range = document.createRange();
        range.selectNodeContents(measure);
        width = range.getBoundingClientRect().width;
      } finally {
        measure.remove();
      }
      if (!(width > 0) || !(baseSize > 0)) return;
      if (width <= available) {
        if (title.style.getPropertyValue('font-size')) title.style.removeProperty('font-size');
        return;
      }
      const size = Math.floor(baseSize * available / width * .98 * 1000) / 1000;
      const previous = parseFloat(title.style.getPropertyValue('font-size'));
      if (!Number.isFinite(previous) || Math.abs(previous - size) > .001) {
        title.style.setProperty('font-size', `${size}px`, 'important');
      }
    };
    const schedule = () => {
      if (fontsReady && !pending) {
        pending = true;
        requestAnimationFrame(fit);
      }
    };
    new ResizeObserver(entries => {
      const width = entries[0].contentRect.width;
      if (Math.abs(width - observedWidth) > .01) {
        observedWidth = width;
        schedule();
      }
    }).observe(box);
    new MutationObserver(schedule).observe(title, {
      childList: true, characterData: true, subtree: true
    });
    addEventListener('resize', schedule);
    if (document.fonts) {
      const style = getComputedStyle(title);
      document.fonts.load(`${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`, title.textContent)
        .catch(() => {})
        .then(() => { fontsReady = true; schedule(); });
      document.fonts.ready.then(schedule);
      document.fonts.addEventListener('loadingdone', schedule);
    } else {
      schedule();
    }
  };
  document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', start)
    : start();
})();

/* Shared subscription form behavior. */
(() => {
  function wire() {
    const form = document.getElementById('subscribeForm');
    if (form) form.addEventListener('submit', event => event.preventDefault());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire, {once: true});
  else wire();
})();

/* Dismiss the shared official-resources disclosure on every page. */
(() => {
  document.addEventListener('click', event => {
    document.querySelectorAll('details.resources-menu[open]').forEach(menu => {
      if (!menu.contains(event.target)) menu.open = false;
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menus = document.querySelectorAll('details.resources-menu[open]');
    if (!menus.length) return;
    event.preventDefault();
    menus.forEach(menu => {
      menu.open = false;
      menu.querySelector('summary')?.focus({preventScroll: true});
    });
  });
})();
