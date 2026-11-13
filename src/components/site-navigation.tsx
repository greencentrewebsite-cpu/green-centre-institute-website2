"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { mainNavigation } from "@/lib/site-navigation";

export function SiteNavigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (
        target instanceof Node &&
        !menuRef.current?.contains(target) &&
        !toggleRef.current?.contains(target)
      ) {
        setIsOpen(false);
        setOpenSubmenu(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        setOpenSubmenu(null);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link
          aria-label="Green Centre Institute of Natural Medicine home"
          className="site-brand"
          href="/"
          onClick={() => {
            setIsOpen(false);
            setOpenSubmenu(null);
          }}
        >
          <Image
            alt=""
            className="size-11 shrink-0 rounded bg-white object-contain p-0.5 sm:size-12"
            height={1308}
            src="/images/Nature’s Voice Yin-Yang Emblem.png"
            width={1202}
          />
          <span>Green Centre Institute of Natural Medicine</span>
        </Link>
        <button
          aria-controls="site-menu"
          aria-expanded={isOpen}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          className="menu-toggle"
          onClick={() => {
            setIsOpen((open) => !open);
            setOpenSubmenu(null);
          }}
          ref={toggleRef}
          type="button"
        >
          <span aria-hidden="true" className="menu-toggle-dot" />
          <span aria-hidden="true" className="menu-toggle-dot" />
          <span aria-hidden="true" className="menu-toggle-dot" />
        </button>
      </div>
      <nav
        aria-label="Main navigation"
        className="menu-panel"
        aria-hidden={!isOpen}
        data-open={isOpen}
        inert={!isOpen}
        id="site-menu"
        ref={menuRef}
      >
        <ul className="menu-links">
          {mainNavigation.map((item) => {
            if ("href" in item) {
              return (
                <li key={item.href}>
                  <Link
                    className="menu-link"
                    href={item.href}
                    onClick={() => {
                      setIsOpen(false);
                      setOpenSubmenu(null);
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            }

            const isSubmenuOpen = openSubmenu === item.id;
            const submenuId = `submenu-${item.id}`;
            return (
              <li key={item.id}>
                <button
                  aria-controls={submenuId}
                  aria-expanded={isSubmenuOpen}
                  className="menu-link menu-disclosure"
                  onClick={() =>
                    setOpenSubmenu(isSubmenuOpen ? null : item.id)
                  }
                  type="button"
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`menu-disclosure-indicator${isSubmenuOpen ? " is-open" : ""}`}
                  />
                </button>
                <ul
                  className="menu-links menu-submenu"
                  aria-hidden={!isSubmenuOpen}
                  data-open={isSubmenuOpen}
                  inert={!isSubmenuOpen}
                  id={submenuId}
                >
                  {item.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        className="menu-link"
                        href={link.href}
                        onClick={() => {
                          setIsOpen(false);
                          setOpenSubmenu(null);
                        }}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
