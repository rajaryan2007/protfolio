import { email, socials } from "../content";
import type { Theme } from "../theme";
import { Icon } from "./Icon";

export function Dock({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  return (
    <nav className="dock" aria-label="Quick links">
      <a href="#top" aria-label="Back to top">
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      </a>
      <span className="sep" />
      {socials.map((social) => (
        <a key={social.name} href={social.href} aria-label={social.name} title={social.name}>
          <Icon icon={social.icon} />
        </a>
      ))}
      <a href={`mailto:${email}`} aria-label={`Email ${email}`} title={email}>
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
          </g>
        </svg>
      </a>
      <span className="sep" />
      <button type="button" onClick={onToggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
          {theme === "dark" ? (
            <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
            </g>
          ) : (
            <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          )}
        </svg>
      </button>
    </nav>
  );
}
