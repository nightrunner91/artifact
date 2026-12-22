import type { CSSProperties } from "react";

const BRAND_CHARS = Array.from("АРТЕФАКТ");
const PRELOADER_SEEN_KEY = "artifact:preloader-seen";

export const PRELOADER_CSS = `
html.is-preloader-skipped .preloader {
  display: none;
}

.preloader {
  position: fixed;
  inset: 0;
  z-index: 1000;
  overflow: hidden;
  color: var(--ink, #17140f);
  font-family: "Onest", system-ui, -apple-system, "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
  animation: preloader-done 0.01s linear 1.82s forwards;
}

.preloader *,
.preloader *::before,
.preloader *::after {
  box-sizing: border-box;
}

.preloader__panels {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.preloader__panel {
  position: relative;
  background: #f0ebe1;
  will-change: transform;
  animation: preloader-panel-out 0.5s cubic-bezier(0.76, 0, 0.24, 1) forwards;
  animation-delay: calc(1.22s + var(--i, 0) * 0.045s);
}

.preloader__panel::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.42),
    rgba(255, 255, 255, 0) 42%
  );
}

.preloader__panel::after {
  content: "";
  position: absolute;
  inset: 0;
  background: url("/assets/home/paper-grain.png") repeat;
  background-size: 160px 160px;
  opacity: 0.62;
}

.preloader__ui {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(22px, 2.4vw, 36px);
  animation: preloader-ui-out 0.24s cubic-bezier(0.4, 0, 0.2, 1) 1.16s forwards;
}

.preloader__brand {
  display: inline-flex;
  align-items: center;
  gap: clamp(12px, 1.5vw, 18px);
}

.preloader__mark {
  display: block;
  flex: none;
  width: auto;
  height: clamp(38px, 4.7vw, 58px);
  overflow: visible;
}

.preloader__tri-line {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.1;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  animation: preloader-draw 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) 0.05s forwards;
}

.preloader__tri-fill {
  fill: currentColor;
  opacity: 0;
  transform-box: fill-box;
  transform-origin: 50% 100%;
  transform: scale(0.86);
  animation: preloader-fill 0.38s cubic-bezier(0.2, 0.8, 0.2, 1) 0.36s forwards;
}

.preloader__word {
  display: inline-flex;
  font-family: "Onest", system-ui, -apple-system, "Segoe UI", sans-serif;
  font-weight: 700;
  font-size: clamp(26px, 3.6vw, 44px);
  line-height: 1;
  letter-spacing: 0.08em;
  font-variant-ligatures: none;
  white-space: nowrap;
}

.preloader__clip {
  display: inline-block;
  overflow: hidden;
  padding: 0.12em 0 0.04em;
  margin: -0.12em 0 -0.04em;
}

.preloader__ch {
  display: inline-block;
  transform: translateY(118%);
  animation: preloader-char 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
  animation-delay: calc(0.14s + var(--i, 0) * 0.048s);
}

@keyframes preloader-char {
  to { transform: translateY(0); }
}

@keyframes preloader-draw {
  to { stroke-dashoffset: 0; }
}

@keyframes preloader-fill {
  to { opacity: 1; transform: scale(1); }
}

@keyframes preloader-ui-out {
  to { opacity: 0; transform: translateY(-14px); }
}

@keyframes preloader-panel-out {
  to { transform: translateY(-101%); }
}

@keyframes preloader-done {
  to { visibility: hidden; pointer-events: none; }
}

@media (prefers-reduced-motion: reduce) {
  .preloader {
    display: none;
  }
}
`;

export function Preloader() {
  return (
    <div
      className="preloader"
      id="preloader"
      role="status"
      aria-live="polite"
      aria-label="Загрузка сайта"
    >
      <div className="preloader__panels" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="preloader__panel"
            style={{ "--i": index } as CSSProperties}
          />
        ))}
      </div>

      <div className="preloader__ui" aria-hidden="true">
        <div className="preloader__brand">
          <svg
            className="preloader__mark"
            viewBox="0 0 40 36"
            focusable="false"
          >
            <path
              className="preloader__tri-fill"
              d="M20 1.5 38.5 34.5H1.5L20 1.5Z"
            />
            <path
              className="preloader__tri-line"
              d="M20 1.5 38.5 34.5H1.5L20 1.5Z"
              pathLength="100"
            />
          </svg>
          <span className="preloader__word">
            {BRAND_CHARS.map((char, index) => (
              <span key={index} className="preloader__clip">
                <span
                  className="preloader__ch"
                  style={{ "--i": index } as CSSProperties}
                >
                  {char}
                </span>
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

export const PRELOADER_SCRIPT = `(function(){try{var d=document.documentElement;var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;var nav=window.performance&&performance.getEntriesByType?performance.getEntriesByType("navigation")[0]:null;var type=nav?nav.type:(performance.navigation&&performance.navigation.type===1?"reload":"navigate");var seen=false;try{seen=window.sessionStorage.getItem("${PRELOADER_SEEN_KEY}")==="1"}catch(e){}var show=!reduce&&(type==="reload"||(!seen&&type!=="back_forward"));if(!show){d.classList.add("is-preloader-skipped");return}try{window.sessionStorage.setItem("${PRELOADER_SEEN_KEY}","1")}catch(e){}window.setTimeout(function(){d.classList.add("is-preloader-skipped")},1900)}catch(e){}})();`;
