import type { ReactNode } from "react";
import { SectionHeading } from "@/components/SectionHeading";

type ContentSectionProps = {
  id: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function ContentSection({
  id,
  title,
  description,
  children,
  className,
}: ContentSectionProps) {
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className={`scroll-mt-8 rounded-2xl border border-green-border bg-paper/75 p-5 shadow-sm sm:p-8 lg:p-10 ${className ?? ""}`}
      id={id}
    >
      <SectionHeading
        className="mb-6 sm:mb-8"
        description={description}
        id={`${id}-heading`}
        title={title}
      />
      <div className="space-y-4 text-base leading-7 text-ink">{children}</div>
    </section>
  );
}
