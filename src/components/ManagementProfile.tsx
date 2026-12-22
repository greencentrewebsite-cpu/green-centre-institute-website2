import Image from "next/image";
import type { ManagementMember } from "@/lib/management-data";

type ManagementProfileProps = {
  member: ManagementMember;
  featured?: boolean;
};

export function ManagementProfile({
  member,
  featured = false,
}: ManagementProfileProps) {
  return (
    <article
      className={`overflow-hidden rounded-2xl border border-green-border bg-white shadow-sm ${
        featured ? "sm:flex" : ""
      }`}
    >
      <div
        className={`relative aspect-[4/5] w-full bg-green-pale ${
          featured ? "sm:w-64 sm:shrink-0" : ""
        }`}
      >
        <Image
          alt={`Portrait of ${member.name}`}
          className="object-contain"
          fill
          sizes={
            featured
              ? "(min-width: 640px) 256px, 100vw"
              : "(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
          }
          src={member.image}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-lg font-bold leading-snug text-green-deep">
          {member.name}
        </h3>
        <p className="mt-1 text-sm font-semibold leading-6 text-ink">
          {member.title}
        </p>

        {member.biography ? (
          <details className="group mt-4 border-t border-green-border pt-4">
            <summary className="w-fit cursor-pointer text-sm font-semibold text-green-deep underline underline-offset-4 focus-visible:outline-offset-4">
              Read biography
            </summary>
            <p className="mt-3 text-sm leading-6 text-muted">
              {member.biography}
            </p>
          </details>
        ) : null}
      </div>
    </article>
  );
}
