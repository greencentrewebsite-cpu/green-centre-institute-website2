import Image from "next/image";

export type LeadershipMember = {
  name: string;
  title: string;
  image: string | null;
};

export function LeadershipProfile({
  member,
  featured = false,
}: {
  member: LeadershipMember;
  featured?: boolean;
}) {
  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${
        featured ? "border-green-primary ring-1 ring-green-primary" : "border-green-border"
      }`}
    >
      <div className="relative aspect-[4/5] w-full bg-green-pale">
        {member.image ? (
          <Image
            alt={`Portrait of ${member.name}`}
            className="object-contain"
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
            src={member.image}
          />
        ) : (
          <div className="flex h-full items-center justify-center p-6 text-center text-sm font-semibold text-green-deep">
            Photograph to be provided
          </div>
        )}
      </div>
      <div className="p-5 sm:p-6">
        <h3 className="text-lg font-bold leading-snug text-green-deep">
          {member.name}
        </h3>
        <p className="mt-1 text-sm font-semibold leading-6 text-ink">
          {member.title}
        </p>
      </div>
    </article>
  );
}
