import { HomeHero } from "@/components/home/home-hero";
import { LagosClock } from "@/components/home/lagos-clock";
import {
  AboutIntro,
  AffiliatesStrip,
  FocusStrip,
  ProgrammeCards,
} from "@/components/home/home-sections";
import "@/components/home/home.css";
import { styles } from "@/components/home/home-styles";

export default function HomePage() {
  return (
    <>
      <div className={styles.infoBar}>
        <LagosClock />
      </div>
      <HomeHero />
      <FocusStrip />
      <AboutIntro />
      <ProgrammeCards />
      <AffiliatesStrip />
    </>
  );
}
