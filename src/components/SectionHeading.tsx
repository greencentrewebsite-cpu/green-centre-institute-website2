import type { ReactNode } from "react";

type SectionHeadingProps = {
  title: string;
  description?: ReactNode;
  id?: string;
  level?: 2 | 3;
  className?: string;
};

export function SectionHeading({
  title,
  description,
  id,
  level = 2,
  className,
}: SectionHeadingProps) {
  const headingClassName =
    level === 2
      ? "text-2xl font-bold leading-tight tracking-tight text-green-deep sm:text-3xl"
      : "text-xl font-bold leading-tight tracking-tight text-green-deep sm:text-2xl";

  return (
    <div className={`space-y-3 ${className ?? ""}`}>
      {level === 2 ? (
        <h2 className={headingClassName} id={id}>
          {title}
        </h2>
      ) : (
        <h3 className={headingClassName} id={id}>
          {title}
        </h3>
      )}
      {description && (
        <div className="max-w-3xl text-base leading-7 text-muted">
          {description}
        </div>
      )}
    </div>
  );
}
