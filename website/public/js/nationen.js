// Canonical copy: tinsever/kartenportal, public/nationen.js. Serve locally on each site.
(() => {
  const script = document.currentScript;
  const active = script.dataset.service;
  if (document.querySelector("nationen-bar")) return;

  // CartA's favicon, also used for the map portal.
  const carta = '<img alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAAkBAMAAAATLoWrAAAAMFBMVEWMnYZzwk0XZZ35rDJFXYn3UT83tumCrYGS4fja7ln190FAl8XpQULEnTyOzaL4tzgkSf3NAAAAEHRSTlMC38/W9PTKMMn0zXXQbOKcNI3WEgAAAAlwSFlzAAAuIwAALiMBeKU/dgAAAXlJREFUeJxN0r1LAzEYBvDH6QQpEhScdAhuHYMIgggi/gMl2wlOcT0XT9TSNVDofg4uDmJALA6tkLk4eIKCUFAON/GLIrgJUnlzufaeIdz9yL3J5Q3gEtEQo5SOsl00zN9Y9pRS6uPcmLNCpkjekyQ5Nt+5BIUkSfLpyY7kVW076qNyXohSJJUwM8aYJDkhUW0ARz1ZI7u0JGoHQE9KWVsxF1S0476sSJfVfKnDjmpjOqe07zcZRDg4lVKGaS+8cxDHMZ7M6VKYUm6tveKcV/FrzPPjRh5OqWKWHha9rZPBjZyXDLnwYuJ6ibift7E5oqq1aZrShsC5td3YHXuD/k2GeGBZ3obgWrd6MnTEGMvi6FBTvqTcwi4RY2zw5u0GE54YWxi86WZUuUcwIkrf1XXFxpkHsN8alGmOGqu1HuuMa65bqRtnjM0IIdweJ7VuRgjqP0IIsZwft+4G2ZDehVhztwoIXtwEir8mwEshpQvmrSRAfSjE0LfyH0WwvhdUyX6FAAAAAElFTkSuQmCC">';
  const weather = '<svg viewBox="0 0 24 24"><circle cx="9" cy="9" r="6" fill="#ffb521"/><path fill="#90caff" d="M7 21a5 5 0 1 1 1-10 6 6 0 0 1 11 2 4 4 0 0 1 0 8Z"/></svg>';
  const search = '<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="8" fill="#102741" stroke="#1468ca" stroke-width="3"/><path d="m16 16 6 6" stroke="#1468ca" stroke-width="3.5" stroke-linecap="round"/><circle cx="12" cy="7" r="2" fill="#ff9243"/><path fill="#3ecbff" d="m3 13 5-5 4 4 2-2 3 4-7 4Z"/></svg>';
  const forex = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#196ac1"/><path stroke="#fff" stroke-width="1.8" d="M5 4v16M10 1v22M15 1v22M20 5v14M2 16l7-3 5-1 8-5"/></svg>';
  const sites = [
    ["map", "Kartenportal", "https://map.nationen.org/", carta],
    ["weather", "Wetter", "https://wetter.nationen.org/", weather],
    ["carta", "CartA", "https://carta.nationen.org/", carta],
    ["search", "Suche", "https://suche.nationen.org/", search],
    ["forex", "Forex", "https://forex.mn-netz.de/", forex],
  ];

  const host = document.createElement("nationen-bar");
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
    <style>
      :host {
        all: initial; display: block; position: relative; z-index: 40; flex: none;
        color-scheme: light; font: 500 12px/1.2 system-ui, sans-serif;
        -webkit-font-smoothing: antialiased;
      }
      * { box-sizing: border-box }
      [hidden] { display: none }
      nav {
        height: var(--nationen-height); padding-top: env(safe-area-inset-top);
        display: flex; justify-content: center; align-items: flex-end; gap: 2px;
        background: white; box-shadow: inset 0 -1px #d7e1ed;
      }
      a, button {
        display: flex; position: relative; align-items: center; justify-content: center;
        color: #31465f; text-decoration: none; cursor: pointer; touch-action: manipulation;
      }
      a { gap: 6px; height: 27px; padding: 0 14px 2px; border-radius: 5px 5px 0 0 }
      a:hover, button:hover { background: #edf4ff; color: #07499e }
      :focus-visible { outline: 2px solid #3187fa; outline-offset: -2px }
      a[aria-current] { color: #07499e; background: #e2eeff; box-shadow: inset 0 -2px #125fca; text-shadow: .2px 0 currentColor }
      a:not([aria-current]) + a:not([aria-current])::before {
        content: ""; position: absolute; left: -1px; width: 1px; height: 12px; background: #d7e1ed;
      }
      img, svg { display: block; width: 16px; height: 16px; flex: none }
      .brand {
        position: absolute; bottom: 0; left: 0; width: 110px; height: 30px;
        background: #084a9f; color: white; border-radius: 0; padding: 0;
        font-size: 13px; font-weight: 750; letter-spacing: -.3px;
      }
      .brand:hover { background: #063e86; color: white }
      .wave { position: absolute; right: 32px; bottom: 0; width: min(14%, 220px); height: 30px; pointer-events: none; mask-image: linear-gradient(90deg, transparent, black 50%) }
      button { position: absolute; right: 0; bottom: 0; width: 32px; height: 30px; border: 0; background: transparent; padding: 0 }
      button[aria-expanded="false"] {
        top: env(safe-area-inset-top); right: 50%; transform: translateX(50%);
        width: 40px; height: 18px; border-radius: 0 0 7px 7px; color: #084a9f;
        background: white; box-shadow: 0 1px 5px #0e294844;
      }
      button[aria-expanded="false"] svg { transform: rotate(180deg) }
      @media (max-width: 800px) {
        .brand, .wave { display: none }
        nav { padding-right: 32px }
      }
      @media (max-width: 540px) {
        nav { gap: 0; font-size: 11px }
        a { flex: auto; gap: 3px; padding-inline: 3px }
        a img, a svg { width: 13px; height: 13px }
      }
      @media (max-width: 390px) {
        nav { font-size: 10px }
        a { gap: 2px; padding-inline: 1px }
        a img, a svg { width: 11px; height: 11px }
      }
      @media (max-width: 330px) {
        a svg { display: none }
      }
      @media print { :host { display: none } }
    </style>
    <nav id="sites" aria-label="nationen.org">
      <a class="brand" href="https://nationen.org/">nationen.org</a>
      ${sites.map(([key, name, url, logo]) =>
        `<a href="${url}" ${key === active ? 'aria-current="page"' : ""}>${logo}${name}</a>`
      ).join("")}
      <svg class="wave" viewBox="0 0 240 30" preserveAspectRatio="none" fill="none" stroke="#76ace4" stroke-width=".55" aria-hidden="true">
        ${Array.from({ length: 16 }, (_, i) => `<path d="M0 ${37-i} Q60 ${-37+i*4} 120 ${13+i} T240 ${3-i}"/>`).join("")}
      </svg>
    </nav>
    <button type="button" aria-controls="sites">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>
    </button>`;

  const nav = root.querySelector("nav");
  const toggle = root.querySelector("button");
  const key = "nationen.org:bar-hidden";
  function display(hidden) {
    nav.hidden = hidden;
    document.documentElement.style.setProperty("--nationen-height", hidden ? "0px" : "calc(30px + env(safe-area-inset-top))");
    toggle.setAttribute("aria-expanded", String(!hidden));
    toggle.title = hidden ? "nationen.org einblenden" : "nationen.org ausblenden";
    toggle.setAttribute("aria-label", toggle.title);
  }
  let hidden = false;
  try { hidden = localStorage.getItem(key) === "1"; } catch { /* Storage is optional. */ }
  display(hidden);
  toggle.addEventListener("click", () => {
    display(!nav.hidden);
    try { localStorage.setItem(key, nav.hidden ? "1" : "0"); } catch { /* Keep the in-page choice. */ }
  });
  document.body.prepend(host);
})();
