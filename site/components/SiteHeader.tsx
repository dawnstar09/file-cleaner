"use client";

import { SiteLink as Link } from "@/components/SiteLink";
import { usePathname } from "next/navigation";
import { Download, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { asset, SITE } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";

const NAV = [
  { href: "/#features", label: "기능" },
  { href: "/#start", label: "사용 방법" },
  { href: "/#faq", label: "자주 묻는 질문" },
  { href: "/updates/", label: "업데이트 소식" },
];

const same = (a: string | null, b: string) => !b.includes("#") && (a ?? "").replace(/\/+$/, "") === b.replace(/\/+$/, "");

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className={`site-header${scrolled || open ? " is-scrolled" : ""}`}>
        <div className="container">
          <Link href="/" className="brand" aria-label={`${SITE.name} 처음으로`}>
            <img src={asset("/logo.png")} alt="" width={30} height={30} />
            {SITE.name}
          </Link>
          <nav className="main-nav" aria-label="주요 메뉴">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={same(pathname, n.href) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            <Link href="/#download" className="btn btn-primary btn-sm header-download">
              <Download size={16} aria-hidden />
              다운로드
            </Link>
            <button
              type="button"
              className="icon-btn menu-btn"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>
      {open && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="모바일 메뉴">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </Link>
          ))}
          <Link href="/#download" className="btn btn-primary" onClick={() => setOpen(false)} style={{ marginTop: 8 }}>
            <Download size={16} aria-hidden />
            다운로드
          </Link>
        </nav>
      )}
    </>
  );
}
