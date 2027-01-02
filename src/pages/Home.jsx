import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import useSiteTexts from "@/hooks/useSiteTexts";
import Masthead from "@/components/home/Masthead";
import IdentityBand from "@/components/home/IdentityBand";
import Section from "@/components/site/Section";
import Highlights from "@/components/home/Highlights";
import WorkIndex from "@/components/projects/WorkIndex";
import Capabilities from "@/components/home/Capabilities";
import ReadingStrip from "@/components/home/ReadingStrip";
import ContactBlock from "@/components/home/ContactBlock";

const INTERESTS = ["AI research", "Debate", "Civic policy", "Hardware", "OpenSCAD", "Film", "Music"];

export default function Home() {
  const texts = useSiteTexts();
  const [placards, setPlacards] = useState([]);
  const [awards, setAwards] = useState([]);

  useEffect(() => {
    base44.entities.Placard.list("sort_order", 200).then(setPlacards).catch(() => setPlacards([]));
    base44.entities.Award.list("sort_order", 100).then(setAwards).catch(() => setAwards([]));
  }, []);

  const secondParagraphs = String(texts.about_p2 || "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-background text-foreground">
      <Masthead texts={texts} />
      <IdentityBand status={texts.brand_status} interests={INTERESTS} />

      <Section id="profile" label={texts.about_heading || "Profile"}>
        <div className="max-w-[70ch] space-y-5">
          <p className="text-[16px] leading-[1.75] text-foreground/85">{texts.about_p1}</p>
          {secondParagraphs.map((paragraph, index) => (
            <p key={index} className="text-[15px] leading-[1.75] text-muted-foreground">
              {paragraph}
            </p>
          ))}
        </div>
      </Section>

      <Section id="record" label={texts.achievements_heading || "Record"}>
        <Highlights placards={placards} awards={awards} />
      </Section>

      <Section id="work" label={texts.projects_heading || "Work"}>
        <WorkIndex />
      </Section>

      <Section id="capabilities" label={texts.skills_heading || "Capabilities"}>
        <Capabilities list={texts.skills_list} />
      </Section>

      <Section id="reading" label="Reading">
        <ReadingStrip />
      </Section>

      <Section id="contact" label="Contact">
        <ContactBlock texts={texts} />
      </Section>
    </main>
  );
}