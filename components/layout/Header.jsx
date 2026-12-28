"use client";
import { useState } from "react";
import { Menu, X, ShoppingBag, ArrowUpRight } from "lucide-react";
const links = [
  ["Home", "#home"],
  ["Our Products", "#products"],
  ["Quote Estimator", "#quote"],
  ["About Us", "#about"],
  ["Contact", "#contact"],
];
export function Brand({ light = false }) {
  return (
    <a
      href="#home"
      className={"brand " + (light ? "brand-light" : "")}
      aria-label="Claire Leader Global Group home"
    >
      <span className="brand-monogram">
        CL<span className="brand-leaf">✦</span>
      </span>
      <span>
        <strong>Claire Leader</strong>
        <small>GLOBAL GROUP · OUR HOME TASTE</small>
      </span>
    </a>
  );
}
export default function Header({ count }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <a
            href="#quote"
            className="bag"
            aria-label={count + " selected products"}
          >
            <ShoppingBag size={21} />
            <span>{count}</span>
          </a>
          <a className="button header-cta" href="#quote">
            Request a Quote <ArrowUpRight size={17} />
          </a>
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="menu-button"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
