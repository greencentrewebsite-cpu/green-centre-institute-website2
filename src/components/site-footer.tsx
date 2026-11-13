import Link from "next/link";
import Image from "next/image";
import { footerNavigation } from "@/lib/site-navigation";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <Link
          aria-label="Green Centre Institute of Natural Medicine home"
          className="footer-credit inline-flex items-center gap-3"
          href="/"
        >
          <Image
            alt=""
            className="size-11 shrink-0 rounded bg-white object-contain p-0.5"
            height={1308}
            src="/images/Nature’s Voice Yin-Yang Emblem.png"
            width={1202}
          />
          <span>Green Centre Institute of Natural Medicine</span>
        </Link>
        <nav aria-label="Footer navigation">
          <ul className="footer-links">
            {footerNavigation.map((link) => (
              <li key={link.href}>
                <Link className="footer-link" href={link.href}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
