
/* ============================================================
   BLOG CATEGORY POSTS
   Popular posts + latest posts slider, per category
   ============================================================ */

const supabase = window.supabaseClient;
const currentLang = (document.documentElement.lang || 'fa')
  .split('-')[0]
  .toLowerCase();

const isMobile = window.matchMedia('(max-width: 767px)').matches;
const SLIDE_SIZE = isMobile ? 2 : 4;
const POPULAR_SIZE = 3;
const MAX_LATEST = 20;

const NUMBER_LOCALES = {
  fa: 'fa-IR',
  en: 'en-US',
  ar: 'ar-EG',
  de: 'de-DE',
  it: 'it-IT',
  tr: 'tr-TR',
};

const DATE_LOCALES = {
  fa: 'fa-IR',
  en: 'en-US',
  ar: 'ar-SA-u-ca-islamic-umalqura',
  de: 'de-DE',
  it: 'it-IT',
  tr: 'tr-TR',
};

const THOUSAND_SUFFIX = {
  fa: 'هزار',
  ar: 'ألف',
  en: 'K',
  de: 'Tsd.',
  it: 'mila',
  tr: 'bin',
};

document.querySelectorAll('section[data-blog-category]').forEach(initSection);


/* ============================================================
   INIT
   ============================================================ */

async function initSection(section) {
  const slug = section.dataset.blogCategory;
  const title = section.dataset.blogCategoryTitle || '';

  const popularList = section.querySelector('.popular-posts__list');

  const sliderEl = section.querySelector('.latest-posts-slider');
  const sliderTrack = sliderEl?.querySelector('.latest-posts-slider__track');
  const controls = sliderEl?.querySelector('.latest-posts-slider__controls');
  const dotsWrap = sliderEl?.querySelector('.latest-posts-slider__dots');
  const prevBtn = sliderEl?.querySelector('.latest-posts-slider__btn--prev');
  const nextBtn = sliderEl?.querySelector('.latest-posts-slider__btn--next');

  let popular = [];
  let latest = [];
  let categoryMap = {};

  try {
    const { data: cat, error: catError } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', slug)
      .maybeSingle();

    if (catError) throw catError;

    if (cat) {
      // محبوب‌ترین مقالات
      const popularResult = await supabase
        .from('post_categories')
        .select(`
          posts!inner(
            id,
            slug,
            title,
            excerpt,
            published_at,
            view_count,
            status,
            language
          )
        `)
        .eq('category_id', cat.id)
        .eq('posts.status', 'published')
        .eq('posts.language', currentLang)
        .order('view_count', {
          referencedTable: 'posts',
          ascending: false
        })
        .order('published_at', {
  referencedTable: 'posts',
  ascending: false
})
        .limit(POPULAR_SIZE * 3);

      if (popularResult.error) throw popularResult.error;

      // جدیدترین مقالات
      const latestResult = await supabase
        .from('post_categories')
        .select(`
          posts!inner(
            id,
            slug,
            title,
            excerpt,
            published_at,
            view_count,
            status,
            language
          )
        `)
        .eq('category_id', cat.id)
        .eq('posts.status', 'published')
        .eq('posts.language', currentLang)
        .order('published_at', {
  referencedTable: 'posts',
  ascending: false
})
        .limit(MAX_LATEST * 3);

      if (latestResult.error) throw latestResult.error;

      popular = dedupe(popularResult.data, POPULAR_SIZE);
      popular = popular
  .slice()
  .sort((a, b) => (Number(b.view_count) || 0) - (Number(a.view_count) || 0))
  .slice(0, POPULAR_SIZE);
      latest = dedupe(latestResult.data, MAX_LATEST);

      // دریافت شناسه تمام مقالات موردنیاز
      const postIds = [
        ...new Set([
          ...popular.map(post => post.id),
          ...latest.map(post => post.id)
        ])
      ];

      // دریافت تمام دسته‌بندی‌های هر مقاله
      categoryMap = await fetchCategoryMap(postIds, cat.id);

    } else {
      console.warn(
        '[blog-category-posts] category not found for slug:',
        slug
      );
    }

  } catch (err) {
    console.error('[blog-category-posts]', slug, err);
  }

  section.classList.toggle(
    'is-empty',
    !popular.length && !latest.length
  );

  // مدیریت کارت ناوبری دسته‌بندی
  const navCard = document.querySelector(
    `.service-nav-card[data-category="${slug}"]`
  );

  const hasPosts = popular.length > 0 || latest.length > 0;

  if (navCard) {
    navCard.setAttribute('aria-disabled', String(!hasPosts));
    navCard.setAttribute('tabindex', hasPosts ? '0' : '-1');
    navCard.style.cursor = hasPosts ? '' : 'not-allowed';

    navCard.addEventListener('click', (e) => {
      if (navCard.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
      }
    });
  }

  // نمایش محبوب‌ترین مقالات
  if (popularList) {
    renderPopular(popularList, popular);
  }

  // نمایش اسلایدر مقالات جدید
  if (sliderTrack) {
    renderSlider(
      sliderTrack,
      latest,
      title,
      categoryMap,
      controls,
      dotsWrap,
      prevBtn,
      nextBtn
    );
  }
}


/* ============================================================
   DEDUPE
   ============================================================ */

function dedupe(rows, limit) {
  const seen = new Set();
  const out = [];

  for (const row of (rows || [])) {
    const post = row.posts;

    if (post && !seen.has(post.id)) {
      seen.add(post.id);
      out.push(post);

      if (out.length === limit) break;
    }
  }

  return out;
}


/* ============================================================
   CATEGORY MAP
   دریافت تمام دسته‌بندی‌های هر مقاله
   ============================================================ */

async function fetchCategoryMap(postIds, priorityCategoryId) {
  if (!postIds.length) return {};

  const { data, error } = await supabase
    .from('post_categories')
    .select(`
      post_id,
      category_id,
      categories!inner(
        slug,
        name
      )
    `)
    .in('post_id', postIds);

  if (error) {
    console.error(
      '[blog-category-posts] Category fetch error:',
      error
    );

    return {};
  }

  const map = {};

  for (const row of (data || [])) {
    const postId = row.post_id;
    const category = row.categories;

    if (!category) continue;

    if (!map[postId]) {
      map[postId] = [];
    }

    // جلوگیری از دسته‌بندی تکراری
    const alreadyExists = map[postId].some(
      item => Number(item.id) === Number(row.category_id)
    );

    if (alreadyExists) continue;

    // ترجمه نام دسته‌بندی
    const translatedName = window.i18n?.getCategoryLabel
      ? window.i18n.getCategoryLabel(
          category.slug,
          category.name
        )
      : category.name;

    map[postId].push({
      id: row.category_id,
      name: translatedName || category.name
    });
  }

  // اولویت دادن به دسته‌بندی صفحه جاری
  for (const postId of Object.keys(map)) {
    map[postId].sort((a, b) => {
      const priorityId = Number(priorityCategoryId);

      if (Number(a.id) === priorityId) return -1;
      if (Number(b.id) === priorityId) return 1;

      return 0;
    });

    // تبدیل آبجکت‌ها به آرایه نام دسته‌بندی‌ها
    map[postId] = map[postId].map(item => item.name);
  }

  return map;
}


/* ============================================================
   POPULAR
   ============================================================ */

function renderPopular(list, posts) {
  let html = '';

  for (let i = 0; i < POPULAR_SIZE; i++) {
    const post = posts[i];
    const rank = formatRank(i + 1);

    if (post) {
      html += `
        <li class="popular-posts__item">
          <a
            href="${escapeHtml(blogUrl(post.slug))}"
            class="popular-posts__link"
          >
            <span class="popular-posts__rank" aria-hidden="true">
              ${rank}
            </span>

            <div class="popular-posts__body">
              <strong class="popular-posts__title">
                ${escapeHtml(post.title || '')}
              </strong>

              <p class="popular-posts__meta">
                <span>${formatViews(post.view_count)}</span>

                <span class="popular-posts__divider">·</span>

                <time datetime="${escapeHtml(post.published_at || '')}">
                  ${formatDate(post.published_at)}
                </time>
              </p>
            </div>

            <svg
              class="popular-posts__arrow"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </a>
        </li>`;

    } else {
      html += `
        <li
          class="popular-posts__item is-placeholder"
          aria-hidden="true"
          tabindex="-1"
        >
          <div class="popular-posts__link">
            <span class="popular-posts__rank">
              ${rank}
            </span>

            <div class="popular-posts__body">
              <strong class="popular-posts__title">—</strong>

              <p class="popular-posts__meta">
                <span>${escapeHtml(t('blog.noPublishedPosts'))}</span>
              </p>
            </div>
          </div>
        </li>`;
    }
  }

  list.innerHTML = html;
}


/* ============================================================
   SLIDER
   ============================================================ */

function renderSlider(
  track,
  posts,
  categoryTitle,
  categoryMap,
  controls,
  dotsWrap,
  prevBtn,
  nextBtn
) {
  const total = Math.max(
    SLIDE_SIZE,
    Math.ceil(posts.length / SLIDE_SIZE) * SLIDE_SIZE
  );

  const padded = [...posts];

  while (padded.length < total) {
    padded.push(null);
  }

  const slideCount = total / SLIDE_SIZE;
  let html = '';

  for (let s = 0; s < slideCount; s++) {
    const chunk = padded.slice(
      s * SLIDE_SIZE,
      (s + 1) * SLIDE_SIZE
    );

    html += `
      <div class="latest-posts-slide${s === 0 ? ' is-active' : ''}">
        <div class="latest-posts-grid">

          ${chunk.map(post => {
            if (!post) {
              return emptyCard(categoryTitle);
            }

            const categories = categoryMap[post.id]?.length
              ? categoryMap[post.id]
              : [categoryTitle];

            return renderCard(post, categories);
          }).join('')}

        </div>
      </div>`;
  }

  track.innerHTML = html;

if (
    slideCount > 1 &&
    prevBtn &&
    nextBtn &&
    dotsWrap &&
    controls
  ) {
    initSliderNav(
      track,
      slideCount,
      prevBtn,
      nextBtn,
      dotsWrap
    );

    controls.style.display = '';

  } else if (controls) {
    controls.style.display = 'none';
  }
}


/* ============================================================
   SLIDER NAVIGATION
   ============================================================ */

function initSliderNav(track, count, prevBtn, nextBtn, dotsWrap) {
  const slides = track.querySelectorAll('.latest-posts-slide');
  const isRTL = document.documentElement.dir === 'rtl';
  const direction = isRTL ? 1 : -1; // RTL: مثبت، LTR: منفی
  let current = 0;

  dotsWrap.innerHTML = Array.from(
    { length: count },
    (_, i) => `
      <button
        type="button"
        class="latest-posts-slider__dot"
        data-index="${i}"
        aria-label="${escapeHtml(t('blog.sliderPage', { page: i + 1 }))}"
        role="tab"
      ></button>
    `
  ).join('');

  function goTo(idx) {
    current = Math.max(0, Math.min(idx, count - 1));

    // ✅ حرکت واقعی اسلایدر
    track.style.transform = `translateX(${direction * current * 100}%)`;

    slides.forEach((slide, i) => {
      const isActive = i === current;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');

      // ✅ جلوگیری از فوکوس کیبورد روی لینک‌های اسلاید مخفی
      slide.querySelectorAll('a, button').forEach(el => {
        el.tabIndex = isActive ? 0 : -1;
      });
    });

dotsWrap
  .querySelectorAll('.latest-posts-slider__dot')
  .forEach((dot, i) => {
    const isCurrent = i === current;
    dot.classList.toggle('is-active', isCurrent);
    dot.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
    dot.disabled = isCurrent;              // ← اضافه کن
    dot.style.cursor = isCurrent ? 'default' : 'pointer';  // ← اضافه کن
  });

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === count - 1;
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  dotsWrap.querySelectorAll('.latest-posts-slider__dot').forEach(dot => {
    dot.addEventListener('click', () => goTo(Number(dot.dataset.index)));
  });

  goTo(0);
}
/* ============================================================
   CARDS
   ============================================================ */

function renderCard(post, categoryNames) {
  // حذف دسته‌بندی‌های خالی و تکراری
  const categories = [
    ...new Set(
      (categoryNames || []).filter(Boolean)
    )
  ];

  const categoryHtml = categories
    .map((name, index) => `
      ${index > 0
        ? '<span class="latest-post-card__divider">·</span>'
        : ''
      }

      <span class="latest-post-card__category">
        ${escapeHtml(name)}
      </span>
    `)
    .join('');

  return `
    <a
      href="${escapeHtml(blogUrl(post.slug))}"
      class="latest-post-card latest-post-card--warning"
    >
      <div class="latest-post-card__meta">

        ${categoryHtml}

        <span class="latest-post-card__divider">·</span>

        <time datetime="${escapeHtml(post.published_at || '')}">
          ${formatDate(post.published_at)}
        </time>

      </div>

      <h3 class="latest-post-card__title">
        ${escapeHtml(post.title || '')}
      </h3>

      <p class="latest-post-card__excerpt">
        ${escapeHtml(post.excerpt || '')}
      </p>

      <span class="latest-post-card__cta">
        ${escapeHtml(t('blog.readMore'))}

        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 8h10M9 4l4 4-4 4"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
    </a>`;
}


/* ============================================================
   EMPTY CARD
   ============================================================ */

function emptyCard(categoryTitle) {
  return `
    <div
      class="latest-post-card latest-post-card--warning is-placeholder"
      role="presentation"
      aria-hidden="true"
    >
      <div class="latest-post-card__meta">

        <span class="latest-post-card__category">
          ${escapeHtml(categoryTitle || '—')}
        </span>

        <span class="latest-post-card__divider">·</span>

        <time>—</time>

      </div>

      <h3 class="latest-post-card__title">
        ${escapeHtml(t('blog.comingSoon'))}
      </h3>

      <p class="latest-post-card__excerpt">
        ${escapeHtml(t('blog.comingSoonExcerpt'))}
      </p>

      <span class="latest-post-card__cta">
        ${escapeHtml(t('blog.comingSoonLabel'))}

        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 8h10M9 4l4 4-4 4"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
    </div>`;
}


/* ============================================================
   HELPERS
   ============================================================ */

function blogUrl(slug) {
  const prefix = currentLang === 'fa'
    ? ''
    : `/${currentLang}`;

  return `${prefix}/blog/${slug}`;
}


/* ============================================================
   RANK NUMBER
   ============================================================ */

function formatRank(n) {
  if (typeof window.i18n?.formatNumber === 'function') {
    return window.i18n.formatNumber(
      n,
      { minDigits: 2 }
    );
  }

  return new Intl.NumberFormat(
    NUMBER_LOCALES[currentLang] || 'en-US',
    {
      minimumIntegerDigits: 2,
      useGrouping: false,
    }
  ).format(n);
}


/* ============================================================
   VIEWS
   ============================================================ */

function formatViews(n) {
  n = Number(n) || 0;

  const label = t('blog.views');
  const locale = NUMBER_LOCALES[currentLang] || 'fa-IR';

  if (n >= 1000) {
    const suffix = getThousandSuffix();

    const shortNum = new Intl.NumberFormat(
      locale,
      { maximumFractionDigits: 1 }
    ).format(n / 1000);

    const separator = /^[A-Za-z]$/.test(suffix)
      ? ''
      : ' ';

    return `${shortNum}${separator}${suffix} ${label}`.trim();
  }

  return `${new Intl.NumberFormat(locale).format(n)} ${label}`;
}


function getThousandSuffix() {
  if (typeof window.i18n?.t === 'function') {
    const fromI18n = window.i18n.t('blog.thousandSuffix');

    if (
      typeof fromI18n === 'string' &&
      fromI18n !== 'blog.thousandSuffix'
    ) {
      return fromI18n;
    }
  }

  return THOUSAND_SUFFIX[currentLang] || 'K';
}


/* ============================================================
   DATE
   ============================================================ */

function formatDate(iso) {
  if (!iso) return '—';

  try {
    let result = new Intl.DateTimeFormat(
      DATE_LOCALES[currentLang] || 'fa-IR',
      {
        calendar: currentLang === 'ar'
          ? 'islamic-umalqura'
          : undefined,

        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }
    ).format(new Date(iso));

    if (currentLang === 'ar') {
      result = result
        .replace(/\s*هـ\.?/g, '')
        .trim();
    }

    return result;

  } catch {
    return '—';
  }
}


/* ============================================================
   TRANSLATION
   ============================================================ */

function t(key, vars = {}) {
  if (typeof window.i18n?.t !== 'function') {
    return key;
  }

  const value = window.i18n.t(key, vars);

  return typeof value === 'string'
    ? value
    : key;
}


/* ============================================================
   HTML ESCAPE
   ============================================================ */

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}
