import Image from "next/image";
import { galleryBillboardPhotos, galleryBillboardServices, galleryImageSrc as encodeSrc } from "@/lib/gallery-content";

export function GalleryBillboard() {
  const [primary, ...supporting] = galleryBillboardPhotos;

  return (
    <section aria-labelledby="gallery-billboard-title" className="gallery-billboard">
      <div>
        <div className="gallery-logo">
          <Image
            alt=""
            height={1308}
            src="/images/Nature%E2%80%99s%20Voice%20Yin-Yang%20Emblem.png"
            width={1308}
          />
          <span>Green Centre Institute of Natural Medicine</span>
        </div>
        <h1 className="gallery-headline" id="gallery-billboard-title">
          Gallery of Green Centre Life and Learning
        </h1>
        <span aria-hidden="true" className="gallery-accent-line" />
        <p className="gallery-supporting">
          Photographs from our programmes, arranged by programme, year and activity.
        </p>
        <ul aria-label="Gallery activities" className="gallery-services">
          {galleryBillboardServices.map((service) => (
            <li key={service}>{service}</li>
          ))}
        </ul>
      </div>
      <div className="gallery-panels">
        {primary ? (
          <figure className="gallery-panel">
            <Image alt={primary.alt} fill sizes="(min-width: 900px) 40vw, 100vw" src={encodeSrc(primary.src)} />
            <figcaption>{primary.caption}</figcaption>
          </figure>
        ) : null}
        {supporting.map((photo) => (
          <figure className="gallery-panel" key={photo.src}>
            <Image alt={photo.alt} fill sizes="(min-width: 900px) 20vw, 50vw" src={encodeSrc(photo.src)} />
            <figcaption>{photo.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
