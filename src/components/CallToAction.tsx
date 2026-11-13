import Link from "next/link";
import type { ReactNode } from "react";
import { useId } from "react";

type CallToActionProps = {
  title: string;
  description?: ReactNode;
  href: string;
  linkLabel: string;
  className?: string;
};

export function CallToAction({
  title,
  description,
  href,
  linkLabel,
  className,
}: CallToActionProps) {
  const headingId = useId();

  return (
    <aside
      aria-labelledby={headingId}
      className={`flex flex-col gap-6 rounded-2xl border border-green-deep bg-green-deep p-6 text-paper sm:flex-row sm:items-center sm:justify-between sm:p-8 ${className ?? ""}`}
    >
      <div className="max-w-2xl space-y-2">
        <h2
          className="text-xl font-bold leading-tight sm:text-2xl"
          id={headingId}
        >
          {title}
        </h2>
        {description && (
          <div className="text-sm leading-6 text-green-pale sm:text-base">
            {description}
          </div>
        )}
      </div>
      <Link
        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-red-accent px-5 py-3 text-center text-sm font-bold text-paper transition-colors hover:bg-red-soft hover:text-ink"
        href={href}
      >
        {linkLabel}
      </Link>
    </aside>
  );
}
