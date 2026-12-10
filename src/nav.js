import { html, useRef, useState, useEffect, useLayoutEffect, A, getLenis, scrollToSection, scrollToY, useModal } from "./lib.js";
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
export function NavRow({ showLogo = true, onMenu = null }) {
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
        ${onMenu && html`<button class="navrow__burger" aria-label="Open menu" aria-expanded="false" onClick=${onMenu}><i></i><i></i></button>`}
      </div>
    </div>
  `;
}

// Mobile: full-screen menu. The section links, Platform's tools (tap a group to open it) and the CTAs.
function MobileMenu({ open, onClose }) {
  const openModal = useModal();
  const [group, setGroup] = useState(null);
  useEffect(() => {
    const l = getLenis();
    document.documentElement.classList.toggle("menu-open", open);
    if (l) open ? l.stop() : l.start();
    if (!open) setGroup(null);
  }, [open]);
  const go = (e, id) => {
    e.preventDefault(); onClose();
    if (!document.getElementById(id)) { location.href = "./index.html"; return; }
    setTimeout(() => scrollToSection(id), 50);
  };
  const act = (type) => { onClose(); openModal({ type }); };
  return html`
    <div class=${"mmenu" + (open ? " is-open" : "")} aria-hidden=${!open}>
      <div class="mmenu__bar">
        <img class="mmenu__logo" src=${A("logo.svg")} alt="Laylo" />
        <button class="mmenu__close" aria-label="Close menu" onClick=${onClose}><i></i><i></i></button>
      </div>
      <nav class="mmenu__links fC" aria-label="Main">
        ${NAV_LINKS.map((l, i) => l.menu ? html`
          <div key=${l.label} class="mmenu__item" style=${{ "--i": i }}>
            <a href=${"#" + l.target} onClick=${(e) => go(e, l.target)}>${l.label}</a>
            <div class="mmenu__groups fA">
              ${TOOL_GROUPS.map((g) => html`
                <div key=${g.label} class=${"mmenu__group" + (group === g.label ? " is-open" : "")}>
                  <button class="mmenu__groupHead" aria-expanded=${group === g.label} onClick=${() => setGroup(group === g.label ? null : g.label)}>
                    <span>${g.label}</span><svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" /></svg>
                  </button>
                  <div class="mmenu__tools"><div>
                    ${g.tools.map((t) => html`
                      <button key=${t.name} class="mmenu__tool" onClick=${() => { onClose(); openModal({ type: "tool", tool: t, group: g.label }); }}>
                        <span class="navmenu__icon" aria-hidden="true" style=${{ "--icon": `url("${t.icon}")` }}></span>${t.name}
                      </button>`)}
                  </div></div>
                </div>`)}
            </div>
          </div>` : html`
          <div key=${l.label} class="mmenu__item" style=${{ "--i": i }}><a href=${"#" + l.target} onClick=${(e) => go(e, l.target)}>${l.label}</a></div>`)}
        <div class="mmenu__item" style=${{ "--i": NAV_LINKS.length }}><a href="./case-studies.html">Case studies</a></div>
        <div class="mmenu__item" style=${{ "--i": NAV_LINKS.length + 1 }}><a href="./about.html">About</a></div>
      </nav>
      <div class="mmenu__foot fA">
        <button class="pill pill--white" onClick=${() => act("signup")}>Sign up</button>
        <button class="pill pill--line" onClick=${() => act("demo")}>Get a demo</button>
        <button class="mmenu__login" onClick=${() => act("login")}>Log in</button>
      </div>
    </div>`;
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
      const light = under?.dataset.nav === "light";
      el.classList.toggle("on-light", light);
      // Phone browsers tint their status bar and toolbar from the page background,
      // so it follows the section on screen instead of staying dark everywhere.
      document.documentElement.classList.toggle("page-light", light);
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
  const [menu, setMenu] = useState(false);
  return html`
    <header class=${"nav" + (keepLogo ? " keep-logo" : "")} ref=${ref}><${NavRow} onMenu=${() => setMenu(true)} /></header>
    <${MobileMenu} open=${menu} onClose=${() => setMenu(false)} />`;
}
