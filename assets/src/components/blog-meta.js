/* ============================================================
   blog-meta.js
   نوار متای مطلب — چندزبانه (با تکیه بر window.i18n)
   + اسلایدر «معادل‌های زمان مطالعه»
   ============================================================ */

const CONFIG = {
  wordsPerMinute: 220,
  contentSelector: '.prose-section',
  mountSelector: '[data-blog-meta]',
  articleSelector: '.article-content-wrapper',
  idToSlug: {
    1: 'seo',
    3: 'web-design',
    5: 'ecommerce',
    6: 'google-ads',
    7: 'graphic',
    8: 'ui-ux'
  }
};

/* ---------- دسترسی امن به i18n ---------- */
const i18n = window.i18n || {};
const detectLang = i18n.detectLang || (() => 'fa');
const t = i18n.t || ((key) => key);
const formatNumber = i18n.formatNumber || ((n) => String(n));
const getCategoryLabel = i18n.getCategoryLabel || ((slug) => slug);

/* ---------- تاریخ چندزبانه ---------- */
function formatDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d)) return null;

  const lang = detectLang();

  const optionsByLang = {
    fa: { locale: 'fa-IR', calendar: 'persian' },
    en: { locale: 'en-US', calendar: 'gregory' },
    ar: { locale: 'ar-SA', calendar: 'islamic-umalqura' },
    tr: { locale: 'tr-TR', calendar: 'gregory' },
    de: { locale: 'de-DE', calendar: 'gregory' },
    it: { locale: 'it-IT', calendar: 'gregory' }
  };

  const opts = optionsByLang[lang] || optionsByLang.en;

  try {
    const raw = new Intl.DateTimeFormat(opts.locale + '-u-ca-' + opts.calendar, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(d);

    return raw.replace(/\s*هـ\s*$/, '').trim();
  } catch {
    return iso;
  }
}

/* ---------- شمارش کلمات ---------- */
function countWords(text) {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean ? clean.split(' ').length : 0;
}

function calcReadingTime(article) {
  const sections = article.querySelectorAll(CONFIG.contentSelector);
  if (!sections.length) return null;

  let words = 0;
  sections.forEach((section) => {
    const clone = section.cloneNode(true);
    clone.querySelectorAll('script, style, noscript, [data-blog-meta]').forEach((el) => el.remove());
    words += countWords(clone.textContent || '');
  });

  if (!words) return null;
  const minutes = Math.max(1, Math.round(words / CONFIG.wordsPerMinute));
  return { words, minutes };
}

/* ---------- دسته‌بندی ---------- */
function resolveCategories(article) {
  const slugRaw = article.dataset.categorySlugs;
  let slugs = [];

  if (slugRaw) {
    slugs = slugRaw.split(',').map((s) => s.trim()).filter(Boolean);
  } else if (article.dataset.categoryIds) {
    slugs = article.dataset.categoryIds
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((id) => CONFIG.idToSlug[Number(id)])
      .filter(Boolean);
  }

  return slugs.map((slug) => getCategoryLabel(slug, slug)).filter(Boolean);
}

/* ---------- برچسب‌های ترجمه‌شده ---------- */
function labels() {
  return {
    author: t('meta.author') || 'نویسنده',
    authorName: t('meta.authorName') || 'آرمین سیلاطانی',
    published: t('meta.published') || 'تاریخ انتشار',
    updated: t('meta.updated') || 'آخرین به‌روزرسانی',
    reading: t('meta.readingTime') || 'زمان مطالعه',
    category: t('meta.category') || 'دسته‌بندی',
    minutes: t('meta.minutes') || 'دقیقه'
  };
}

/* ============================================================
   معادل‌های زمان مطالعه
   ============================================================ */

const EQUIVALENTS = [
  { key: 'youtubeAd',      baseSeconds: 15   },
  { key: 'kettle',         baseSeconds: 240  },
  { key: 'redLight',       baseSeconds: 60   },
  { key: 'pageLoad',       baseSeconds: 3    },
  { key: 'story',          baseSeconds: 10   },
  { key: 'reels',          baseSeconds: 20   },
  { key: 'captcha',        baseSeconds: 15   },
  { key: 'phoneRestart',   baseSeconds: 180  },
  { key: 'earphoneKnot',   baseSeconds: 150  },
  { key: 'microwave',      baseSeconds: 180  },
  { key: 'appUpdate',      baseSeconds: 30   },
  { key: 'spotifyAd',      baseSeconds: 30   },
  { key: 'potatoPeel',     baseSeconds: 45   },
  { key: 'glueCap',        baseSeconds: 20   },
  { key: 'elevator',       baseSeconds: 45   },
  { key: 'shoelace',       baseSeconds: 20   },
  { key: 'sockPair',       baseSeconds: 8    },
  { key: 'teaGlass',       baseSeconds: 15   },
  { key: 'pomegranate',    baseSeconds: 240  },
  { key: 'sunflowerSeed',  baseSeconds: 4    },
  { key: 'bedsheet',       baseSeconds: 60   },
  { key: 'parallelPark',   baseSeconds: 45   },
  { key: 'spamEmail',      baseSeconds: 3    },
  { key: 'phoneCharge',    baseSeconds: 60, isPercent: true }
];

function calcX(readingMinutes, item) {
  const totalSeconds = readingMinutes * 60;
  const raw = totalSeconds / item.baseSeconds;

  if (item.isPercent) {
    return Math.min(100, Math.max(1, Math.floor(raw)));
  }

  return Math.max(1, Math.floor(raw));
}

function startReadingEquivalents(container, readingMinutes, readingText) {
  if (!container || !readingMinutes) return null;

  const normalEl = container.querySelector('.reading-normal');
  const valueEl  = container.querySelector('[data-reading-value]');
  const altEl    = container.querySelector('.reading-alt');

  if (!normalEl || !valueEl || !altEl) return null;

  // متن دائمی زمان مطالعه
  valueEl.textContent = readingText;

  let lastIndex = -1;
  let phase = 'idle';
  let altTimer = null;
  let loopTimer = null;

  function showAlt() {
    let idx;
    do {
      idx = Math.floor(Math.random() * EQUIVALENTS.length);
    } while (idx === lastIndex && EQUIVALENTS.length > 1);
    lastIndex = idx;

    const item = EQUIVALENTS[idx];
    const x = calcX(readingMinutes, item);
    const xFormatted = formatNumber(x);
    const key = x === 1 ? `equivalents.${item.key}_one` : `equivalents.${item.key}`;
    let template = t(key, { x: xFormatted });

    // فال‌بک اگر کلید پیدا نشد
    if (!template || template === key) {
      template = t(`equivalents.${item.key}`, { x: xFormatted });
    }

    altEl.textContent = template;
    container.classList.add('is-showing-alt');
    phase = 'alt';

    altTimer = setTimeout(() => {
      container.classList.remove('is-showing-alt');
      phase = 'idle';
      loopTimer = setTimeout(loop, 5000);
    }, 3000);
  }

  function loop() {
    if (phase === 'alt') return;
    showAlt();
  }

  loopTimer = setTimeout(loop, 5000);

  return {
    destroy() {
      clearTimeout(altTimer);
      clearTimeout(loopTimer);
    }
  };
}

/* ============================================================
   ساخت نوار متا
   ============================================================ */

function buildMetaBar(data) {
  const wrap = document.createElement('div');
  wrap.className = 'article-meta-bar reveal-up';

  const L = labels();
  const hasUpdated = !!data.updatedLabel;
  const defaultLabel = hasUpdated ? data.updatedLabel : (data.publishedLabel || '—');
  const defaultIso   = hasUpdated ? data.updatedIso   : data.publishedIso;
  const altLabel     = hasUpdated ? data.publishedLabel : null;
  const altIso       = hasUpdated ? data.publishedIso   : null;

  const readingText = data.readingMinutes
    ? `${formatNumber(data.readingMinutes)} ${L.minutes}`
    : '—';

  wrap.innerHTML = `
    <div class="meta-author-group">
      <div class="author-avatar-wrap">
        <img src="/assets/images/favicon.svg"
             alt="${data.authorName}"
             loading="lazy" decoding="async" data-blurup="true">
      </div>
      <div class="author-details">
        <span class="eyebrow">${L.author}</span>
        <strong class="author-name">${data.authorName}</strong>
      </div>
    </div>

    <div class="meta-telemetry-grid">
      <div class="telemetry-item">
        <div class="date-switcher ${hasUpdated ? 'has-alt' : ''}">
          <div class="date-switcher__stack">
            <div class="date-switcher__slide">
              <span class="eyebrow date-switcher__label-inner">${hasUpdated ? L.updated : L.published}</span>
              <time class="date-switcher__current" datetime="${defaultIso || ''}">${defaultLabel}</time>
            </div>
            ${hasUpdated ? `
            <div class="date-switcher__slide">
              <span class="eyebrow date-switcher__label-inner">${L.published}</span>
              <time class="date-switcher__alt" datetime="${altIso || ''}">${altLabel}</time>
            </div>` : ''}
          </div>
          ${hasUpdated ? `<button type="button" class="date-switcher__dots" aria-label="${L.updated}"><span></span><span></span></button>` : ''}
        </div>
      </div>

      <div class="telemetry-item">
        <span class="eyebrow">${L.category}</span>
        <span>${data.categoryHtml}</span>
      </div>

      <div class="telemetry-item telemetry-item--reading">
        <div class="reading-normal">
          <span class="eyebrow">${L.reading}</span>
          <span class="reading-value" data-reading-value>${readingText}</span>
        </div>
        <div class="reading-alt" aria-hidden="true"></div>
      </div>
    </div>
  `;

  /* ---------- رفتار کلیک تاریخ ---------- */
  const switcher = wrap.querySelector('.date-switcher');
  const dots = wrap.querySelector('.date-switcher__dots');
  const stack = wrap.querySelector('.date-switcher__stack');

  function toggleDate() {
    if (!switcher || !dots) return;
    switcher.classList.toggle('is-flipped');
    const flipped = switcher.classList.contains('is-flipped');
    const [top, bottom] = dots.querySelectorAll('span');
    top.classList.toggle('is-active', !flipped);
    bottom.classList.toggle('is-active', flipped);
  }

  if (dots) {
    const [top] = dots.querySelectorAll('span');
    top.classList.add('is-active');
    dots.addEventListener('click', toggleDate);
  }
  if (stack) {
    stack.classList.add('is-clickable');
    stack.addEventListener('click', toggleDate);
  }

  /* ---------- اتصال اسلایدر معادل‌ها ---------- */
  const readingItem = wrap.querySelector('.telemetry-item--reading');
  if (readingItem && data.readingMinutes) {
    startReadingEquivalents(readingItem, data.readingMinutes, readingText);
  }

  return wrap;
}

/* ---------- رندر ---------- */
function renderArticle(article) {
  const mount = document.querySelector(CONFIG.mountSelector);
  if (!mount) return;

  const authorName = labels().authorName;
  const publishedIso = article.dataset.published || '';
  const updatedIso = article.dataset.updated || '';

  const publishedLabel = formatDate(publishedIso);
  const updatedLabel = formatDate(updatedIso);

  const rt = calcReadingTime(article);
  const readingMinutes = rt ? rt.minutes : null;

  const cats = resolveCategories(article);
  const categoryHtml = cats.length
    ? cats.map((c) => `<span>${c}</span>`).join('<span class="category-divider"></span>')
    : '—';

  const bar = buildMetaBar({
    authorName,
    publishedIso,
    publishedLabel,
    updatedIso,
    updatedLabel: updatedLabel || '',
    readingMinutes,
    categoryHtml
  });

  mount.innerHTML = '';
  mount.appendChild(bar);

  /* ---------- تنظیم min-width کپسول زمان مطالعه ---------- */
  const reading = bar.querySelector('.telemetry-item--reading');
  if (reading) {
    const alt = reading.querySelector('.reading-alt');
    const normal = reading.querySelector('.reading-normal');

    if (alt && normal) {
      // عرض فعلی normal (متن اصلی)
      const normalWidth = normal.scrollWidth;

      // عرض متن‌های آلترناتیو (همه EQUIVALENTS)
      let maxAltWidth = 0;
      const originalAltText = alt.textContent;

      EQUIVALENTS.forEach((item) => {
        const x = readingMinutes ? calcX(readingMinutes, item) : 1;
        const xFormatted = formatNumber(x);
        const key = x === 1 ? `equivalents.${item.key}_one` : `equivalents.${item.key}`;
        let template = t(key, { x: xFormatted });
        if (!template || template === key) {
          template = t(`equivalents.${item.key}`, { x: xFormatted });
        }

        alt.textContent = template;
        const w = alt.scrollWidth;
        if (w > maxAltWidth) maxAltWidth = w;
      });

      // برگردوندن متن اصلی
      alt.textContent = originalAltText;

      // max عرض = بزرگ‌ترین بین normal و همه alt ها
      const maxWidth = Math.max(normalWidth, maxAltWidth);
      reading.style.minWidth = maxWidth + 'px';
    }
  }
}

/* ---------- اجرا ---------- */
function init() {
  document
    .querySelectorAll(`${CONFIG.articleSelector}[data-category-ids], ${CONFIG.articleSelector}[data-category-slugs]`)
    .forEach(renderArticle);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

export { renderArticle, init };