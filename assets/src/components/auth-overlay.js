// /assets/src/components/auth-overlay.js
// <auth-overlay> custom element + all auth logic + i18n
(async function () {
  'use strict';

  // ─── Failsafe: never leave the page stuck behind app-hidden ──
  setTimeout(() => document.body.classList.remove('app-hidden'), 3000);

  // ═══════════════════════════════════════════════════════════
  //  Wait for i18n to be available (with timeout)
  // ═══════════════════════════════════════════════════════════
  function waitForI18n(timeout = 2000) {
    return new Promise((resolve) => {
      if (window.i18n && typeof window.i18n.t === 'function') return resolve();
      const start = Date.now();
      const iv = setInterval(() => {
        if ((window.i18n && typeof window.i18n.t === 'function') || Date.now() - start > timeout) {
          clearInterval(iv);
          resolve();
        }
      }, 30);
    });
  }
  await waitForI18n();

  // ─── Translation helper (safe fallback) ────────────────────
  const t = (key, varsOrFallback, maybeFallback) => {
    let vars = {};
    let fallback = '';
    if (typeof varsOrFallback === 'string') {
      fallback = varsOrFallback;
    } else if (varsOrFallback && typeof varsOrFallback === 'object') {
      vars = varsOrFallback;
      fallback = maybeFallback || '';
    }
    if (window.i18n && typeof window.i18n.t === 'function') {
      const val = window.i18n.t(`auth.${key}`, vars);
      // i18n returns the key path itself when not found → fall back
      if (val && val !== `auth.${key}`) return val;
    }
    return fallback;
  };

  // ═══════════════════════════════════════════════════════════
  //  CUSTOM ELEMENT — renders the auth modal HTML (translated)
  // ═══════════════════════════════════════════════════════════
  class AuthOverlay extends HTMLElement {
    connectedCallback() {
      if (this.dataset.rendered) return;
      this.dataset.rendered = '1';

      this.innerHTML = `
        <div id="auth-overlay" class="modal auth-overlay" role="dialog" aria-modal="true" aria-labelledby="auth-branding">
          <div class="modal-content auth-modal-content">
            <button type="button" class="auth-close" aria-label="${t('close', 'بستن')}">×</button>

            <header class="auth-header">
              <img id="auth-logo" class="auth-logo" src="/assets/images/favicon.svg" alt="آرمین سیلا‌طانی" onerror="this.classList.add('logo-missing')" />
              <h2 id="auth-branding" class="auth-branding">آرمین سیلا‌طانی</h2>
              <p class="auth-subtitle">${t('subtitle', 'ورود به حساب کاربری')}</p>
            </header>

            <!-- Step 1: Email -->
            <div id="step-1" class="auth-step auth-step-active">
              <div class="field-group">
                <span class="field-prefix">${t('email', 'ایمیل')} :</span>
                <input id="auth-email" type="email" class="auth-input" autocomplete="email" aria-label="${t('email', 'ایمیل')}" />
              </div>
              <p id="auth-error-1" class="auth-error hidden" role="alert"></p>
              <button id="auth-continue-btn" type="button" class="auth-btn auth-btn-primary">${t('continue', 'ادامه')}</button>
            </div>

            <!-- Step 2: Login -->
            <div id="step-2-login" class="auth-step">
              <p class="auth-email-display">${t('loginWith', 'ورود با')} <span id="login-email-display"></span></p>
              <div class="field-group">
                <span class="field-prefix">${t('password', 'رمز عبور')} :</span>
                <input id="auth-password-login" type="password" class="auth-input" autocomplete="current-password" aria-label="${t('password', 'رمز عبور')}" />
              </div>
              <p id="auth-error-login" class="auth-error hidden" role="alert"></p>
              <div class="auth-step-actions">
                <button id="auth-back-to-email" type="button" class="auth-btn auth-btn-secondary">${t('back', 'بازگشت')}</button>
                <button id="auth-signin-btn" type="button" class="auth-btn auth-btn-primary">${t('login', 'ورود')}</button>
              </div>
              <button id="forgot-link" type="button" class="auth-link">${t('forgotPassword', 'رمز را فراموش کرده‌اید؟')}</button>
            </div>

            <!-- Step 2: Register -->
            <div id="step-2-register" class="auth-step">
              <p class="auth-email-display">${t('registerWith', 'ثبت‌نام با')} <span id="register-email-display"></span></p>
              <div class="field-group">
                <span class="field-prefix">${t('firstName', 'نام')} :</span>
                <input id="auth-first-name" type="text" class="auth-input" autocomplete="given-name" aria-label="${t('firstName', 'نام')}" />
              </div>
              <div class="field-group">
                <span class="field-prefix">${t('lastName', 'نام خانوادگی')} :</span>
                <input id="auth-last-name" type="text" class="auth-input" autocomplete="family-name" aria-label="${t('lastName', 'نام خانوادگی')}" />
              </div>
              <div class="field-group">
                <span class="field-prefix">${t('password', 'رمز عبور')} :</span>
                <input id="auth-password-register" type="password" class="auth-input" autocomplete="new-password" aria-label="${t('password', 'رمز عبور')}" />
              </div>
              <div class="field-group">
                <span class="field-prefix">${t('confirmPassword', 'تأیید رمز')} :</span>
                <input id="auth-confirm-password" type="password" class="auth-input" autocomplete="new-password" aria-label="${t('confirmPassword', 'تأیید رمز')}" />
              </div>
              <p id="auth-error-register" class="auth-error hidden" role="alert"></p>
              <div class="auth-step-actions">
                <button id="auth-back-to-email-2" type="button" class="auth-btn auth-btn-secondary">${t('back', 'بازگشت')}</button>
                <button id="auth-register-btn" type="button" class="auth-btn auth-btn-primary">${t('register', 'ثبت‌نام')}</button>
              </div>
            </div>

            <!-- Step: Forgot password -->
            <div id="step-forgot" class="auth-step">
              <h3 class="auth-reset-title">${t('forgotTitle', 'بازیابی رمز عبور')}</h3>
              <p class="auth-reset-desc">${t('forgotDescription', 'ایمیل خود را وارد کنید تا لینک بازیابی ارسال شود.')}</p>
              <div class="field-group">
                <span class="field-prefix">${t('email', 'ایمیل')} :</span>
                <input id="forgot-email" type="email" class="auth-input" autocomplete="email" aria-label="${t('email', 'ایمیل')}" />
              </div>
              <p id="forgot-message" class="auth-forgot-message hidden" role="status"></p>
              <div class="auth-step-actions">
                <button id="auth-back-to-login" type="button" class="auth-btn auth-btn-secondary">${t('back', 'بازگشت')}</button>
                <button id="auth-reset-btn" type="button" class="auth-btn auth-btn-primary">${t('sendLink', 'ارسال لینک')}</button>
              </div>
            </div>

            <!-- Step: Reset password -->
            <div id="step-reset-password" class="auth-step">
              <h3 class="auth-reset-title">${t('resetTitle', 'تعیین رمز جدید')}</h3>
              <p class="auth-reset-desc">${t('resetDescription', 'رمز عبور جدید خود را وارد کنید.')}</p>
              <div class="field-group">
                <span class="field-prefix">${t('newPassword', 'رمز جدید')} :</span>
                <input id="auth-new-password" type="password" class="auth-input" autocomplete="new-password" aria-label="${t('newPassword', 'رمز جدید')}" />
              </div>
              <div class="field-group">
                <span class="field-prefix">${t('confirmNewPassword', 'تأیید رمز جدید')} :</span>
                <input id="auth-new-password-confirm" type="password" class="auth-input" autocomplete="new-password" aria-label="${t('confirmNewPassword', 'تأیید رمز جدید')}" />
              </div>
              <p id="auth-error-reset" class="auth-error hidden" role="alert"></p>
              <button id="auth-update-password-btn" type="button" class="auth-btn auth-btn-primary">${t('updatePassword', 'به‌روزرسانی رمز')}</button>
            </div>

          </div>
        </div>
      `;
    }
  }

  if (!customElements.get('auth-overlay')) {
    customElements.define('auth-overlay', AuthOverlay);
  }

  // Wait one tick so the custom element can render its innerHTML
  await new Promise((r) => setTimeout(r, 0));

  // ═══════════════════════════════════════════════════════════
  //  AUTH LOGIC
  // ═══════════════════════════════════════════════════════════
  const sb =
    (typeof window.supabaseClient !== 'undefined' && window.supabaseClient) ||
    (typeof supabase !== 'undefined' ? supabase : null);

  if (!sb) {
    console.error('[auth] Supabase client not found — releasing app-hidden');
    document.body.classList.remove('app-hidden');
    return;
  }

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const $ = (id) => document.getElementById(id);

  const overlay =
    document.getElementById('auth-overlay') ||
    document.querySelector('auth-overlay > #auth-overlay') ||
    document.querySelector('auth-overlay > .auth-overlay');

  if (!overlay) {
    console.warn('[auth] overlay not found — releasing app-hidden');
    document.body.classList.remove('app-hidden');
    return;
  }

  const steps = {
    'step-1': $('step-1'),
    'step-2-login': $('step-2-login'),
    'step-2-register': $('step-2-register'),
    'step-forgot': $('step-forgot'),
    'step-reset-password': $('step-reset-password'),
  };
  const allSteps = Object.values(steps).filter(Boolean);

  const emailInput          = $('auth-email');
  const err1                = $('auth-error-1');
  const continueBtn         = $('auth-continue-btn');
  const loginEmailDisplay   = $('login-email-display');
  const passwordLogin       = $('auth-password-login');
  const errLogin            = $('auth-error-login');
  const signinBtn           = $('auth-signin-btn');
  const regEmailDisplay     = $('register-email-display');
  const firstName           = $('auth-first-name');
  const lastName            = $('auth-last-name');
  const passwordReg         = $('auth-password-register');
  const confirmPassword     = $('auth-confirm-password');
  const errReg              = $('auth-error-register');
  const registerBtn         = $('auth-register-btn');
  const forgotEmail         = $('forgot-email');
  const forgotMessage       = $('forgot-message');
  const resetBtn            = $('auth-reset-btn');
  const backToLogin         = $('auth-back-to-login');
  const forgotLink          = $('forgot-link');
  const newPassword         = $('auth-new-password');
  const newPasswordConfirm  = $('auth-new-password-confirm');
  const errReset            = $('auth-error-reset');
  const updatePasswordBtn   = $('auth-update-password-btn');

  let currentUser = null;
  let currentProfile = null;
  let pendingEmail = '';
  let lastFocusedEl = null;

  // ─── Helpers ──────────────────────────────────────────────
  const showError = (el, msg) => { if (el) { el.textContent = msg; el.classList.remove('hidden'); } };
  const clearError = (el) => { if (el) { el.textContent = ''; el.classList.add('hidden'); } };
  const clearAllErrors = () => [err1, errLogin, errReg, errReset].forEach(clearError);
  const isValidEmail = (s) => EMAIL_RE.test(String(s || '').trim());

  function setLoading(btn, loading) {
    if (!btn) return;
    btn.disabled = loading;
    if (loading) {
      btn.dataset.originalText = btn.textContent;
      btn.textContent = t('loading', 'لطفاً صبر کنید...');
    } else if (btn.dataset.originalText) {
      btn.textContent = btn.dataset.originalText;
      delete btn.dataset.originalText;
    }
  }

  function refreshFieldPrefixes() {
    requestAnimationFrame(() => {
      if (window.FieldPrefix && typeof window.FieldPrefix.refresh === 'function') {
        window.FieldPrefix.refresh();
      }
    });
  }

  function showAuthStep(stepId) {
    allSteps.forEach((s) => {
      s.classList.remove('auth-step-active');
      s.classList.add('hidden');
    });
    const target = steps[stepId];
    if (!target) return;
    target.classList.remove('hidden');
    target.classList.add('auth-step-active');
    refreshFieldPrefixes();
    const first = target.querySelector('input, button, textarea');
    if (first) setTimeout(() => first.focus(), 80);
  }

  // ─── Modal ────────────────────────────────────────────────
  function openModal() {
    lastFocusedEl = document.activeElement;
    document.body.classList.add('modal-secret-432460ff');
    refreshFieldPrefixes();
    setTimeout(refreshFieldPrefixes, 350);
    setTimeout(() => {
      const first = overlay.querySelector('.auth-step-active input, .auth-step-active button');
      if (first) first.focus();
    }, 120);
  }

  function closeModal() {
    document.body.classList.remove('modal-secret-432460ff');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      try { lastFocusedEl.focus(); } catch (e) {}
    }
  }

  window.openModal = openModal;
  window.closeModal = closeModal;

  const closeBtn = overlay.querySelector('.auth-close');
  closeBtn?.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('modal-secret-432460ff')) {
      closeModal();
    }
  });

  // focus trap
  overlay.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const nodes = overlay.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href]'
    );
    const visible = Array.from(nodes).filter((el) => el.offsetParent !== null);
    if (!visible.length) return;
    const first = visible[0];
    const last = visible[visible.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // ─── Email existence check ────────────────────────────────
  async function checkEmailExists(email) {
    try {
      const { data, error } = await sb
        .from('profiles')
        .select('id')
        .eq('email', email)
        .maybeSingle();
      if (error) {
        console.error('[auth] checkEmailExists error:', error);
        return false;
      }
      return !!data;
    } catch (e) {
      console.error('[auth] checkEmailExists exception:', e);
      return false;
    }
  }

  // ─── Step 1: Continue ─────────────────────────────────────
  async function handleContinue() {
    clearError(err1);
    const email = emailInput.value.trim();
    if (!email) return showError(err1, t('enterEmail', 'ایمیل را وارد کنید.'));
    if (!isValidEmail(email)) return showError(err1, t('invalidEmail', 'فرمت ایمیل صحیح نیست.'));

    setLoading(continueBtn, true);
    const exists = await checkEmailExists(email);
    setLoading(continueBtn, false);

    pendingEmail = email;

    if (exists) {
      if (loginEmailDisplay) loginEmailDisplay.textContent = email;
      if (passwordLogin) passwordLogin.value = '';
      clearError(errLogin);
      showAuthStep('step-2-login');
    } else {
      if (regEmailDisplay) regEmailDisplay.textContent = email;
      clearError(errReg);
      showAuthStep('step-2-register');
    }
  }

  // ─── Sign in ──────────────────────────────────────────────
  async function handleSignIn() {
    clearError(errLogin);
    const password = passwordLogin.value;
    if (!password) return showError(errLogin, t('enterPassword', 'رمز عبور را وارد کنید.'));

    setLoading(signinBtn, true);
    const { data, error } = await sb.auth.signInWithPassword({
      email: pendingEmail,
      password,
    });
    setLoading(signinBtn, false);

    if (error) return showError(errLogin, t('invalidCredentials', 'ایمیل یا رمز عبور اشتباه است.'));

    currentUser = data.user;
    await buildCurrentProfile(currentUser);
    closeModal();
    syncSidebarComponent();
  }

  // ─── Register ─────────────────────────────────────────────
  async function handleRegister() {
    clearError(errReg);
    const fn = firstName.value.trim();
    const ln = lastName.value.trim();
    const pw = passwordReg.value;
    const cpw = confirmPassword.value;

    if (!fn) return showError(errReg, t('enterFirstName', 'نام را وارد کنید.'));
    if (!ln) return showError(errReg, t('enterLastName', 'نام خانوادگی را وارد کنید.'));
    if (pw.length < 6) return showError(errReg, t('shortPassword', 'رمز عبور باید حداقل ۶ کاراکتر باشد.'));
    if (pw !== cpw) return showError(errReg, t('passwordMismatch', 'رمزها یکسان نیستند.'));

    setLoading(registerBtn, true);
    const { data, error } = await sb.auth.signUp({
      email: pendingEmail,
      password: pw,
      options: {
        data: { first_name: fn, last_name: ln, full_name: (fn + ' ' + ln).trim() },
        emailRedirectTo: window.location.origin + window.location.pathname,
      },
    });
    setLoading(registerBtn, false);

    if (error) {
      return showError(
        errReg,
        t('registerError', { error: error.message || '—' }, 'خطا در ثبت‌نام: ' + (error.message || 'دوباره تلاش کنید'))
      );
    }

    if (data.session && data.user) {
      currentUser = data.user;
      await buildCurrentProfile(currentUser);
      closeModal();
      syncSidebarComponent();
    } else if (errReg) {
      errReg.textContent = t('registerSuccess', 'ثبت‌نام موفق. لطفاً ایمیل خود را تأیید کنید.');
      errReg.classList.remove('hidden');
      errReg.style.color = 'var(--success, #4ecdc4)';
      errReg.style.background = 'rgba(78,205,196,0.10)';
      errReg.style.borderColor = 'rgba(78,205,196,0.35)';
    }
  }

  // ─── Forgot password ──────────────────────────────────────
  async function handleForgot() {
    const email = forgotEmail.value.trim();
    if (forgotMessage) forgotMessage.classList.add('hidden');

    if (!email) {
      if (forgotMessage) {
        forgotMessage.textContent = t('enterEmail', 'ایمیل را وارد کنید.');
        forgotMessage.classList.remove('hidden');
      }
      return;
    }
    if (!isValidEmail(email)) {
      if (forgotMessage) {
        forgotMessage.textContent = t('invalidEmail', 'فرمت ایمیل صحیح نیست.');
        forgotMessage.classList.remove('hidden');
      }
      return;
    }

    setLoading(resetBtn, true);
    const { error } = await sb.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + window.location.pathname,
    });
    setLoading(resetBtn, false);

    if (forgotMessage) {
      forgotMessage.textContent = error
        ? t('resetError', { error: error.message || '—' }, 'خطا: ' + (error.message || 'دوباره تلاش کنید'))
        : t('resetSent', 'لینک بازیابی ارسال شد. ایمیل خود را بررسی کنید.');
      forgotMessage.classList.remove('hidden');
    }
  }

  // ─── Set new password ─────────────────────────────────────
  async function handleUpdatePassword() {
    clearError(errReset);
    const pw = newPassword.value;
    const cpw = newPasswordConfirm.value;
    if (pw.length < 6) return showError(errReset, t('shortPassword', 'رمز باید حداقل ۶ کاراکتر باشد.'));
    if (pw !== cpw) return showError(errReset, t('passwordMismatch', 'رمزها یکسان نیستند.'));

    setLoading(updatePasswordBtn, true);
    const { error } = await sb.auth.updateUser({ password: pw });
    setLoading(updatePasswordBtn, false);

    if (error) {
      return showError(
        errReset,
        t('updateError', { error: error.message || '—' }, 'خطا: ' + error.message)
      );
    }
    closeModal();
  }

  // ─── Wire events ──────────────────────────────────────────
  continueBtn?.addEventListener('click', handleContinue);
  emailInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleContinue(); });

  signinBtn?.addEventListener('click', handleSignIn);
  passwordLogin?.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSignIn(); });

  registerBtn?.addEventListener('click', handleRegister);
  resetBtn?.addEventListener('click', handleForgot);
  updatePasswordBtn?.addEventListener('click', handleUpdatePassword);

  forgotLink?.addEventListener('click', (e) => {
    e.preventDefault();
    if (forgotEmail) forgotEmail.value = pendingEmail || (emailInput?.value || '');
    if (forgotMessage) forgotMessage.classList.add('hidden');
    showAuthStep('step-forgot');
  });

  $('auth-back-to-email')?.addEventListener('click', () => showAuthStep('step-1'));
  $('auth-back-to-email-2')?.addEventListener('click', () => showAuthStep('step-1'));

  backToLogin?.addEventListener('click', () => {
    if (pendingEmail && loginEmailDisplay) {
      loginEmailDisplay.textContent = pendingEmail;
      showAuthStep('step-2-login');
    } else {
      showAuthStep('step-1');
    }
  });

  // ─── Profile builder ──────────────────────────────────────
  async function buildCurrentProfile(user) {
    if (!user) { currentProfile = null; return null; }

    let row = null;
    try {
      const { data } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
      row = data;
    } catch (e) {
      console.warn('[auth] profile fetch failed:', e);
    }

    const meta = user.user_metadata || {};
    currentProfile = {
      id: user.id,
      email: user.email,
      first_name: row?.first_name ?? meta.first_name ?? '',
      last_name:  row?.last_name  ?? meta.last_name  ?? '',
      full_name:  row?.full_name  ?? meta.full_name  ?? meta.name ?? (user.email?.split('@')[0] || ''),
      avatar_url: row?.photo_url  ?? row?.avatar_url ?? meta.avatar_url ?? meta.picture ?? null,
      role:       row?.role       ?? meta.role       ?? 'user',
    };

    return currentProfile;
  }

  // ─── Session restore ──────────────────────────────────────
  async function restoreSession() {
    try {
      const { data: { session } } = await sb.auth.getSession();
      if (session?.user) {
        currentUser = session.user;
        await buildCurrentProfile(currentUser);
      }
    } catch (e) {
      console.warn('[auth] restore session failed:', e);
    } finally {
      document.body.classList.remove('app-hidden');
      syncSidebarComponent();
    }
  }

  // ─── Logout ───────────────────────────────────────────────
  async function handleLogout() {
    try { await sb.auth.signOut(); } catch (e) { console.warn('[auth] signOut:', e); }
    currentUser = null;
    currentProfile = null;
    closeModal();
    syncSidebarComponent();
  }

  // ─── Sidebar sync ─────────────────────────────────────────
  function syncSidebarComponent() {
    const comp = document.querySelector('sidebar-component');
    if (!comp) return;
    try {
      if (typeof comp.setUser === 'function') {
        if (currentUser) comp.setUser(currentUser, currentProfile);
        else if (typeof comp.clearUser === 'function') comp.clearUser();
      }
      if (typeof comp.setNotificationDot === 'function') {
        comp.setNotificationDot(!!currentUser);
      }
    } catch (e) {
      console.warn('[auth] sidebar sync failed:', e);
    }
  }

  window.syncSidebarComponent = syncSidebarComponent;

  // ─── Auth state listener ──────────────────────────────────
  sb.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') {
      openModal();
      showAuthStep('step-reset-password');
    } else if (event === 'SIGNED_IN' && session?.user) {
      currentUser = session.user;
      buildCurrentProfile(currentUser).then(syncSidebarComponent);
    } else if (event === 'SIGNED_OUT') {
      currentUser = null;
      currentProfile = null;
      syncSidebarComponent();
    }
  });

  // ─── Login/logout triggers ────────────────────────────────
  function resetForm() {
    clearAllErrors();
    if (emailInput) emailInput.value = '';
    if (passwordLogin) passwordLogin.value = '';
    if (firstName) firstName.value = '';
    if (lastName) lastName.value = '';
    if (passwordReg) passwordReg.value = '';
    if (confirmPassword) confirmPassword.value = '';
    if (forgotEmail) forgotEmail.value = '';
    if (newPassword) newPassword.value = '';
    if (newPasswordConfirm) newPasswordConfirm.value = '';
    if (forgotMessage) forgotMessage.classList.add('hidden');
    pendingEmail = '';
  }

  document.addEventListener('login-request', () => {
    resetForm();
    showAuthStep('step-1');
    openModal();
  });

  document.addEventListener('logout-request', handleLogout);

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const loginTrigger = target.closest(
      '[data-action="login"], a[href]'
    );

    if (loginTrigger) {
      const isLoginAction = loginTrigger.matches('[data-action="login"]');

      let isLoginPath = false;

      if (loginTrigger.matches('a[href]')) {
        const url = new URL(loginTrigger.href, window.location.origin);

        if (url.origin === window.location.origin) {
          isLoginPath = /^\/(?:en|ar|tr|de|it)\/login\/?$|^\/login\/?$/.test(
            url.pathname
          );
        }
      }

      if (isLoginAction || isLoginPath) {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent('login-request'));
        return;
      }
    }

    const logoutTrigger = target.closest('[data-action="logout"]');

    if (logoutTrigger) {
      e.preventDefault();
      document.dispatchEvent(new CustomEvent('logout-request'));
    }
  });

  // ─── Boot ─────────────────────────────────────────────────
  restoreSession();
})();