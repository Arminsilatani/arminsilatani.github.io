
const supabase = window.supabaseClient;

const PAGE_SIZE = 8;
const grid = document.getElementById('blog-listing-grid');
const btn = document.getElementById('blog-load-more');
const wrap = document.getElementById('blog-load-more-wrap');

const currentLang = (document.documentElement.lang || 'fa')
  .split('-')[0]
  .toLowerCase();

const DATE_LOCALES = {
  fa: 'fa-IR',
  en: 'en-US',
  ar: 'ar-SA',
  de: 'de-DE',
  it: 'it-IT',
  tr: 'tr-TR'
};

let page = 0;
let loading = false;
let done = false;

// شروع بارگذاری مقالات
if (grid && btn) {
  btn.addEventListener('click', loadPage);
  loadPage();
}

// دریافت و نمایش مقالات
async function loadPage() {
  if (loading || done) return;

  loading = true;
  btn.disabled = true;
  btn.textContent = t('blog.loading');

  const from = page * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  try {
    const { data, error } = await supabase
      .from('posts')
      .select('id, slug, title, excerpt, published_at')
      .eq('status', 'published')
      .eq('language', currentLang)
      .order('published_at', { ascending: false })
      .range(from, to);

    if (error) throw error;

    const rows = data || [];

    const catMap = await fetchCategoryMap(
      rows.map(post => post.id)
    );

    if (rows.length === 0 && page === 0) {
      grid.innerHTML = `
        <p class="blog-listing__empty">
          ${escapeHtml(t('blog.emptyLanguage'))}
        </p>
      `;

      done = true;

      if (wrap) {
        wrap.hidden = true;
      }

      return;
    }

    grid.insertAdjacentHTML(
      'beforeend',
      rows.map(post => renderCard(post, catMap, currentLang)).join('')
    );

    page += 1;

    if (rows.length < PAGE_SIZE) {
      done = true;

      if (wrap) {
        wrap.hidden = true;
      }
    } else {
      btn.disabled = false;
      btn.textContent = t('blog.loadMore');
    }

  } catch (err) {
    console.error('[blog-listing]', err);

    btn.textContent = t('blog.retry');
    btn.disabled = false;

  } finally {
    loading = false;
  }
}

async function fetchCategoryMap(postIds) {
  if (!postIds.length) return {};

  const { data, error } = await supabase
    .from('post_categories')
    .select('post_id, categories!inner(slug, name)')
    .in('post_id', postIds);

  if (error) {
    console.error('[blog-listing] Category fetch error:', error);
    return {};
  }

  const map = {};
  for (const row of (data || [])) {
    if (!map[row.post_id]) {
      const cat = row.categories;
      map[row.post_id] = window.i18n?.getCategoryLabel
        ? window.i18n.getCategoryLabel(cat?.slug, cat?.name)
        : (cat?.name || null);
    }
  }
  return map;
}

// ساخت آدرس مقاله
function blogUrl(lang, slug) {
  const prefix = lang === 'fa' ? '' : `/${lang}`;
  return `${prefix}/blog/${slug}`;
}

// ساخت کارت مقاله
function renderCard(post, catMap, lang) {
  const catName = catMap[post.id] || t('blog.noCategory');

  return `
    <a
      href="${escapeHtml(blogUrl(lang, post.slug))}"
      class="latest-post-card latest-post-card--warning"
    >
      <div class="latest-post-card__meta">
        <span class="latest-post-card__category">
          ${escapeHtml(catName)}
        </span>

        <span class="latest-post-card__divider">·</span>

        <time datetime="${escapeHtml(post.published_at || '')}">
          ${escapeHtml(formatDate(post.published_at))}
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
          ></path>
        </svg>
      </span>
    </a>
  `;
}

// فرمت تاریخ بر اساس زبان صفحه
function formatDate(iso) {
  if (!iso) return '';

  try {
    const date = new Date(iso);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const options = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };

    if (currentLang === 'ar') {
      options.calendar = 'islamic-umalqura';
    }

    let formatted = new Intl.DateTimeFormat(
      DATE_LOCALES[currentLang] || 'fa-IR',
      options
    ).format(date);

    // حذف نشانگر هـ در تاریخ عربی
    if (currentLang === 'ar') {
      formatted = formatted.replace(/\s*هـ\.?/g, '').trim();
    }

    return formatted;

  } catch (err) {
    console.error('[blog-listing] Date format error:', err);
    return '';
  }
}

// دریافت ترجمه از i18n.js
function t(key) {
  const value = window.i18n?.t?.(key);

  if (typeof value === 'string' && value !== key) {
    return value;
  }

  console.warn(`[blog-listing] Missing translation: ${key}`);
  return key;
}

// جلوگیری از تزریق HTML
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}
