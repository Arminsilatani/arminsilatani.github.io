/* :::::::::::::::::::::::::: COMPONENT CONFIG :::::::::::::::::::::::::: */

const BREADCRUMB_CONFIG = {
    symbol: "✦",
    symbolColor: "#4ECDC4",
    typingSpeed: 40,
    segmentDelay: 100,
    showCursor: true
};


/* :::::::::::::::::::::::::: WEB COMPONENT :::::::::::::::::::::::::: */

class TerminalBreadcrumb extends HTMLElement {
    connectedCallback() {
        this.render();
        this.initBreadcrumb();
    }

    /* ✦ استخراجِ بخش‌های مسیر (بدون index.html انتهایی) */
    getPaths() {
        const parts = window.location.pathname.split("/").filter(Boolean);
        if (parts.length && parts[parts.length - 1].toLowerCase() === "index.html") {
            parts.pop();
        }
        return parts;
    }

    render() {
        const { symbol, symbolColor, showCursor } = BREADCRUMB_CONFIG;
        this.style.setProperty("--breadcrumb-symbol-color", symbolColor);

        /* ✦ اگر مسیر خالیه یعنی روی صفحه‌ی اصلیم → آیکون هم غیرکلیک */
        const isHome = this.getPaths().length === 0;

        this.innerHTML = `
      <div class="breadcrumb-wrap">
        <div class="breadcrumb-inner">
          ${isHome
            ? `<span class="breadcrumb-deco" data-cursor="disabled" aria-label="Home" aria-current="page">${symbol}</span>`
            : `<a class="breadcrumb-deco" href="/" aria-label="Home">${symbol}</a>`
          }
          <span class="breadcrumb-sep" aria-hidden="true">/</span>
          <span class="breadcrumb-path" id="terminalPath"></span>
          ${showCursor ? '<span class="breadcrumb-cursor"></span>' : ""}
        </div>
      </div>
    `;
    }

    initBreadcrumb() {
        const { typingSpeed, segmentDelay } = BREADCRUMB_CONFIG;
        const container = this.querySelector("#terminalPath");
        const scroller  = this.querySelector(".breadcrumb-inner");
        if (!container || !scroller) return;

        const followEnd = () => {
            scroller.scrollLeft = scroller.scrollWidth;
        };

        const parts = this.getPaths();
        const paths = [];
        let fullPath = "";
        parts.forEach((p) => {
            fullPath += "/" + p;
            paths.push({ name: p, url: fullPath });
        });

        let textIndex = 0;
        let charIndex = 0;

        const typeSegment = () => {
            if (textIndex >= paths.length) { followEnd(); return; }

            const segment = paths[textIndex];
            const isLast  = textIndex === paths.length - 1;   // ✦ صفحه‌ی فعلی

            /* ✦ جداکننده‌ی "/" بین قطعه‌ها */
            if (textIndex > 0) {
                container.appendChild(document.createTextNode("/"));
                followEnd();
            }

            let el;
            if (isLast) {
                /* ✦ قطعه‌ی آخر: non-clickable + cursor disabled */
                el = document.createElement("span");
                el.className = "breadcrumb-current";
                el.setAttribute("data-cursor", "disabled");
                el.setAttribute("aria-current", "page");
            } else {
                el = document.createElement("a");
                el.href = segment.url;
            }
            container.appendChild(el);

            const typeChar = () => {
                if (charIndex < segment.name.length) {
                    el.textContent += segment.name.charAt(charIndex++);
                    followEnd();
                    setTimeout(typeChar, typingSpeed);
                } else {
                    charIndex = 0;
                    textIndex++;
                    setTimeout(typeSegment, segmentDelay);
                }
            };

            typeChar();
        };

        typeSegment();
    }
}

if (!customElements.get("terminal-breadcrumb")) {
    customElements.define("terminal-breadcrumb", TerminalBreadcrumb);
}