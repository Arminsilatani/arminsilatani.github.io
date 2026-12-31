
// /assets/src/components/comments.js
// Contains: <comments-section> custom element + all comments logic

(async function () {
    'use strict';

    // ═══════════════════════════════════════════════════════════
    //  I18N
    // ═══════════════════════════════════════════════════════════

    const i18n = window.i18n;
    const t = i18n?.t || ((key) => key);
    const currentLang = i18n?.detectLang?.() || 'fa';

    function toLocalizedNum(n) {
        return new Intl.NumberFormat(currentLang).format(n);
    }

    // ═══════════════════════════════════════════════════════════
    //  CUSTOM ELEMENT — renders the comments section HTML
    // ═══════════════════════════════════════════════════════════

    class CommentsSection extends HTMLElement {
        connectedCallback() {
            if (this.dataset.rendered) return;
            this.dataset.rendered = '1';

            const slug = this.getAttribute('post-slug') || '';
            const loginUrl = `${i18n?.getLangUrl?.(currentLang) || '/'}login/`;

            this.innerHTML = `
                <section class="comments-section">
                    <div class="container-1080">

                        <header class="comments-header reveal-up">
                            <span class="eyebrow">
                                <span class="comment-count">${t('comments.eyebrow')}</span>
                            </span>
                            <h2 class="section-title split-title">${t('comments.heading')}</h2>
                        </header>

                        <div class="comment-form-wrapper reveal-up">
                            <form class="comment-form" id="commentForm">

                                <input type="hidden" name="post_slug" value="${escapeHtml(slug)}" />

                                <div class="comment-composer">

                                    <div class="comment-composer__identity" id="commentIdentity" hidden>
                                        <div class="comment-composer__identity-avatar" id="commentIdentityAvatar"></div>
                                        <strong class="comment-composer__identity-name" id="commentIdentityName"></strong>
                                    </div>

                                    <div class="comment-composer__name-row" id="commentNameGroup">

                                        <span class="comment-composer__name-label">
                                            ${t('comments.nameLabel')}
                                        </span>

                                        <input
                                            type="text"
                                            name="author_name"
                                            class="comment-composer__name-input"
                                            autocomplete="off"
                                            required
                                        />

                                        <span class="comment-composer__login-hint">
                                            ${t('comments.loginQuestion')}
                                            <a href="${loginUrl}">${t('comments.login')}</a>
                                        </span>

                                    </div>

                                    <div class="comment-composer__body">

                                        <div class="comment-composer__comment-row">
                                            <span class="comment-composer__comment-label">
                                                ${t('comments.commentLabel')}
                                            </span>

                                            <textarea name="content" autocomplete="off" required></textarea>
                                        </div>

                                        <button
                                            type="submit"
                                            class="comment-composer__submit"
                                            aria-label="${t('comments.submit')}"
                                            data-cursor="empty"
                                        >
                                            <div class="comment-submit-lottie" id="commentSubmitLottie"></div>
                                            <span class="comment-submit-fallback">${t('comments.submit')}</span>
                                        </button>

                                    </div>
                                </div>
                            </form>
                        </div>

                        <ol class="comment-list" data-post-slug="${escapeHtml(slug)}"></ol>

                    </div>
                </section>
            `;
        }
    }

    // ═══════════════════════════════════════════════════════════
    //  HELPERS
    // ═══════════════════════════════════════════════════════════

    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, m => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[m]));
    }

    function formatDate(iso) {
        try {
            const localeMap = {
                fa: 'fa-IR',
                en: 'en-US',
                ar: 'ar',
                tr: 'tr-TR',
                de: 'de-DE',
                it: 'it-IT'
            };

            return new Intl.DateTimeFormat(localeMap[currentLang] || 'fa-IR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            }).format(new Date(iso));

        } catch {
            return iso;
        }
    }

    function notify(msg, type) {
        const fns = ['showToast', 'toast', 'notify', 'showNotification'];

        for (const fn of fns) {
            if (typeof window[fn] === 'function') {
                try {
                    window[fn](msg, type);
                    return;
                } catch (e) {}
            }
        }

        if (type === 'error') alert(msg);
    }

    if (!customElements.get('comments-section')) {
        customElements.define('comments-section', CommentsSection);
    }

    // Wait one tick so the custom element can render its innerHTML.
    await new Promise(resolve => setTimeout(resolve, 0));

    // ═══════════════════════════════════════════════════════════
    //  COMMENTS LOGIC
    // ═══════════════════════════════════════════════════════════

    const sb = window.supabaseClient;

    if (!sb) {
        console.warn('[comments] supabaseClient not found');
        return;
    }

    const list = document.querySelector('.comment-list');

    if (!list) return;

    const postSlug = list.dataset.postSlug || '';

    if (!postSlug) {
        console.warn('[comments] data-post-slug missing');
        return;
    }

    const form = document.querySelector('#commentForm');
    const countEl = document.querySelector('.comment-count');

    let currentUser = null;
    let submitAnim = null;

    // ─── Register post view ──────────────────────────────────

    const { error: viewError } = await sb.rpc('increment_post_view', {
        p_slug: postSlug
    });

    if (viewError) {
        console.error('[comments] view count:', viewError);
    }

    // ═══════════════════════════════════════════════════════════
    //  LOTTIE ANIMATION
    // ═══════════════════════════════════════════════════════════

    function createSubmitAnimation(container, btn) {
        try {
            if (!window.lottie) {
                btn.classList.add('is-fallback');
                return;
            }

            submitAnim = window.lottie.loadAnimation({
                container,
                renderer: 'svg',
                loop: false,
                autoplay: false,
                path: '/assets/lottie/download.json'
            });

            submitAnim.addEventListener('DOMLoaded', () => {
                container.style.opacity = '1';
            });

            submitAnim.addEventListener('data_failed', () => {
                console.warn('[comments] lottie data failed to load');
                btn.classList.add('is-fallback');
            });

            submitAnim.addEventListener('error', (e) => {
                console.warn('[comments] lottie error:', e);
                btn.classList.add('is-fallback');
            });

        } catch (e) {
            console.error('[comments] lottie init error:', e);
            btn.classList.add('is-fallback');
        }
    }

    function initSubmitLottie() {
        const container = document.querySelector('#commentSubmitLottie');
        const btn = document.querySelector('.comment-composer__submit');

        if (!container || !btn) return;

        if (window.lottie) {
            createSubmitAnimation(container, btn);
            return;
        }

        let attempts = 0;

        const check = setInterval(() => {
            attempts++;

            if (window.lottie) {
                clearInterval(check);
                createSubmitAnimation(container, btn);

            } else if (attempts >= 40) {
                clearInterval(check);
                console.warn('[comments] lottie did not load after 4s, using fallback');
                btn.classList.add('is-fallback');
            }

        }, 100);
    }

    // ═══════════════════════════════════════════════════════════
    //  AUTH UI
    // ═══════════════════════════════════════════════════════════

    async function refreshAuthUI() {
        const { data: { session } = {} } = await sb.auth.getSession();

        currentUser = session?.user || null;

        const nameRow = document.querySelector('#commentNameGroup');
        const nameInput = document.querySelector('.comment-composer__name-input');
        const identity = document.querySelector('#commentIdentity');
        const identityAvatar = document.querySelector('#commentIdentityAvatar');
        const identityName = document.querySelector('#commentIdentityName');

        if (!nameRow) return;

        if (!currentUser) {
            nameRow.hidden = false;

            if (nameInput) nameInput.required = true;
            if (identity) identity.hidden = true;

            return;
        }

        nameRow.hidden = true;

        if (nameInput) nameInput.required = false;
        if (identity) identity.hidden = false;

        const meta = currentUser.user_metadata || {};

        let profile = null;

        try {
            const { data, error } = await sb
                .from('profiles')
                .select('*')
                .eq('id', currentUser.id)
                .maybeSingle();

            if (error) {
                console.warn('[comments] profile fetch:', error);
            }

            profile = data;

        } catch (e) {
            console.warn('[comments] profile fetch:', e);
        }

        const firstName = profile?.first_name || meta.first_name || '';
        const lastName = profile?.last_name || meta.last_name || '';

        const fullName =
            profile?.full_name ||
            meta.full_name ||
            [firstName, lastName].filter(Boolean).join(' ') ||
            meta.name ||
            meta.display_name ||
            currentUser.email?.split('@')[0] ||
            'User';

        if (identityName) {
            identityName.textContent = fullName;
        }

        const avatarUrl =
            profile?.photo_url ||
            profile?.avatar_url ||
            meta.avatar_url ||
            meta.picture ||
            null;

        if (identityAvatar) {
            if (avatarUrl) {
                identityAvatar.textContent = '';

                const img = document.createElement('img');

                img.src = avatarUrl;
                img.alt = '';
                img.loading = 'lazy';

                img.addEventListener('error', () => {
                    identityAvatar.textContent =
                        (fullName.trim().charAt(0) || '?').toUpperCase();
                });

                identityAvatar.appendChild(img);

            } else {
                identityAvatar.textContent =
                    (fullName.trim().charAt(0) || '?').toUpperCase();
            }
        }
    }

    // ═══════════════════════════════════════════════════════════
    //  LOAD COMMENTS
    // ═══════════════════════════════════════════════════════════

    async function load() {
        const { data, error } = await sb
            .from('comments')
            .select('*')
            .eq('post_slug', postSlug)
            .eq('is_approved', true)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('[comments] load:', error);
            return;
        }

        render(data || []);
        revealComments();
            renderHeroBadge(data || []);
    }

    // ═══════════════════════════════════════════════════════════
    //  RENDER
    // ═══════════════════════════════════════════════════════════

    function render(comments) {
        const roots = comments.filter(c => !c.parent_id);
        const repliesMap = {};

        comments.forEach(c => {
            if (c.parent_id) {
                (repliesMap[c.parent_id] = repliesMap[c.parent_id] || []).push(c);
            }
        });

        list.innerHTML = '';

        roots.forEach(c => {
            list.appendChild(buildComment(c, repliesMap[c.id] || []));
        });

        if (countEl) {
            countEl.textContent = comments.length === 0
                ? t('comments.emptyCount')
                : t('comments.count', {
                    count: toLocalizedNum(comments.length)
                });
        }
    }

    function buildComment(c, replies) {
        const li = document.createElement('li');

        li.className = 'comment';
        li.dataset.commentId = c.id;

        li.innerHTML = `
            <article class="comment__inner">

                ${buildAvatar(c)}

                <div class="comment__content">

                    <header class="comment__head">
                        <strong class="comment__author">${escapeHtml(c.author_name)}</strong>

                        ${c.is_author
                            ? `<span class="comment__badge">${t('comments.author')}</span>`
                            : ''}

                        <span class="comment__sep">·</span>

                        <time class="comment__date" datetime="${escapeHtml(c.created_at)}">
                            ${formatDate(c.created_at)}
                        </time>
                    </header>

                    <p class="comment__text">${escapeHtml(c.content)}</p>

                    <button
                        type="button"
                        class="comment__reply-btn"
                        data-action="reply"
                    >${t('comments.reply')}</button>

                </div>
            </article>
        `;

        if (replies.length) {
            const ol = document.createElement('ol');

            ol.className = 'comment__replies';

            replies.forEach(r => {
                ol.appendChild(buildComment(r, []));
            });

            li.appendChild(ol);
        }

        return li;
    }

    function buildAvatar(c) {
        if (c.user_avatar) {
            return `
                <img
                    class="comment__avatar"
                    src="${escapeHtml(c.user_avatar)}"
                    alt=""
                    loading="lazy"
                />
            `;
        }

        const initial = (c.author_name || '?').trim().charAt(0).toUpperCase();

        return `
            <div class="comment__avatar comment__avatar--initial">
                ${escapeHtml(initial)}
            </div>
        `;
    }

    /* ═══════════════════════════════════════════════════════════
   HERO COMMENTS BADGE
   ═══════════════════════════════════════════════════════════ */

function renderHeroBadge(comments, ratingAvg = null) {
    const badge = document.querySelector('[data-comments-badge]');
    if (!badge) return;

    // ۳ آواتار (اولویت با کسایی که user_avatar دارن)
    const withAvatar = comments.filter(c => c.user_avatar);
    const withoutAvatar = comments.filter(c => !c.user_avatar);
    const picked = [...withAvatar, ...withoutAvatar].slice(0, 3);

    const avatarsHtml = picked.map(c => {
        if (c.user_avatar) {
            return `<img class="hero-comments-badge__avatar" src="${escapeHtml(c.user_avatar)}" alt="" loading="lazy">`;
        }
        const initial = (c.author_name || '?').trim().charAt(0).toUpperCase();
        return `<span class="hero-comments-badge__avatar hero-comments-badge__avatar--initial">${escapeHtml(initial)}</span>`;
    }).join('');

    // تعداد کامنت
    const countText = comments.length === 0
        ? t('comments.emptyCount')
        : t('comments.count', { count: toLocalizedNum(comments.length) });

    // امتیاز (ستاره‌ها ۱ تا ۵)
    const avg = ratingAvg != null ? Number(ratingAvg) : 0;
    const fullStars = Math.round(avg);
    const stars = Array.from({ length: 5 }, (_, i) =>
        `<span class="hero-comments-badge__star${i < fullStars ? '' : ' hero-comments-badge__star--empty'}">★</span>`
    ).join('');

badge.innerHTML = `
    ${picked.length ? `<div class="hero-comments-badge__avatars" data-cursor="disabled">${avatarsHtml}</div>` : ''}
    ${picked.length ? `<span class="hero-comments-badge__divider" data-cursor="disabled"></span>` : ''}
    <span class="hero-comments-badge__count" data-cursor="disabled">${countText}</span>
    <span class="hero-comments-badge__divider" data-cursor="disabled"></span>
    <span class="hero-comments-badge__rating" data-cursor="disabled">
        ${stars}
        <span class="hero-comments-badge__rating-value" data-cursor="disabled">${avg > 0 ? avg.toFixed(1) : '—'}</span>
    </span>
`;

setTimeout(() => {
    badge.querySelectorAll('.hero-comments-badge__divider').forEach(el => {
        el.removeAttribute('style');
    });
}, 2000);
}

    // ═══════════════════════════════════════════════════════════
    //  REPLY
    // ═══════════════════════════════════════════════════════════

    list.addEventListener('click', (e) => {
        const target = e.target;

        if (!(target instanceof Element)) return;

        const cancelBtn = target.closest('[data-action="cancel"]');
        const replyBtn = target.closest('[data-action="reply"]');

        if (cancelBtn) {
            const f = cancelBtn.closest('.comment-reply-form');

            if (f) {
                closeForm(f, replyBtnFor(f));
            }

            return;
        }

        if (!replyBtn) return;

        const comment = replyBtn.closest('.comment');

        if (!comment) return;

        const existing = comment.querySelector(':scope > .comment-reply-form');

        if (existing) {
            closeForm(existing, replyBtn);
            return;
        }

        list.querySelectorAll('.comment-reply-form').forEach(f => {
            closeForm(f, replyBtnFor(f));
        });

        openReplyForm(comment, replyBtn);
    });

    function replyBtnFor(form) {
        const c = form.closest('.comment');

        return c
            ? c.querySelector(':scope > .comment__inner [data-action="reply"]')
            : null;
    }

    function openReplyForm(comment, btn) {
        const parentId = comment.dataset.commentId;

        const form = document.createElement('form');

        form.className = 'comment-reply-form';

        const nameField = currentUser
            ? ''
            : `
                <div class="field-group">
                    <span class="field-prefix">${t('comments.nameLabel')}</span>
                    <input type="text" name="author_name" required />
                </div>
            `;

        form.innerHTML = `
            ${nameField}

            <div class="field-group">
                <span class="field-prefix">${t('comments.commentLabel')}</span>
                <textarea name="content" rows="2" required></textarea>
            </div>

            <div class="comment-reply-form__actions">
                <button type="submit">${t('comments.submit')}</button>
                <button type="button" data-action="cancel">${t('comments.cancel')}</button>
            </div>
        `;

        form.addEventListener('submit', async (ev) => {
            ev.preventDefault();
            await submitComment(form, parentId);
        });

        comment.querySelector(':scope > .comment__inner')
            .insertAdjacentElement('afterend', form);

        btn.textContent = t('comments.cancelReply');

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                form.classList.add('is-open');
            });
        });

        (form.querySelector('textarea') || form.querySelector('input'))?.focus();
    }

    function closeForm(form, btn) {
        form.classList.remove('is-open');

        setTimeout(() => form.remove(), 400);

        if (btn) {
            btn.textContent = t('comments.reply');
        }
    }

    // ═══════════════════════════════════════════════════════════
    //  SUBMIT COMMENT
    // ═══════════════════════════════════════════════════════════

    async function submitComment(formEl, parentId) {
        const fd = new FormData(formEl);

        const authorName = (fd.get('author_name') || '').trim();
        const content = (fd.get('content') || '').trim();

        if (!content) return false;
        if (!currentUser && !authorName) return false;

        const btn = formEl.querySelector('button[type="submit"]');

        if (!btn) return false;

        btn.disabled = true;

        if (submitAnim) {
            submitAnim.goToAndPlay(0, true);
        }

        const payload = {
            post_slug: postSlug,
            content
        };

        if (currentUser) {
            const meta = currentUser.user_metadata || {};

            let profile = null;

            try {
                const { data } = await sb
                    .from('profiles')
                    .select('*')
                    .eq('id', currentUser.id)
                    .maybeSingle();

                profile = data;

            } catch (e) {
                console.warn('[comments] profile fetch:', e);
            }

            const fn = profile?.first_name || meta.first_name || '';
            const ln = profile?.last_name || meta.last_name || '';

            payload.author_name =
                profile?.full_name ||
                meta.full_name ||
                [fn, ln].filter(Boolean).join(' ') ||
                meta.name ||
                currentUser.email?.split('@')[0] ||
                'User';

            payload.user_id = currentUser.id;

            payload.user_avatar =
                profile?.photo_url ||
                profile?.avatar_url ||
                meta.avatar_url ||
                meta.picture ||
                null;

        } else {
            payload.author_name = authorName;
        }

        if (parentId) {
            payload.parent_id = parentId;
        }

        const { error } = await sb
            .from('comments')
            .insert(payload);

        btn.disabled = false;

        if (submitAnim) {
            setTimeout(() => {
                submitAnim.goToAndStop(0, true);
            }, 250);
        }

        if (error) {
            console.error('[comments] insert:', error);
            notify(t('comments.submitError'), 'error');
            return false;
        }

        formEl.reset();

        await load();

        return true;
    }

    if (form) {
        form.addEventListener('submit', async (ev) => {
            ev.preventDefault();
            await submitComment(form, null);
        });
    }

    // ═══════════════════════════════════════════════════════════
    //  REVEAL ANIMATION
    // ═══════════════════════════════════════════════════════════

    function revealComments() {
        const comments = list.querySelectorAll(
            ':scope > .comment:not(.is-revealed)'
        );

        if (!comments.length) return;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            comments.forEach(c => c.classList.add('is-revealed'));
            return;
        }

        let idx = 0;

        comments.forEach((c) => {
            const rect = c.getBoundingClientRect();

            if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
                c.style.transitionDelay = (idx * 80) + 'ms';
                c.classList.add('is-revealed');

                setTimeout(() => {
                    c.style.transitionDelay = '';
                }, 700 + idx * 80);

                idx++;
            }
        });

        if ('IntersectionObserver' in window) {
            const obs = new IntersectionObserver((entries) => {
                entries
                    .filter(e => e.isIntersecting)
                    .forEach((entry, i) => {
                        entry.target.style.transitionDelay = (i * 80) + 'ms';
                        entry.target.classList.add('is-revealed');

                        setTimeout(() => {
                            entry.target.style.transitionDelay = '';
                        }, 700 + i * 80);

                        obs.unobserve(entry.target);
                    });

            }, {
                rootMargin: '0px 0px -8% 0px',
                threshold: 0.05
            });

            comments.forEach((c) => {
                if (!c.classList.contains('is-revealed')) {
                    obs.observe(c);
                }
            });

        } else {
            comments.forEach(c => c.classList.add('is-revealed'));
        }
    }

    // ═══════════════════════════════════════════════════════════
    //  AUTH STATE SYNC
    // ═══════════════════════════════════════════════════════════

    sb.auth.onAuthStateChange((event, session) => {
        if (session?.user) {
            currentUser = session.user;
            refreshAuthUI();

        } else if (event === 'SIGNED_OUT') {
            currentUser = null;
            refreshAuthUI();
        }
    });

    // ═══════════════════════════════════════════════════════════
    //  BOOT
    // ═══════════════════════════════════════════════════════════

    initSubmitLottie();

    await refreshAuthUI();
    await load();

})();
