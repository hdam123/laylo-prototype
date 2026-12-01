import { html, useRef, useLayoutEffect, A, scrollToSection, scrollToY, useModal } from "./lib.js";
import { NAV_LINKS, TOOL_GROUPS } from "./content.js";

// Platform dropdown: the three tool groups (Capture / Convert / AI Agents) as columns. Opens on hover
// or keyboard focus; each tool opens its details panel, the same one the tools section uses.
function PlatformMenu() {
  const openModal = useModal();
  return html`
    <div class="navmenu">
      <div class="navmenu__panel">
        ${TOOL_GROUPS.map((g) => html`
          <div key=${g.label} class="navmenu__col">
            <div class="navmenu__head"><span class="fB">${g.label}</span><small>${g.intro}</small></div>
            <ul>
              ${g.tools.map((t) => html`
                <li key=${t.name}>
                  <button class="navmenu__tool" onClick=${() => openModal({ type: "tool", tool: t, group: g.label })}>
                    <span class="navmenu__icon" aria-hidden="true" style=${{ "--icon": `url("${t.icon}")` }}></span>${t.name}
                  </button>
                </li>`)}
            </ul>
          </div>`)}
      </div>
    </div>`;
}

// Shared nav row: used fixed at the top of the page and again inside the footer.
export function NavRow({ showLogo = true }) {
  const openModal = useModal();
  // Links point at homepage sections; on other pages (no such section) they go to the homepage.
  const go = (e, id) => {
    if (!document.getElementById(id)) { e.preventDefault(); location.href = "./index.html"; return; }
    e.preventDefault(); scrollToSection(id);
  };
  const home = !document.body.dataset.page;
  return html`
    <div class="navrow">
      <nav class="navrow__links fA" aria-label="Main">
        ${NAV_LINKS.map((l) => l.menu
          ? html`<div key=${l.label} class="navrow__item">
              <a href=${"#" + l.target} aria-haspopup="true" onClick=${(e) => go(e, l.target)}>${l.label}<svg class="navrow__caret" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" /></svg></a>
              <${PlatformMenu} />
            </div>`
          : html`<a key=${l.label} href=${"#" + l.target} onClick=${(e) => go(e, l.target)}>${l.label}</a>`)}
      </nav>
      ${showLogo && html`
        <a class="navrow__logo" href=${home ? "#top" : "./index.html"} aria-label="Laylo home" onClick=${(e) => { if (home) { e.preventDefault(); scrollToY(0); } }}>
          <img src=${A("logo.svg")} alt="Laylo" width="86.34" height="23" />
        </a>`}
      <div class="navrow__actions fA">
        <button class="navrow__login" onClick=${() => openModal({ type: "login" })}>Log in</button>
        <button class="pill" onClick=${() => openModal({ type: "demo" })}>Get a demo</button>
        <button class="pill pill--purple" onClick=${() => openModal({ type: "signup" })}>Sign up</button>
      </div>
    </div>
  `;
}

// Hides while scrolling down, comes back on scroll up; gets a dark backing once off the hero top.
// keepUntil: selector of an element the nav stays visible for, until it has scrolled off the top.
// keepLogo: when the nav hides, the LAYLO wordmark stays on screen.
export function Nav({ keepUntil, keepLogo = false } = {}) {
  const ref = useRef();
  useLayoutEffect(() => {
    const el = ref.current;
    let last = window.scrollY;
    // Which section sits under the nav bar decides light or dark text.
    const checkTheme = () => {
      const probe = el.offsetHeight / 2;
      const under = [...document.querySelectorAll("main > section, footer")].find((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= probe && r.bottom > probe;
      });
      el.classList.toggle("on-light", under?.dataset.nav === "light");
    };
    const onScroll = () => {
      checkTheme();
      const y = window.scrollY;
      if (Math.abs(y - last) < 4) return;
      el.classList.toggle("is-solid", y > 40);
      const keep = keepUntil && document.querySelector(keepUntil)?.getBoundingClientRect().bottom > 0;
      el.classList.toggle("is-hidden", y > last && y > 140 && !keep);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    checkTheme();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return html`<header class=${"nav" + (keepLogo ? " keep-logo" : "")} ref=${ref}><${NavRow} /></header>`;
}
