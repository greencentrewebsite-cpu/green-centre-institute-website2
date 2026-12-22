import type { Metadata } from "next";
import { LeadershipProfile, type LeadershipMember } from "@/components/LeadershipProfile";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Board of Directors",
  description: "The Board of Directors of Green Centre Institute of Natural Medicine.",
};

const boardMembers: readonly LeadershipMember[] = [
  { name: "HRH Prof. Shettima Abdulkadir Saidu, PhD", title: "Chairman, Board of Directors", image: "/Management/Prof%20Shettima.jpg" },
  { name: "Dr. Darlington Chukwudi Okafor", title: "Vice President / Executive Director, Programmes and Linkages / Member, Board of Directors", image: "/Management/Dr%20Darlington.jpg" },
  { name: "Juliet Osinubi", title: "Head of Administration / General Secretary, Board of Directors", image: "/Management/juliet.jpg" },
  { name: "Nelson Lekwuna", title: "Assistant General Secretary, Board of Directors", image: "/Management/Nelson.jpg" },
  { name: "Prof. Wole Alakija, PhD", title: "Director of Studies / Member, Board of Directors", image: "/Management/Prof%20Wole.jpg" },
  { name: "Dr. Godwin C. Ihesie", title: "Director of Natural and Traditional Medicine / Member, Board of Directors", image: "/Management/Dr%20ihesie.jpg" },
  { name: "Dr. Okafor Ugwuba Izuchukwu Emmanuel, PhD", title: "Director of Medical Science / Member, Board of Directors", image: "/Management/Dr%20Okafor.jpg" },
  { name: "Nurse Faith Nwabogu", title: "Director of Community Midwifery / Member, Board of Directors", image: "/Management/Nurse%20Faith.jpg" },
  { name: "Goodness Ihuoma Okafor", title: "Director of Student Affairs / Member, Board of Directors", image: "/Management/Goodness.jpg" },
  { name: "Dr. Abdulquadri Olanrewaju Jamiyu, DN.PT", title: "Director of Physical Therapy / Member, Board of Directors", image: "/Management/Dr%20Abdulquadri.jpg" },
  { name: "Prof. Doyin Awoyale (SAN), PhD", title: "Legal Adviser / Member, Board of Directors", image: "/Management/Prof%20Doyin.jpg" },
  { name: "Dr. Aminu Wada Abdulkadir", title: "National Public Relations and Regional Officer / Member, Board of Directors", image: "/Management/Dr%20Aminu.jpg" },
  { name: "Dr. Cajetan Onyeka", title: "Deputy Director of Programmes / Member, Board of Directors", image: "/Management/Dr%20Cajetan.jpg" },
  { name: "Dr. Esther Olaosho Sowunmi", title: "Head of Pharmacology / Member, Board of Directors", image: "/Management/Dr%20Esther.jpg" },
  { name: "Dr. Nurudeen Olabode Ajibade, DN.PT", title: "Head of Natural and Traditional Medicine / Member, Board of Directors", image: "/Management/Dr%20Nurudeen.jpg" },
  { name: "Otunba Akingbade Olufemi", title: "Alumni National President / Member, Board of Directors", image: "/Management/otunba.jpg" },
  { name: "Huldah Erumaka", title: "Alumni Advisory Council / Member, Board of Directors", image: "/Management/huldah.jpg" },
  { name: "Zulaikha Iyabode Bolarinwa", title: "National Alumni Welfare Officer / Member, Board of Directors", image: "/Management/zulaikha.jpg" },
];

export default function BoardOfDirectorsPage() {
  return (
    <PageContainer className="py-8 sm:py-10">
      <div className="space-y-8 sm:space-y-10">
        <PageHeader
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Management", href: "/management" },
            { label: "Board of Directors" },
          ]}
          title="Board of Directors"
        />
        <section aria-labelledby="board-members">
          <h2 className="mb-5 text-2xl font-bold text-ink" id="board-members">
            Board Members
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
            {boardMembers.map((member) => (
              <LeadershipProfile key={member.name} member={member} />
            ))}
          </div>
        </section>
      </div>
    </PageContainer>
  );
}
