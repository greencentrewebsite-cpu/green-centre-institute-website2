import type { Metadata } from "next";
import Link from "next/link";
import { PageContainer } from "@/components/PageContainer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { mainNavigation } from "@/lib/site-navigation";

export const metadata: Metadata = {
  title: "About Green Centre",
  description:
    "Learn about Green Centre Institute of Natural Medicine and its purpose, vision, mission and approach to natural medicine.",
};

const aboutLinks = mainNavigation.flatMap((item) =>
  "id" in item && item.id === "about-us" ? item.links : [],
);

export default function AboutUsPage() {
  return (
    <PageContainer className="py-8 sm:py-10">
      <Breadcrumbs
        className="mb-6"
        items={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      />

      <div className="mx-auto max-w-4xl">
        <header className="border-b border-green-border pb-8">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            About Us
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
            Green Centre Institute of Natural Medicine supports the development
            of natural and alternative medicine through education, research,
            training and professional development.
          </p>
        </header>

        <div className="space-y-8 py-8 sm:space-y-10 sm:py-10">
          <section aria-labelledby="who-we-are-heading" id="who-we-are">
            <h2 className="text-2xl font-bold text-ink" id="who-we-are-heading">
              Who We Are
            </h2>
            <div className="mt-3 space-y-3 leading-7 text-muted">
              <p>
                Green Centre, also known as Green Centre for Alternative Medicine
                Practitioners (Green Centre Academy), grew from a desire to share
                health knowledge and promote an understanding of nature in
                maintaining health. The Institute seeks to support African
                traditional and alternative medicine practitioners through
                education and research.
              </p>
              <p>
                Its focus includes research and development, professional
                training, skill acquisition, medicinal plant cultivation and
                the application of modern biotechnology. Green Centre encourages
                collaboration among traditional medicine practitioners,
                naturopaths and orthodox healthcare professionals.
              </p>
            </div>
          </section>

          <section aria-labelledby="what-we-do-heading" id="what-we-do">
            <h2 className="text-2xl font-bold text-ink" id="what-we-do-heading">
              What We Do
            </h2>
            <p className="mt-3 leading-7 text-muted">
              The Institute focuses on research and development, practice and
              training in natural and alternative medicine. Its work also
              encompasses professional education, capacity building, medicinal
              plant cultivation and the use of modern biotechnology for
              healthcare development.
            </p>
          </section>

          <div className="grid gap-8 rounded-xl bg-green-faded p-5 sm:p-7 md:grid-cols-2">
            <section aria-labelledby="vision-heading" id="our-vision">
              <h2 className="text-2xl font-bold text-ink" id="vision-heading">
                Our Vision
              </h2>
              <p className="mt-3 leading-7 text-muted">
                sustainable healthcare.
              </p>
              <p className="mt-3 leading-7 text-muted">
                We aspire to advance the recognition and development of natural
                medicine through quality education, scientific research and the
                responsible preservation of indigenous healing knowledge. We aim
                to contribute to a future where traditional knowledge and modern
                scientific understanding work together to improve healthcare for
                communities across Africa and beyond.
              </p>
            </section>
            <section aria-labelledby="mission-heading" id="our-mission">
              <h2 className="text-2xl font-bold text-ink" id="mission-heading">
                Our Mission
              </h2>
              <p className="mt-3 leading-7 text-muted">
                To train competent, ethical and research-driven natural
                medicine practitioners through evidence-based education,
                practical clinical training, and innovation.
              </p>
              <p className="mt-3 leading-7 text-muted">
                We are committed to providing quality learning experiences that
                strengthen students&apos; knowledge and practical skills in
                natural medicine. Through professional training, research
                activities, practical clinical exposure and innovative learning
                methods, we seek to develop practitioners who understand the
                responsible application of natural medicine and its contribution
                to healthcare.
              </p>
            </section>
          </div>

          <section aria-labelledby="approach-heading" id="our-approach">
            <h2 className="text-2xl font-bold text-ink" id="approach-heading">
              Our Approach
            </h2>
            <p className="mt-3 leading-7 text-muted">
              Combining traditional Nigerian herbal knowledge with modern
              scientific research to deliver holistic, safe, and locally
              relevant healthcare training. Our programs emphasize hands-on
              clinical practice, community health outreach, and rigorous
              evidence-based research.
            </p>
            <p className="mt-3 leading-7 text-muted">
              We bring together indigenous knowledge, scientific investigation
              and practical learning to help students develop a deeper
              understanding of natural medicine. Through practical
              demonstrations, clinical learning experiences, community
              engagement and research activities, we promote responsible
              knowledge development and the application of natural medicine to
              relevant healthcare needs.
            </p>
          </section>        </div>

        <section
          aria-labelledby="explore-heading"
          className="border-t border-green-border pt-8"
        >
          <h2 className="text-2xl font-bold text-ink" id="explore-heading">
            Explore More About Us
          </h2>
          <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {aboutLinks.map((link) => (
              <li key={link.href}>
                <Link
                  className="inline-flex min-h-11 items-center py-2 font-semibold text-ink underline decoration-green-primary underline-offset-4 hover:text-muted"
                  href={link.href}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageContainer>
  );
}
