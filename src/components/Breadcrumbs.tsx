import Link from "next/link";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
  className?: string;
};

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`text-sm text-muted ${className ?? ""}`}
    >
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, index) => {
          const isCurrentPage = index === items.length - 1;

          return (
            <li className="inline-flex items-center gap-2" key={item.label}>
              {index > 0 && (
                <span aria-hidden="true" className="text-green-primary">
                  /
                </span>
              )}
              {item.href && !isCurrentPage ? (
                <Link
                  className="inline-flex min-h-11 items-center rounded-sm underline-offset-4 hover:text-green-deep hover:underline"
                  href={item.href}
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isCurrentPage ? "page" : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
