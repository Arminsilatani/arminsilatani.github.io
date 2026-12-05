// /assets/src/components/section-rail.js

class SectionRail extends HTMLElement {
  connectedCallback() {
    if (this._initialized) return;
    this._initialized = true;

    const articleContent = document.querySelector('.article-content-wrapper');
    if (!articleContent) {
      this.remove();
      return;
    }

    const headings = Array.from(articleContent.querySelectorAll('h2'));
    if (!headings.length) {
      this.remove();
      return;
    }

    this._build(headings);
    this._setupScrollSpy();
    this._setupVisibility();
  }

  disconnectedCallback() {
    if (this._observer) {
      this._observer.disconnect();
      this._observer = null;
    }
    if (this._onScroll) {
      window.removeEventListener('scroll', this._onScroll);
      this._onScroll = null;
    }
    if (this._onResize) {
      window.removeEventListener('resize', this._onResize);
      this._onResize = null;
    }
    if (this._onScrollSpy) {
  window.removeEventListener('scroll', this._onScrollSpy);
  window.removeEventListener('resize', this._onScrollSpy);
  this._onScrollSpy = null;
}
  }


_build(headings) {
  const nav = document.createElement('nav');
  nav.className = 'section-rail';
  nav.setAttribute('aria-label', 'ناوبری سریع سرفصل‌ها');

  const ul = document.createElement('ul');
  ul.className = 'section-rail__list';

  let generatedCounter = 0;

  headings.forEach((h2) => {
    if (!h2.id) {
      generatedCounter++;
      h2.id = 'rail-heading-' + generatedCounter;
    }

    h2.style.scrollMarginTop = '110px';

    const li = document.createElement('li');
    li.className = 'section-rail__item';

    const a = document.createElement('a');
    a.className = 'section-rail__tick';
    a.setAttribute('href', '#' + h2.id);

    const span = document.createElement('span');
    span.className = 'section-rail__tooltip';
    span.textContent = h2.textContent.trim();

    a.appendChild(span);
    li.appendChild(a);
    ul.appendChild(li);
  });

  nav.appendChild(ul);
  this.appendChild(nav);

  this._nav = nav;
}




_setupScrollSpy() {
  const nav = this._nav;
  const ticks = Array.from(nav.querySelectorAll('.section-rail__tick'));

  const sections = ticks
    .map(t => document.getElementById(
      t.getAttribute('href').substring(1)
    ))
    .filter(Boolean);

  if (!sections.length) return;

  ticks.forEach(tick => {
    tick.addEventListener('click', (e) => {
      const target = document.getElementById(
        tick.getAttribute('href').substring(1)
      );

      if (!target) return;

      e.preventDefault();

      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    });
  });

  const setActive = (index) => {
    ticks.forEach((tick, i) => {
      tick.classList.toggle('is-active', i === index);
    });
  };

  let ticking = false;

  const updateActiveSection = () => {
    const activationPoint = window.innerHeight * 0.3;

    let activeIndex = 0;

    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= activationPoint) {
        activeIndex = index;
      }
    });

    setActive(activeIndex);
    ticking = false;
  };

  this._onScrollSpy = () => {
    if (ticking) return;

    ticking = true;
    window.requestAnimationFrame(updateActiveSection);
  };

  window.addEventListener('scroll', this._onScrollSpy, {
    passive: true
  });

  window.addEventListener('resize', this._onScrollSpy);

  this._onScrollSpy();
}



  _setupVisibility() {
    const articleSection = document.querySelector('.article-main-section');
    if (!articleSection) return;

    const update = () => {
      const rect = articleSection.getBoundingClientRect();
      const vh = window.innerHeight;
      const shouldShow = rect.top <= vh * 0.2 && rect.bottom >= vh * 0.5;
      this._nav.classList.toggle('is-visible', shouldShow);
    };

    let ticking = false;
    this._onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          update();
          ticking = false;
        });
        ticking = true;
      }
    };
    this._onResize = update;

    window.addEventListener('scroll', this._onScroll, { passive: true });
    window.addEventListener('resize', this._onResize);
    update();
  }
}

if (!customElements.get('section-rail')) {
  customElements.define('section-rail', SectionRail);
}