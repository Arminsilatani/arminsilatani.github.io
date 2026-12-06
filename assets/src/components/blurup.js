/* :::::::::::::::::::::::::: BLUR-UP (LAZY IMAGE REVEAL) :::::::::::::::::::::::::: */
/* Self-contained. All visual styles applied inline — no external CSS required. */

(function () {
    'use strict';

    /* ---------- Config ---------- */

    const BLUR_PIXELS = 12;
    const DURATION_MS = 500;
    const OBSERVER_OPTIONS = {
        root: null,
        rootMargin: '200px 0px',
        threshold: 0,
    };

    const OBSERVER_SUPPORTED = typeof IntersectionObserver === 'function';
    const MUTATION_SUPPORTED = typeof MutationObserver === 'function';

    /* ---------- State ---------- */

    const processed = new WeakSet();
    const observer = OBSERVER_SUPPORTED
        ? new IntersectionObserver(handleIntersect, OBSERVER_OPTIONS)
        : null;

    /* ---------- Inline style helpers ---------- */

    /**
     * Applies the initial "blurred" visual state directly to the element.
     * Also exposes --blurup-blur / --blurup-dur as CSS variables, in case
     * you later prefer styling via CSS instead of inline.
     */
    function applyBlur(img) {
        img.style.setProperty('--blurup-blur', BLUR_PIXELS + 'px');
        img.style.setProperty('--blurup-dur', DURATION_MS + 'ms');
        img.style.filter = 'blur(' + BLUR_PIXELS + 'px)';
        img.style.transition = 'filter ' + DURATION_MS + 'ms ease-out';
        img.style.willChange = 'filter';
        img.setAttribute('data-blurup', 'true');
    }

    /**
     * Transitions the image out of the blurred state.
     * Safe to call multiple times (idempotent).
     */
    function applyLoaded(img) {
        if (img.classList.contains('blurup-loaded')) return;

        img.style.filter = 'blur(0px)';
        img.classList.add('blurup-loaded');

        /* Drop will-change shortly after the transition ends,
           so the browser can free the GPU layer. */
        setTimeout(function () {
            img.style.willChange = '';
        }, DURATION_MS + 80);
    }

    /* ---------- Load detection ---------- */

    function isSuccessfullyLoaded(img) {
        return img.complete && img.naturalWidth > 0;
    }

    /**
     * Calls `onDone` exactly once when the image finishes loading
     * (successfully OR with an error). Handles the case where the
     * load/error event already fired before this function ran.
     */
    function waitForLoad(img, onDone) {
        if (isSuccessfullyLoaded(img)) {
            onDone();
            return;
        }

        /* Already complete with zero width and not a pending lazy load:
           most likely a broken image — resolve immediately so it doesn't
           stay blurred forever on a broken-image icon. */
        if (img.complete && img.naturalWidth === 0 && img.getAttribute('loading') !== 'lazy') {
            onDone();
            return;
        }

        const finish = function () {
            onDone();
        };

        img.addEventListener('load', finish, { once: true });
        img.addEventListener('error', finish, { once: true });
    }

    /* ---------- Intersection handling ---------- */

    function handleIntersect(entries) {
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (!entry.isIntersecting) continue;

            const img = entry.target;
            if (observer) observer.unobserve(img);

            waitForLoad(img, function () {
                applyLoaded(img);
            });
        }
    }

    /* ---------- Image preparation ---------- */

    /**
     * Sets up a single <img> for blur-up:
     *  - inline blur styles
     *  - loading strategy (eager / lazy)
     *  - observer or direct load listener
     */
    function prepareImage(img) {
        if (!img || img.tagName !== 'IMG') return;
        if (img.hasAttribute('data-no-blurup')) return;
        if (processed.has(img)) return;
        processed.add(img);

        /* Already fully loaded before we got here (cache, SSR, etc.)
           → no blur flash, just mark it. */
        if (isSuccessfullyLoaded(img)) {
            img.setAttribute('data-blurup', 'true');
            img.classList.add('blurup-loaded');
            return;
        }

        /* Apply initial blurred look first, so any decode delay
           shows a blurred frame rather than an empty box. */
        applyBlur(img);

        const isAboveFold =
            !!img.closest('.hero-section') ||
            img.getAttribute('loading') === 'eager' ||
            img.getAttribute('fetchpriority') === 'high';

        if (isAboveFold) {
            img.setAttribute('loading', 'eager');
            waitForLoad(img, function () {
                applyLoaded(img);
            });
            return;
        }

        /* Below-the-fold → lazy + observe */
        if (!img.hasAttribute('loading')) {
            img.setAttribute('loading', 'lazy');
        }
        img.setAttribute('data-blurup-observe', 'true');

        if (observer) {
            observer.observe(img);
        } else {
            /* No IntersectionObserver support → just wait for load */
            waitForLoad(img, function () {
                applyLoaded(img);
            });
        }
    }

    /* ---------- Public scan (usable from other modules) ---------- */

    function scan(root) {
        const scope = root && root.nodeType ? root : document;

        if (scope.nodeType === 1 && scope.tagName === 'IMG') {
            prepareImage(scope);
            return;
        }

        if (typeof scope.querySelectorAll === 'function') {
            scope.querySelectorAll('img').forEach(prepareImage);
        }
    }

    /* ---------- Initial pass ---------- */

    scan(document);

    /* ---------- Watch for dynamic content ---------- */
    /* Covers related-posts, comments, auth-overlay, header/footer
       web components, and any other late-injected images. */

    if (MUTATION_SUPPORTED) {
        const mo = new MutationObserver(function (mutations) {
            for (let m = 0; m < mutations.length; m++) {
                const added = mutations[m].addedNodes;
                for (let n = 0; n < added.length; n++) {
                    const node = added[n];
                    if (node.nodeType !== 1) continue;

                    if (node.tagName === 'IMG') {
                        prepareImage(node);
                    } else if (node.querySelectorAll) {
                        node.querySelectorAll('img').forEach(prepareImage);
                    }
                }
            }
        });

        const startWatching = function () {
            if (document.body) {
                mo.observe(document.body, { childList: true, subtree: true });
            }
        };

        if (document.body) {
            startWatching();
        } else {
            document.addEventListener('DOMContentLoaded', startWatching, { once: true });
        }
    }

    /* ---------- Public API ---------- */

    window.blurup = {
        /** Process a single <img> element. */
        observe: prepareImage,
        /** Process all images inside `root` (defaults to document). */
        scan: scan,
        /** Expose config in case other scripts want to match timings. */
        BLUR_PIXELS: BLUR_PIXELS,
        DURATION_MS: DURATION_MS,
    };
})();