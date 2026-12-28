/* ==========================================================================
   /assets/src/core/portfolio-seo.js
   Portfolio · SEO results interactions
   - Rank tab filtering (default: rank 0, hides empty tabs)
   - Smooth scroll to first result on tab change
   - Sticky Dynamic Island tabs
   - Mobile: center active tab (except first/last)
   - Stats counter (auto targets from cards)
   - KD + Volume level coloring (auto from <bdi>)
   - Language badge normalization + translation auto-fill
   - Translation badge hidden when card lang === page lang
   - Lightbox for screenshots
   - Scroll reveal
   - RTL-aware keyboard navigation
   ========================================================================== */

(function () {
  "use strict";

  var LOG_PREFIX = "[portfolio-seo]";

  var log = function () {
    console.log.apply(console, [LOG_PREFIX].concat([].slice.call(arguments)));
  };

  var warn = function () {
    console.warn.apply(console, [LOG_PREFIX].concat([].slice.call(arguments)));
  };

  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------------------------------------------------------------
     Utilities
  --------------------------------------------------------------- */

  var FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

  var getPageLang = function () {
    var lang = (document.documentElement.lang || "").toLowerCase().trim();
    if (lang) return lang.split("-")[0];
    var m = window.location.pathname.match(/^\/(fa|en|ar|tr|de|it)(\/|$)/i);
    return m ? m[1].toLowerCase() : "en";
  };

  var toFaDigits = function (value) {
    var str = String(value);
    if (getPageLang() !== "fa") return str;
    return str.replace(/\d/g, function (digit) {
      return FA_DIGITS[Number(digit)];
    });
  };

  // "۳۲۰" → 320 | "۲.۴K" → 2400 | "--" → NaN
  var parseFaNumber = function (text) {
    if (!text) return NaN;

    var normalized = String(text)
      .replace(/[۰-۹]/g, function (d) {
        return String("۰۱۲۳۴۵۶۷۸۹".indexOf(d));
      })
      .replace(/[Kk]/g, "000")
      .replace(/[,\s]/g, "")
      .trim();

    if (normalized === "" || normalized === "--") return NaN;

    return parseInt(normalized, 10);
  };

  var isMobile = function () {
    return window.matchMedia("(max-width: 767px)").matches;
  };

  var getStickyTop = function () {
    return isMobile() ? 8 : 16;
  };

  /* ---------------------------------------------------------------
     1. Card stats — level coloring
     Formula:
       KD:     <40 low | 40–69 mid | >=70 high | -- none
       Volume: <500 low | 500–1999 mid | >=2000 high | -- none
  --------------------------------------------------------------- */

  var initCardLevels = function () {
    var kdLevel = function (num) {
      if (num < 40) return "low";
      if (num < 70) return "mid";
      return "high";
    };

    var volLevel = function (num) {
      if (num < 500) return "low";
      if (num < 2000) return "mid";
      return "high";
    };

    var apply = function (selector, levelFn) {
      document.querySelectorAll(selector).forEach(function (el) {
        var bdi = el.querySelector("bdi");
        var num = parseFaNumber(bdi ? bdi.textContent : "");

        el.dataset.level = isNaN(num) ? "none" : levelFn(num);
      });
    };

    apply(".seo-card__stat--kd", kdLevel);
    apply(".seo-card__stat--vol", volLevel);
  };

  /* ---------------------------------------------------------------
     1b. Language badge + Translation badge
     - Normalizes lang code to UPPERCASE inside <bdi>
     - Fills translation <bdi> from data-trans (badge or card) if empty
  --------------------------------------------------------------- */

  var initLangBadges = function () {
    // Language badge — uppercase code
    document.querySelectorAll(".seo-card__stat--lang").forEach(function (el) {
      var lang = (el.dataset.lang || "").trim().toLowerCase();
      if (!lang) return;
      el.dataset.lang = lang;

      var bdi = el.querySelector("bdi");
      if (bdi) bdi.textContent = lang.toUpperCase();
    });

    // Translation badge — fill from data-trans if empty
    document.querySelectorAll(".seo-card__stat--trans").forEach(function (el) {
      var card = el.closest("[data-seo-card]");
      var bdi = el.querySelector("bdi");
      if (!bdi) return;

      var trans =
        el.dataset.trans || (card && card.dataset.trans) || "";

      if (trans && !bdi.textContent.trim()) {
        bdi.textContent = trans;
      }
    });
  };

  /* ---------------------------------------------------------------
     1c. Translation visibility
     - If card lang === page lang → hide translation badge completely
     - Otherwise → show it
     - Uses both `hidden` attribute and inline display:none
  --------------------------------------------------------------- */

  var initTranslationVisibility = function () {
    var pageLang = getPageLang();

    document.querySelectorAll("[data-seo-card]").forEach(function (card) {
      var langBadge = card.querySelector(".seo-card__stat--lang");
      var transBadge = card.querySelector(".seo-card__stat--trans");

      if (!langBadge || !transBadge) return;

      var cardLang = (langBadge.dataset.lang || "").trim().toLowerCase();
      if (!cardLang) return;

      var isSameLang = cardLang === pageLang;

      if (isSameLang) {
        transBadge.setAttribute("hidden", "");
        transBadge.style.display = "none";
      } else {
        transBadge.removeAttribute("hidden");
        transBadge.style.display = "";
      }
    });
  };

  /* ---------------------------------------------------------------
   1d. مرتب‌سازی کارت‌ها
   - اولویت ۱: هم‌زبانی با صفحه (زبان کارت === زبان صفحه) → اول
   - اولویت ۲: تعداد کلمه‌ی کمتر در کلمه کلیدی → اول
   - اولویت ۳: rank کمتر (به‌عنوان tie-breaker)
--------------------------------------------------------------- */

var initCardSorting = function () {
  var pageLang = getPageLang();

  // پیدا کردن گرید
  var grid = document.querySelector(".seo-grid");
  if (!grid) return;

  // گرفتن همه‌ی کارت‌ها
  var cards = Array.prototype.slice.call(
    grid.querySelectorAll("[data-seo-card]")
  );
  if (!cards.length) return;

  // تابع شمارش کلمات (با پشتیبانی از فارسی/عربی/انگلیسی)
  var countWords = function (text) {
    if (!text) return 0;
    var trimmed = String(text).trim();
    if (!trimmed) return 0;
    // جدا کردن بر اساس فاصله، نیم‌فاصله (ZWNJ)، و کاراکترهای جداکننده
    return trimmed
      .replace(/[\u200c\u200d]/g, " ")   // نیم‌فاصله → فاصله
      .split(/\s+/)
      .filter(function (w) {
        return w.length > 0;
      }).length;
  };

  // محاسبه‌ی کلید مرتب‌سازی برای هر کارت
  var getSortKey = function (card) {
    var langBadge = card.querySelector(".seo-card__stat--lang");
    var cardLang = langBadge
      ? (langBadge.dataset.lang || "").trim().toLowerCase()
      : "";

    var queryEl = card.querySelector(".seo-card__query");
    var queryText = queryEl ? queryEl.textContent.trim() : "";

    var rank = parseInt(card.dataset.rank, 10);
    if (isNaN(rank)) rank = 999;

    return {
      sameLang: cardLang === pageLang ? 0 : 1,   // 0 = هم‌زبان (اول)
      wordCount: countWords(queryText),           // کمتر = اول
      rank: rank,                                 // tie-breaker
      el: card
    };
  };

  // مرتب‌سازی
  var sorted = cards.map(getSortKey).sort(function (a, b) {
    // اولویت ۱: هم‌زبانی
    if (a.sameLang !== b.sameLang) return a.sameLang - b.sameLang;
    // اولویت ۲: تعداد کلمه کمتر
    if (a.wordCount !== b.wordCount) return a.wordCount - b.wordCount;
    // اولویت ۳: rank کمتر
    return a.rank - b.rank;
  });

  // اعمال ترتیب جدید به DOM
  var fragment = document.createDocumentFragment();
  sorted.forEach(function (item) {
    fragment.appendChild(item.el);
  });
  grid.appendChild(fragment);

  log("Cards sorted:", sorted.length);
};

  /* ---------------------------------------------------------------
     2. Stats counter (animated count-up on reveal)
     Targets are computed from actual cards, not hardcoded.
  --------------------------------------------------------------- */

  var initCounters = function () {
    var counters = document.querySelectorAll("[data-seo-counter]");
    if (!counters.length) return;

    var cards = document.querySelectorAll("[data-seo-card]");
    var byRank = function (rank) {
      return document.querySelectorAll(
        '[data-seo-card][data-rank="' + rank + '"]'
      ).length;
    };

    var targets = [byRank("0"), byRank("1"), cards.length];

    counters.forEach(function (el, index) {
      if (targets[index] !== undefined) {
        el.dataset.target = String(targets[index]);
      }
    });

    var animate = function (el) {
      if (el.dataset.counted === "true") return;
      el.dataset.counted = "true";

      var valueEl = el.querySelector(".seo-stat__value");
      if (!valueEl) return;

      var target = parseInt(el.dataset.target, 10) || 0;
      var suffix = el.dataset.suffix || "";

      if (prefersReducedMotion) {
        valueEl.textContent = toFaDigits(target) + suffix;
        return;
      }

      var duration = 1400;
      var start = null;

      var easeOut = function (t) {
        return 1 - Math.pow(1 - t, 3);
      };

      var step = function (ts) {
        if (!start) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var current = Math.round(easeOut(progress) * target);
        valueEl.textContent = toFaDigits(current) + suffix;

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          valueEl.textContent = toFaDigits(target) + suffix;
        }
      };

      requestAnimationFrame(step);
    };

    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      counters.forEach(animate);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animate(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach(function (el) {
      observer.observe(el);
    });
  };

  /* ---------------------------------------------------------------
     3. Smooth scroll helper
     - Scrolls to first visible result card, leaving room for the pill
  --------------------------------------------------------------- */

  var smoothScrollToFirstResult = function (cards, stickyTop) {
    if (prefersReducedMotion) return;

    var firstCard = null;
    for (var i = 0; i < cards.length; i++) {
      if (!cards[i].hasAttribute("hidden")) {
        firstCard = cards[i];
        break;
      }
    }
    if (!firstCard) return;

    var offset = stickyTop + 150; // پیل + فاصله
    var y =
      firstCard.getBoundingClientRect().top + window.pageYOffset - offset;

    if (y < 0) y = 0;

    window.scrollTo({ top: y, behavior: "smooth" });
  };

  /* ---------------------------------------------------------------
     3b. Tabs drag-to-scroll (desktop)
  --------------------------------------------------------------- */

  var initTabsDrag = function (tabsList) {
    if (!tabsList) return;

    var scroller = tabsList;

    var isDown = false;
    var startX = 0;
    var scrollLeft = 0;
    var moved = false;

    scroller.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      isDown = true;
      moved = false;
      startX = e.pageX - scroller.offsetLeft;
      scrollLeft = scroller.scrollLeft;
      scroller.style.cursor = "grabbing";
    });

    scroller.addEventListener("mouseleave", function () {
      isDown = false;
      scroller.style.cursor = "";
    });

    scroller.addEventListener("mouseup", function () {
      isDown = false;
      scroller.style.cursor = "";
    });

    scroller.addEventListener("mousemove", function (e) {
      if (!isDown) return;
      e.preventDefault();
      var x = e.pageX - scroller.offsetLeft;
      var walk = x - startX;
      if (Math.abs(walk) > 3) moved = true;
      scroller.scrollLeft = scrollLeft - walk;
    });

    scroller.addEventListener(
      "click",
      function (e) {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
          moved = false;
        }
      },
      true
    );
  };

  /* ---------------------------------------------------------------
     4. Mobile: center the active tab
     - Skips first and last tabs
  --------------------------------------------------------------- */

  var centerActiveTab = function (tabsList, tabs) {
    if (!tabsList) return;

    var scroller = tabsList;
    var active = tabsList.querySelector(".seo-tab.is-active");
    if (!active) return;

    var index = tabs.indexOf(active);

    // تب اول → برگرد به ابتدا
    if (index === 0) {
      scroller.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }

    // تب آخر → برگرد به انتها
    if (index === tabs.length - 1) {
      scroller.scrollTo({ left: scroller.scrollWidth, behavior: "smooth" });
      return;
    }

    // فقط در موبایل وسط‌چین کن
    if (!isMobile()) return;

    var tabRect = active.getBoundingClientRect();
    var listRect = tabsList.getBoundingClientRect();

    var target =
      scroller.scrollLeft +
      (tabRect.left - listRect.left) -
      (listRect.width - tabRect.width) / 2;

    scroller.scrollTo({ left: target, behavior: "smooth" });
  };

  /* ---------------------------------------------------------------
     5. Rank filtering
     - Empty tabs are hidden completely (removed from tab order).
     - Default tab falls back to the first visible tab.
     - On user tab change: smooth scroll to first result + center tab.
  --------------------------------------------------------------- */

  var initFilters = function () {
    var root = document.querySelector("[data-seo-root]") || document;
    var tabsList = root.querySelector(".seo-tabs");
    var pageLang = getPageLang();
    var isRtlLang = pageLang === "fa" || pageLang === "ar";

    if (tabsList) {
      tabsList.style.direction = isRtlLang ? "rtl" : "ltr";
      initTabsDrag(tabsList);
    }

    var allTabs = Array.prototype.slice.call(
      root.querySelectorAll("[data-seo-tab]")
    );
    var cards = Array.prototype.slice.call(
      root.querySelectorAll("[data-seo-card]")
    );
    var empty = root.querySelector("[data-seo-empty]");

    if (!allTabs.length) {
      warn("No tabs found ([data-seo-tab])");
      return;
    }

    if (!cards.length) {
      warn("No cards found ([data-seo-card])");
      return;
    }

    var isRTL = function () {
      if (!tabsList) return false;
      return getComputedStyle(tabsList).direction === "rtl";
    };

    /* --- Count cards per rank once (O(n)) --- */
    var countByRank = {};
    cards.forEach(function (card) {
      var rank = card.dataset.rank;
      countByRank[rank] = (countByRank[rank] || 0) + 1;
    });

    /* --- Fill tab counts + hide empty tabs --- */
/* --- Fill tab counts + mark empty tabs as disabled (visible but off) --- */
var tabs = [];

allTabs.forEach(function (tab) {
  var rank = tab.dataset.seoTab;
  var count = countByRank[rank] || 0;

  // Update count display (unchanged)
  var countEl = tab.querySelector(".seo-tab__count");
  if (countEl) {
    var numEl = countEl.querySelector(".seo-tab__num");
    var unitEl = countEl.querySelector(".seo-tab__unit");

    if (numEl) {
      numEl.textContent = toFaDigits(count);
    } else {
      countEl.textContent = toFaDigits(count);
    }

    if (unitEl) {
      var lang = getPageLang();
      if (lang === "en") {
        unitEl.textContent = count === 1 ? "result" : "results";
      } else if (lang === "de") {
        unitEl.textContent = count === 1 ? "Ergebnis" : "Ergebnisse";
      } else if (lang === "it") {
        unitEl.textContent = count === 1 ? "risultato" : "risultati";
      } else if (lang === "tr") {
        unitEl.textContent = count === 1 ? "sonuç" : "sonuç";
      } else if (lang === "ar") {
        unitEl.textContent = count === 1 ? "نتيجة" : "نتائج";
      } else {
        unitEl.textContent = count === 1 ? "نتیجه" : "نتیجه";
      }
    }
  }

  // Always keep the tab visible (never hide it)
  var li = tab.closest("li");
  if (li) {
    li.removeAttribute("hidden");
    li.style.display = "";
  }
  tab.removeAttribute("hidden");
  tab.style.display = "";

  // Empty tab → show as disabled (dimmed, non-interactive)
  if (count === 0) {
    tab.classList.add("is-disabled");
    tab.classList.remove("is-active");
    tab.setAttribute("aria-disabled", "true");
    tab.setAttribute("aria-selected", "false");
    tab.setAttribute("tabindex", "-1");

    // Prevent focus on click (so it visually stays "off").
    // Note: we do NOT use the `disabled` attribute — that would
    // swallow mousedown/touchstart and break drag-to-scroll.
    tab.addEventListener("mousedown", function (e) {
      e.preventDefault();
    });
    return; // don't include in interactive tabs
  }

  // Enabled tab → clear any previous disabled state
  tab.classList.remove("is-disabled");
  tab.removeAttribute("aria-disabled");
  tabs.push(tab);
});

    if (!tabs.length) {
      warn("All tabs are empty — nothing to show.");
      if (empty) {
        empty.removeAttribute("hidden");
        empty.style.display = "";
      }
      return;
    }

    /* --- Apply filter --- */
    var applyFilter = function (rank) {
      var visible = 0;

      cards.forEach(function (card) {
        var match = card.dataset.rank === rank;

        if (match) {
          card.removeAttribute("hidden");
          card.style.display = "";
          visible += 1;

          if (!prefersReducedMotion) {
            card.classList.remove("is-entering");
            void card.offsetWidth;
            card.classList.add("is-entering");
          }
        } else {
          card.setAttribute("hidden", "");
          card.style.display = "none";
          card.classList.remove("is-entering");
        }
      });

      tabs.forEach(function (tab) {
        var active = tab.dataset.seoTab === rank;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.setAttribute("tabindex", active ? "0" : "-1");
      });

      if (empty) {
        var showEmpty = visible === 0;
        empty.toggleAttribute("hidden", !showEmpty);
        empty.style.display = showEmpty ? "" : "none";
      }
    };

    /* --- User-driven filter change (click / keyboard) --- */
    var userSelect = function (rank) {
      applyFilter(rank);
      smoothScrollToFirstResult(cards, getStickyTop());
      centerActiveTab(tabsList, tabs);

      // اگر تب اول انتخاب شد، اسکرول افقی را به ابتدا برگردان
      if (tabsList) {
        var activeTab = tabsList.querySelector(".seo-tab.is-active");
        if (activeTab && tabs.indexOf(activeTab) === 0) {
          tabsList.scrollTo({ left: 0, behavior: "smooth" });
        }
      }
    };

    /* --- Click + keyboard navigation --- */
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function (event) {
        event.preventDefault();
        userSelect(tab.dataset.seoTab);
      });

      tab.addEventListener("keydown", function (event) {
        var index = tabs.indexOf(tab);
        var next = null;
        var rtl = isRTL();

        var forwardKey = rtl ? "ArrowLeft" : "ArrowRight";
        var backwardKey = rtl ? "ArrowRight" : "ArrowLeft";

        if (event.key === forwardKey || event.key === backwardKey) {
          var direction = event.key === forwardKey ? 1 : -1;
          next = tabs[(index + direction + tabs.length) % tabs.length];
        } else if (event.key === "Home") {
          next = tabs[0];
        } else if (event.key === "End") {
          next = tabs[tabs.length - 1];
        }

        if (next) {
          event.preventDefault();
          next.focus();
          next.click();
        }
      });
    });

    /* --- Default tab (fallback to first visible) --- */
    var defaultTab = tabs.find(function (tab) {
      return tab.hasAttribute("data-seo-default");
    });

    var initial =
      (defaultTab && defaultTab.dataset.seoTab) || tabs[0].dataset.seoTab;

    applyFilter(initial);

    if (tabsList) tabsList.scrollLeft = 0;

    /* --- Mobile: reset scroll + center initial (if needed) --- */
    if (tabsList && isMobile()) {
      requestAnimationFrame(function () {
        tabsList.scrollLeft = 0;
        centerActiveTab(tabsList, tabs);
      });
    }
  };

  /* ---------------------------------------------------------------
     6. Sticky island state
     - Wraps ul.seo-tabs in [data-seo-tabs-wrap] if not already
     - Adds .is-stuck when the pill is pinned to the top
  --------------------------------------------------------------- */

  var initStickyTabs = function () {
    var tabsList = document.querySelector(".seo-tabs");
    if (!tabsList) return;

    var wrap = document.querySelector("[data-seo-tabs-wrap]");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "seo-tabs-sticky-wrap";
      wrap.setAttribute("data-seo-tabs-wrap", "");
      tabsList.parentElement.insertBefore(wrap, tabsList);
    }
    if (tabsList.parentElement !== wrap) {
      wrap.appendChild(tabsList);
    }

    var ticking = false;
    var update = function () {
      var rect = wrap.getBoundingClientRect();
      wrap.classList.toggle("is-stuck", rect.top <= getStickyTop() + 1);
      ticking = false;
    };
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();
  };

  /* ---------------------------------------------------------------
     7. Lightbox
  --------------------------------------------------------------- */

  var initLightbox = function () {
    var lightbox = document.querySelector("[data-seo-lightbox]");
    if (!lightbox) {
      warn("Lightbox not found ([data-seo-lightbox])");
      return;
    }

    var titleEl = lightbox.querySelector("[data-seo-lightbox-title]");
    var imgEl = lightbox.querySelector("[data-seo-lightbox-img]");
    var closeBtn = lightbox.querySelector("[data-seo-lightbox-close]");
    var lastFocused = null;

    var open = function (card) {
      var img = card.querySelector("img");
      if (!img) return;

      var queryEl = card.querySelector(".seo-card__query");

      var title =
        card.dataset.title ||
        (queryEl ? queryEl.textContent.trim() : "") ||
        img.alt ||
        "";

      if (titleEl) titleEl.textContent = title;

      if (imgEl) {
        imgEl.src = card.dataset.full || img.currentSrc || img.src;
        imgEl.alt = img.alt || title;
      }

      lastFocused = document.activeElement;
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";

      if (closeBtn) closeBtn.focus();
    };

    var close = function () {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";

      if (imgEl) imgEl.src = "";

      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    document.addEventListener("click", function (event) {
      var target = event.target;
      if (!(target instanceof Element)) return;

      var card = target.closest("[data-seo-card]");
      if (card) open(card);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
        close();
        return;
      }

      if (event.key !== "Enter" && event.key !== " ") return;

      var target = event.target;
      if (!(target instanceof Element)) return;

      var card = target.closest("[data-seo-card]");
      if (card) {
        event.preventDefault();
        open(card);
      }
    });

    if (closeBtn) closeBtn.addEventListener("click", close);

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) close();
    });
  };

  /* ---------------------------------------------------------------
     8. Scroll reveal
  --------------------------------------------------------------- */

  var initReveal = function () {
    var items = document.querySelectorAll(".seo-reveal");
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(items, function (element) {
        element.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 }
    );

    Array.prototype.forEach.call(items, function (element) {
      observer.observe(element);
    });
  };

  /* ---------------------------------------------------------------
     Boot
  --------------------------------------------------------------- */

var boot = function () {
  try {
    initCardLevels();              // 1) رنگ بج‌های KD + Volume
    initLangBadges();              // 1b) نرمال‌سازی بج زبان + پر کردن ترجمه
    initTranslationVisibility();   // 1c) مخفی‌کردن ترجمه وقتی زبان یکسانه
    initCardSorting();             // 1d) مرتب‌سازی کارت‌ها
    initCounters();                // 2) شمارنده‌ها
    initStickyTabs();              // 3) پیل چسبان
    initFilters();                 // 4) تب‌ها
    initLightbox();                // 5) لایت‌باکس
    initReveal();                  // 6) انیمیشن ورود
  } catch (error) {
    console.error(LOG_PREFIX, "Boot failed:", error);
  }
};

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();