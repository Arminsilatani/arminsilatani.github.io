/* ==========================================================================
   /assets/src/core/portfolio-seo.js
   Portfolio · SEO results interactions
   - Rank tab filtering (default: rank 0, hides empty tabs)
   - Stats counter (auto targets from cards)
   - KD + Volume level coloring (auto from <bdi>)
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

  var toFaDigits = function (value) {
    return String(value).replace(/\d/g, function (digit) {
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
     3. Rank filtering
     - Empty tabs are hidden completely (removed from tab order).
     - Default tab falls back to the first visible tab.
  --------------------------------------------------------------- */

  var initFilters = function () {
    var root = document.querySelector("[data-seo-root]") || document;
    var tabsList = root.querySelector(".seo-tabs");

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
    var tabs = [];

    allTabs.forEach(function (tab) {
      var rank = tab.dataset.seoTab;
      var count = countByRank[rank] || 0;

      // Update count display
      var countEl = tab.querySelector(".seo-tab__count");
      if (countEl) {
        var numEl = countEl.querySelector(".seo-tab__num");
        if (numEl) {
          numEl.textContent = toFaDigits(count);
        } else {
          countEl.textContent = toFaDigits(count);
        }
      }

      // Hide empty tab completely
      var li = tab.closest("li");
      if (count === 0) {
        if (li) {
          li.setAttribute("hidden", "");
          li.style.display = "none";
        } else {
          tab.setAttribute("hidden", "");
          tab.style.display = "none";
        }
        return; // don't include in active tabs
      }

      // Ensure visible
      if (li) {
        li.removeAttribute("hidden");
        li.style.display = "";
      } else {
        tab.removeAttribute("hidden");
        tab.style.display = "";
      }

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

    /* --- Click + keyboard navigation --- */
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function (event) {
        event.preventDefault();
        applyFilter(tab.dataset.seoTab);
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

    /* --- Mobile scroll reset --- */
    if (tabsList && window.matchMedia("(max-width: 767px)").matches) {
      requestAnimationFrame(function () {
        tabsList.scrollLeft = 0;
      });
    }
  };

  /* ---------------------------------------------------------------
     4. Lightbox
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
     5. Scroll reveal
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
      log("Booting...");

      initCardLevels();   // 1) رنگ بج‌ها
      initCounters();     // 2) شمارنده‌ها (با هدف‌های خودکار)
      initFilters();      // 3) تب‌ها (تب‌های خالی مخفی می‌شوند)
      initLightbox();     // 4) لایت‌باکس
      initReveal();       // 5) انیمیشن ورود

      log("Boot complete");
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