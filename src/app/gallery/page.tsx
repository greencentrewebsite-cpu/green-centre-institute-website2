import Link from "next/link";
import { GalleryBillboard } from "@/components/gallery/gallery-billboard";
import { PageContainer } from "@/components/PageContainer";
import { centres } from "@/lib/centres";
import { galleryProgrammes } from "@/lib/gallery-content";

export default function GalleryPage() {
  return (
    <div className="gallery-route">
      <PageContainer className="pb-10">
        <GalleryBillboard />

        <section aria-labelledby="gallery-programmes-title" className="gallery-section">
          <h2 id="gallery-programmes-title">Programme Archive</h2>
          <ul className="gallery-grid">
            {galleryProgrammes.map((programme) => (
              <li key={programme.slug}>
                <Link className="gallery-card" href={`/gallery/${programme.slug}`}>
                  <strong>{programme.title}</strong>
                  <small>Browse by year</small>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="gallery-centres-title" className="gallery-section">
          <h2 id="gallery-centres-title">Centre Galleries</h2>
          <div className="space-y-6">
            {centres.map((centre) => (
              <section
                className="rounded-2xl border border-green-border bg-white p-6 shadow-sm"
                id={centre.galleryId}
                key={centre.galleryId}
              >
                <h3 className="text-xl font-bold text-green-deep">{centre.name} Gallery</h3>
                <p className="mt-3 text-muted">Photographs and activities will be added when available.</p>
              </section>
            ))}
            <section className="rounded-2xl border border-green-border bg-white p-6 shadow-sm" id="alumni-gallery">
              <h3 className="text-xl font-bold text-green-deep">Alumni Gallery</h3>
              <p className="mt-3 text-muted">Alumni photographs and activities will be added when available.</p>
            </section>
          </div>
        </section>
      </PageContainer>
    </div>
  );
}
