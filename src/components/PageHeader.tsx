import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import type { BreadcrumbItem } from "@/components/Breadcrumbs";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  className?: string;
};

export function PageHeader({
  title,
  description,
  breadcrumbs,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={`border-b border-green-border pb-8 sm:pb-10 ${className ?? ""}`}
    >
      {breadcrumbs && (
        <Breadcrumbs className="mb-6" items={breadcrumbs} />
      )}
      <h1 className="max-w-4xl text-3xl font-bold leading-tight tracking-tight text-green-deep sm:text-4xl lg:text-5xl">
        {title}
      </h1>
      {description && (
        <div className="mt-4 max-w-3xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
          {description}
        </div>
      )}
    </header>
  );
}
