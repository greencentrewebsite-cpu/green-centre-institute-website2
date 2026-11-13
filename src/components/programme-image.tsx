"use client";

import Image from "next/image";
import styles from "./programme-image.module.css";

type ProgrammeImageProps = {
  src: string;
  alt: string;
  title: string;
  sizes: string;
  className: string;
};

export function ProgrammeImage({
  src,
  alt,
  title,
  sizes,
  className,
}: ProgrammeImageProps) {
  return (
    <div className={`${className} ${styles.imageContainer}`}>
      <div className={styles.imageWrapper}>
        <div className={styles.imageContent}>
          <Image
            alt={alt}
            className={styles.image}
            fill
            sizes={sizes}
            src={src}
            priority
          />
        </div>
      </div>
    </div>
  );
}
