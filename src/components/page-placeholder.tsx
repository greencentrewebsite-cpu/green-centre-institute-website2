type PagePlaceholderProps = {
  title: string;
};

export function PagePlaceholder({ title }: PagePlaceholderProps) {
  return (
    <section aria-labelledby="page-title" className="placeholder">
      <p className="placeholder-label">Page placeholder</p>
      <h1 className="placeholder-title" id="page-title">
        {title}
      </h1>
      <p className="placeholder-note">Content for this page will be added here.</p>
    </section>
  );
}
