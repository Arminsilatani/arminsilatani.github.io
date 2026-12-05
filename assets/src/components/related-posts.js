(() => {
  'use strict';

  const supabase = window.supabaseClient;

  const grid = document.getElementById('related-posts-grid');
  const article = document.querySelector('article.article-content-wrapper');

  const currentLang = (
    document.documentElement.lang || 'fa'
  ).split('-')[0].toLowerCase();

  // ─── Translations (fallback local) ────────────────────────

  const translations = {
    fa: {
      incomplete: 'اطلاعات مقاله ناقص است.',
      empty: 'هنوز مطلب مرتبطی منتشر نشده است.',
      emptyLanguage: 'هنوز مقاله مرتبطی در این زبان منتشر نشده.',
      error: 'بارگذاری مقالات مرتبط با خطا مواجه شد.',
      related: 'مرتبط',
      readMore: 'مطالعه مقاله'
    },
    en: {
      incomplete: 'Article information is incomplete.',
      empty: 'No related posts have been published yet.',
      emptyLanguage: 'No related articles have been published in this language yet.',
      error: 'An error occurred while loading related articles.',
      related: 'Related',
      readMore: 'Read article'
    },
    ar: {
      incomplete: 'معلومات المقال غير مكتملة.',
      empty: 'لم يتم نشر أي مقالات ذات صلة بعد.',
      emptyLanguage: 'لم يتم نشر مقالات ذات صلة بهذه اللغة بعد.',
      error: 'حدث خطأ أثناء تحميل المقالات ذات الصلة.',
      related: 'ذو صلة',
      readMore: 'اقرأ المقال'
    },
    tr: {
      incomplete: 'Makale bilgileri eksik.',
      empty: 'Henüz ilgili bir yazı yayımlanmadı.',
      emptyLanguage: 'Bu dilde henüz ilgili bir makale yayımlanmadı.',
      error: 'İlgili makaleler yüklenirken bir hata oluştu.',
      related: 'İlgili',
      readMore: 'Makaleyi oku'
    },
    de: {
      incomplete: 'Die Artikelinformationen sind unvollständig.',
      empty: 'Es wurden noch keine verwandten Beiträge veröffentlicht.',
      emptyLanguage: 'In dieser Sprache wurden noch keine verwandten Artikel veröffentlicht.',
      error: 'Beim Laden der verwandten Artikel ist ein Fehler aufgetreten.',
      related: 'Verwandt',
      readMore: 'Artikel lesen'
    },
    it: {
      incomplete: 'Le informazioni sull’articolo sono incomplete.',
      empty: 'Non sono ancora stati pubblicati articoli correlati.',
      emptyLanguage: 'Non sono ancora stati pubblicati articoli correlati in questa lingua.',
      error: 'Si è verificato un errore durante il caricamento degli articoli correlati.',
      related: 'Correlato',
      readMore: 'Leggi l’articolo'
    }
  };

  const localeMap = {
    fa: 'fa-IR',
    en: 'en-US',
    ar: 'ar',
    tr: 'tr-TR',
    de: 'de-DE',
    it: 'it-IT'
  };

  const fallback = translations[currentLang] || translations.en;

  function t(key) {
    const value = window.i18n?.t?.(`blog.related.${key}`);
    if (typeof value === 'string' && value !== `blog.related.${key}`) {
      return value;
    }
    return fallback[key] || translations.en[key] || key;
  }

  // ─── Initialization ────────────────────────────────────────

  if (grid && article) {
    const currentSlug = article.dataset.postSlug || '';
    if (!currentSlug) {
      grid.innerHTML = renderMessage(t('incomplete'));
    } else {
      loadRelated();
    }
  }

  // ─── Load Related Posts ────────────────────────────────────

  async function loadRelated() {
    try {
      if (!supabase) {
        throw new Error('Supabase client is unavailable.');
      }

      const currentSlug = article.dataset.postSlug || '';

      // ۱) دسته‌های مقاله فعلی
      const { data: myCats, error: catErr } = await supabase
        .from('post_categories')
        .select('category_id, posts!inner(slug)')
        .eq('posts.slug', currentSlug);

      if (catErr) throw catErr;

      const categoryIds = [
        ...new Set((myCats || []).map(c => c.category_id))
      ];

      if (!categoryIds.length) {
        grid.innerHTML = renderMessage(t('empty'));
        return;
      }

      // ۲) مطالب مرتبط
      const { data: rel, error: relErr } = await supabase
        .from('post_categories')
        .select(`
          posts!inner(
            id,
            slug,
            title,
            excerpt,
            published_at,
            status,
            language
          )
        `)
        .in('category_id', categoryIds)
        .eq('posts.status', 'published')
        .eq('posts.language', currentLang)
        .neq('posts.slug', currentSlug)
        .order('posts(published_at)', { ascending: false })
        .limit(20);

      if (relErr) throw relErr;

      // ۳) حذف تکراری
      const seen = new Set();
      const unique = [];

      for (const row of (rel || [])) {
        const post = row.posts;
        if (post && !seen.has(post.id)) {
          seen.add(post.id);
          unique.push(post);
          if (unique.length === 4) break;
        }
      }

      if (!unique.length) {
        grid.innerHTML = renderMessage(t('emptyLanguage'));
        return;
      }

      // ۴) نام دسته‌بندی هر کارت (ترجمه‌شده بر اساس slug)
      const cardCatMap = await fetchCardCategoryName(
        unique.map(p => p.id)
      );

      grid.innerHTML = unique.map(post =>
        renderCard(
          post,
          cardCatMap[post.id] || t('related'),
          currentLang
        )
      ).join('');

    } catch (err) {
      console.error('[related-posts] Error details:', {
        message: err?.message,
        details: err?.details,
        hint: err?.hint,
        code: err?.code,
        error: err
      });

      grid.innerHTML = renderMessage(t('error'));
    }
  }

  // ─── Fetch Category Names (translated) ─────────────────────

  async function fetchCardCategoryName(postIds) {
    if (!postIds.length) return {};

    const { data, error } = await supabase
      .from('post_categories')
      .select('post_id, categories!inner(slug, name)')
      .in('post_id', postIds);

    if (error) throw error;

    const map = {};

    for (const row of (data || [])) {
      if (!map[row.post_id]) {
        const cat = row.categories;
        // ابتدا از ترجمه‌ی i18n استفاده می‌کنیم، در نبود آن نام فارسی
        map[row.post_id] = window.i18n?.getCategoryLabel
          ? window.i18n.getCategoryLabel(cat?.slug, cat?.name)
          : (cat?.name || null);
      }
    }

    return map;
  }

  // ─── URL (بازنویسی‌شده) ────────────────────────────────────

  function blogUrl(lang, slug) {
    const prefix = lang === 'fa' ? '' : `/${lang}`;
    return `${prefix}/blog/${encodeURIComponent(slug)}/`;
  }

  // ─── Render ────────────────────────────────────────────────

  function renderMessage(message) {
    return `
      <p class="latest-posts-empty">
        ${escapeHtml(message)}
      </p>
    `;
  }

  function renderCard(post, categoryName, lang) {
    return `
      <a
        href="${escapeHtml(blogUrl(lang, post.slug))}"
        class="latest-post-card latest-post-card--warning"
      >
        <div class="latest-post-card__meta">
          <span class="latest-post-card__category">
            ${escapeHtml(categoryName)}
          </span>

          <span class="latest-post-card__divider">·</span>

          <time datetime="${escapeHtml(post.published_at || '')}">
            ${escapeHtml(formatDate(post.published_at, lang))}
          </time>
        </div>

        <h3 class="latest-post-card__title">
          ${escapeHtml(post.title || '')}
        </h3>

        <p class="latest-post-card__excerpt">
          ${escapeHtml(post.excerpt || '')}
        </p>

        <span class="latest-post-card__cta">
          ${escapeHtml(t('readMore'))}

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

  // ─── Date Formatting ───────────────────────────────────────

  function formatDate(iso, lang) {
    if (!iso) return '';
    try {
      const options = {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      };
      if (lang === 'ar') options.calendar = 'islamic-umalqura';

      let formatted = new Intl.DateTimeFormat(
        localeMap[lang] || 'en-US',
        options
      ).format(new Date(iso));

      if (lang === 'ar') {
        formatted = formatted.replace(/\s*هـ\.?/g, '').trim();
      }

      return formatted;
    } catch {
      return '';
    }
  }

  // ─── HTML Escape ───────────────────────────────────────────

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[char]
    );
  }

})();