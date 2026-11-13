import type { Metadata } from "next";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Management",
  description:
    "The leadership and management team of Green Centre Institute of Natural Medicine.",
};

export default function ManagementPage() {
  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-8 sm:space-y-10">
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Management" },
          ]}
          description="Meet the leadership and management team of Green Centre Institute of Natural Medicine."
          title="Management"
        />

        <div className="rounded-xl border border-green-border bg-white p-8 sm:p-10">
          <div className="text-center">
            <p className="text-lg leading-8 text-muted">
              The management team information is being prepared for publication.
            </p>
            <p className="mt-4 text-base text-muted">
              For enquiries about the leadership of Green Centre Institute, please contact:
            </p>
            <div className="mt-6 space-y-2">
              <p className="font-semibold text-ink">
                <a href="mailto:greencentrewebsite@gmail.com" className="text-green-primary hover:underline">
                  greencentrewebsite@gmail.com
                </a>
              </p>
              <p className="font-semibold text-ink">
                <a href="tel:+2349168276872" className="text-green-primary hover:underline">
                  +234 916 827 6872
                </a>
              </p>
              <p className="text-sm text-muted">
                (Also available on WhatsApp)
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
