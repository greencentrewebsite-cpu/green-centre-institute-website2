import Image from "next/image";
import Link from "next/link";
import { homeAffiliates, homeFocusAreas } from "@/lib/homepage-content";
import { programmeIds, programmes } from "@/lib/programmes";
import { PageContainer } from "@/components/PageContainer";
import { styles } from "./home-styles";

const focusIcons = {
  book: (
    <path d="M4 5a2 2 0 0 1 2-2h5v16H6a2 2 0 0 0-2 2V5Zm16 0a2 2 0 0 0-2-2h-5v16h5a2 2 0 0 1 2 2V5Z" />
  ),
  flask: <path d="M9 3h6M10 3v6L4.5 18.5A1.8 1.8 0 0 0 6 21h12a1.8 1.8 0 0 0 1.5-2.5L14 9V3" />,
  leaf: <path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Zm0 0 7-7" />,
  users: (
    <path d="M16 19v-1.5A3.5 3.5 0 0 0 12.5 14h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm10 8v-1.5a3.5 3.5 0 0 0-2.5-3.3M15 5.2a3 3 0 0 1 0 5.6" />
  ),
} as const;

export function FocusStrip() {
  return (
    <section className={styles.focusStrip} aria-labelledby="focus-heading">
      <PageContainer className={styles.sectionInner}>
        <h2 id="focus-heading" className="sr-only">
          Our focus areas
        </h2>
        <ul className={styles.focusList}>
          {homeFocusAreas.map((area) => (
            <li key={area.title} className={styles.focusItem}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={styles.focusIcon}
              >
                {focusIcons[area.icon]}
              </svg>
              <div>
                <p className={styles.focusTitle}>{area.title}</p>
                <p className={styles.focusSubtitle}>{area.subtitle}</p>
              </div>
            </li>
          ))}
        </ul>
      </PageContainer>
    </section>
  );
}

export function AboutIntro() {
  return (
    <section className={styles.about} aria-labelledby="about-heading">
      <PageContainer className={styles.aboutInner}>
        <p className={styles.eyebrow}>About the Institute</p>
        <h2 id="about-heading" className={styles.sectionTitle}>
          Green Centre Institute of Natural Medicine
        </h2>
        <p className={styles.bodyText}>
          Green Centre Institute of Natural Medicine focuses on natural medicine education, research,
          practical learning and professional development. Our programmes combine classroom teaching,
          laboratory and field practice, and supervised student work on medicinal plants.
        </p>
        <Link href="/about-us" className={styles.textLink}>
          Learn more about us
        </Link>
      </PageContainer>
    </section>
  );
}

export function ProgrammeCards() {
  return (
    <section className={styles.section} aria-labelledby="programmes-heading">
      <PageContainer className={styles.sectionInner}>
        <p className={styles.eyebrow}>Programmes</p>
        <h2 id="programmes-heading" className={styles.sectionTitle}>
          Discover our programmes
        </h2>
        <ul className={styles.programmeGrid}>
          {programmeIds.map((id) => {
            const programme = programmes[id];
            return (
              <li key={id} className={styles.programmeCard}>
                <div className={styles.programmeImageWrap}>
                  <Image
                    src={programme.image}
                    alt={programme.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                    className={styles.programmeImage}
                  />
                </div>
                <div className={styles.programmeBody}>
                  <h3 className={styles.programmeTitle}>{programme.title}</h3>
                  <p className={styles.programmeText}>{programme.introduction}</p>
                  <div className={styles.programmeActions}>
                    <Link href={programme.route} className={styles.buttonPrimary}>
                      View Programme
                    </Link>
                    <Link href="/admissions/registration" className={styles.buttonSecondary}>
                      Apply
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </PageContainer>
    </section>
  );
}

export function AffiliatesStrip() {
  return (
    <section className={styles.section} aria-labelledby="affiliates-heading">
      <PageContainer className={styles.sectionInner}>
        <p className={styles.eyebrow}>Partners</p>
        <h2 id="affiliates-heading" className={styles.sectionTitle}>
          Affiliates and institutional partners
        </h2>
        <ul className={styles.affiliateGrid}>
          {homeAffiliates.map((affiliate) => (
            <li key={affiliate.name} className={styles.affiliateItem}>
              {affiliate.logo ? (
                <Image
                  src={affiliate.logo.src}
                  alt={affiliate.logo.alt}
                  width={160}
                  height={80}
                  className={styles.affiliateLogo}
                />
              ) : null}
              <p className={styles.affiliateName}>{affiliate.name}</p>
            </li>
          ))}
        </ul>
      </PageContainer>
    </section>
  );
}
