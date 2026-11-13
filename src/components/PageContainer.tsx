import type { ReactNode } from "react";

type PageContainerProps = {
  children: ReactNode;
  className?: string;
};

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div
      className={`mx-auto w-full max-w-[var(--content-width)] ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
