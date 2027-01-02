import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown, ArrowUpRight, Award, BookOpen, Camera, Trophy, Users, Medal, Star, Plane,
  Vote, Megaphone, Code, Globe, Landmark, Mic, Brain, GraduationCap, Lightbulb, Music,
  Palette, Rocket, FlaskConical, Atom, Microscope, Mail, Phone, Linkedin, Github, Download, Lock,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import LargeProjectsSection from "@/components/projects/LargeProjectsSection";
import DebateAwardsCard from "@/components/awards/DebateAwardsCard";
import ScrollProgress from "@/components/home/ScrollProgress";
import Marquee from "@/components/home/Marquee";
import FeedStrip from "@/components/home/FeedStrip";
import AboutPanel from "@/components/home/AboutPanel";
import useSiteTexts from "@/hooks/useSiteTexts";
import { neonAt } from "@/lib/neon";
import { useAuth } from "@/lib/AuthContext";
import { logContactAccess } from "@/lib/logContactAccess";

const INTERESTS = ["AI research", "Debate", "Civic policy", "Hardware", "OpenSCAD", "Film", "Music"];

// The record is two tabs: everything below the hero that is worth its own page.
const TABS = [
  { id: "achievements", label: "Achievements" },
  { id: "projects", label: "Large Projects" },
];
const STACK = ["React", "Python", "OpenSCAD", "Fusion 360", "Git", "Lattice", "Swift"];

const ICON_MAP = {
  atom: Atom, award: Award, book: BookOpen, brain: Brain, camera: Camera, code: Code,
  flask: FlaskConical, globe: Globe, landmark: Landmark, lightbulb: Lightbulb, medal: Medal,
  megaphone: Megaphone, mic: Mic, microscope: Microscope, music: Music, palette: Palette,
  plane: Plane, rocket: Rocket, school: GraduationCap, star: Star, trophy: Trophy, users: Users,
  vote: Vote,
};

const isExternal = (url) => /^https?:\/\//i.test(String(url || ""));

// Reveal-on-scroll, done with a CSS transition and one observer instead of an animation library:
// the page paints immediately and costs nothing to scroll.
function Reveal({ children, className = "", delay = 0 }) {
  const [node, setNode] = useState(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!node) return undefined;
    if (node.getBoundingClientRect().top < window.innerHeight) {
      setShown(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px 120px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return (
    <div
      ref={setNode}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
      className={`transition-all duration-700 ease-out ${shown ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"} ${className}`}
    >
      {children}
    </div>
  );
}

function SectionHead({ title, action }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4 sm:mb-14">
      <h2 className="display text-3xl text-foreground sm:text-5xl">{title}</h2>
      <div className="flex items-center gap-4 pb-2">
        {action}
        <span className="text-sm text-muted-foreground" aria-hidden="true">
          ✦
        </span>
      </div>
    </div>
  );
}

function SkipToProjects({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
    >
      Skip to projects
      <ArrowDown className="h-3 w-3" />
    </button>
  );
}

function HeroSection({ texts, tab, onTab }) {
  const photo = useRef(null);
  const name = useRef(null);
  const tilt = useRef(null);

  // The portrait leans toward the pointer. Written to the node, so moving the mouse never
  // re-renders the page.
  const onTilt = (event) => {
    const frame = tilt.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const dx = (event.clientX - rect.left - rect.width / 2) / rect.width;
    const dy = (event.clientY - rect.top - rect.height / 2) / rect.height;
    frame.style.transform = `perspective(800px) rotateY(${dx * 9}deg) rotateX(${-dy * 9}deg)`;
  };

  const resetTilt = () => {
    if (tilt.current) tilt.current.style.transform = "";
  };

  const pills = [
    { href: "https://www.linkedin.com/in/tejusbhasin/", label: "LinkedIn", icon: Linkedin, external: true },
    { href: "https://github.com/TejusBhasin", label: "GitHub", icon: Github, external: true },
    { href: "mailto:tejusbhasin17@gmail.com", label: "Email", icon: Mail },
  ];

  // Two layers drifting at different speeds: the name rises a little faster than the page, the
  // portrait lags behind it. Written straight to the nodes so scrolling never re-renders.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.min(window.scrollY, 900);
      if (photo.current) photo.current.style.transform = `translate3d(0, ${y * 0.07}px, 0)`;
      if (name.current) name.current.style.transform = `translate3d(0, ${y * -0.045}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="bp-grid relative overflow-hidden border-b border-border">
      <div className="mx-auto grid max-w-7xl items-end gap-10 px-5 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[1.45fr_0.85fr] lg:gap-16">
        <div ref={name} className="will-change-transform">
          <p className="eyebrow">{texts.brand_status}</p>
          <h1 className="display mt-6 text-[clamp(3rem,12vw,8.5rem)] text-foreground">
            {String(texts.hero_title || "")
              .split(/\s+/)
              .filter(Boolean)
              .map((word) => (
                <span key={word} className="block">
                  {word}
                </span>
              ))}
          </h1>
          <p className="mt-7 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-lg">
            {texts.hero_subtitle}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            {pills.map((pill, index) => (
              <a
                key={pill.label}
                href={pill.href}
                target={pill.external ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={`pill neon ${neonAt(index)}`}
              >
                <pill.icon className="h-3.5 w-3.5" />
                {pill.label}
              </a>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-border/60 pt-5">
            <span className="eyebrow">Jump to</span>
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onTab(item.id)}
                className={`border-b pb-1 text-[11.5px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                  tab === item.id
                    ? "border-primary text-foreground"
                    : "border-foreground/25 text-muted-foreground hover:border-primary hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full max-w-[330px] lg:justify-self-end">
          <div ref={photo} className="will-change-transform">
            <div
              ref={tilt}
              onPointerMove={onTilt}
              onPointerLeave={resetTilt}
              className="neon neon-3 neon-hover overflow-hidden transition-transform duration-200 ease-out"
            >
              <img
                src="/portrait.jpg"
                alt="Tejus Bhasin"
                width="640"
                height="800"
                fetchPriority="high"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AboutSection({ texts }) {
  const paragraphs = String(texts.about_p2 || "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-24">
      <SectionHead title={texts.about_heading} />
      <div className="grid gap-8 lg:grid-cols-[0.6fr_1fr] lg:gap-16">
        <AboutPanel status={texts.brand_status} interests={INTERESTS} />
        <div className="space-y-5 text-[15px] leading-[1.85] text-foreground/85 sm:text-base">
          <p>{texts.about_p1}</p>
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection({ texts }) {
  const { user } = useAuth();
  const signedIn = Boolean(user?.email);

  const contacts = [
    { icon: Phone, label: texts.contact_label_call, href: "tel:9142676083" },
    { icon: Linkedin, label: texts.contact_label_linkedin, href: "https://www.linkedin.com/in/tejusbhasin/" },
    { icon: Github, label: "GitHub", href: "https://github.com/TejusBhasin" },
    { icon: Mail, label: texts.contact_label_school_email, href: "mailto:tejus_bhasin@horacemann.org" },
    { icon: Mail, label: texts.contact_label_personal_email, href: "mailto:tejusbhasin17@gmail.com" },
  ];

  // Recorded once per session, so the log stays a list of people rather than of page views.
  useEffect(() => {
    if (signedIn) logContactAccess(user, contacts.map((item) => item.label));
  }, [signedIn, user?.email]);

  const login = () => base44.auth.redirectToLogin(window.location.href);

  if (!signedIn) {
    return (
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-6 sm:pb-24">
        <div className="relative overflow-hidden border border-border/70">
          <div
            className="pointer-events-none grid select-none grid-cols-1 gap-3 p-3 blur-[6px] sm:grid-cols-2 lg:grid-cols-5"
            aria-hidden="true"
          >
            {contacts.map((item, index) => (
              <span key={index} className={`pill neon ${neonAt(index)} w-full !px-4 !py-3.5`}>
                <item.icon className="h-4 w-4" />
                <span className="truncate">{item.label}</span>
              </span>
            ))}
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/60 px-4 text-center">
            <Lock className="h-5 w-5 text-primary" />
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-foreground">
              Log in for contact info
            </p>
            <p className="max-w-sm text-[12.5px] text-muted-foreground">
              Sign in with Google or email to see how to reach me.
            </p>
            <button type="button" onClick={login} className="pill !px-5 !py-2.5">
              Log in
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-6 sm:pb-24">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {contacts.map((item, index) => (
          <Reveal key={index} delay={index * 60}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`pill neon ${neonAt(index)} w-full !px-4 !py-3.5`}
            >
              <item.icon className="h-4 w-4" />
              <span className="truncate">{item.label}</span>
            </a>
          </Reveal>
        ))}
      </div>

      <Reveal delay={320}>
        <a
          href="https://www.dropbox.com/scl/fi/vb09njziv6wd1blatztcc/Tejus-Bhasin.vcf?rlkey=syd87jms8g7hmpb8ii29a0q0u&st=a7qhdg09&dl=1"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-foreground bg-foreground px-6 py-3.5 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-background transition-opacity hover:opacity-85"
        >
          <Download className="h-4 w-4" />
          {texts.contact_label_save}
        </a>
      </Reveal>
    </section>
  );
}

const hasExpired = (placard) => Boolean(placard.expires_at) && new Date(placard.expires_at).getTime() <= Date.now();

function AchievementsSection({ texts, placards, awards, onSkip }) {
  // A banner can carry an expiry. Once it passes, the same record drops into the grid as a card
  // with its description and link, so the news stays on the page after the banner is gone.
  const large = placards.filter((p) => p.size === "large" && !hasExpired(p));
  const small = [
    ...placards.filter((p) => p.size === "large" && hasExpired(p)),
    ...placards.filter((p) => p.size !== "large"),
  ];

  return (
    <section className="bp-grid border-t border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-24">
        <SectionHead title={texts.achievements_heading} action={<SkipToProjects onClick={onSkip} />} />

        {large.map((placard, index) => {
          const Icon = ICON_MAP[placard.icon] || Trophy;
          const external = isExternal(placard.link_url);
          const Tag = placard.link_url ? (external ? "a" : Link) : "div";
          return (
            <Reveal key={placard.id} delay={index * 80} className="mb-3">
              <Tag
                {...(placard.link_url
                  ? external
                    ? { href: placard.link_url, target: "_blank", rel: "noopener noreferrer" }
                    : { to: placard.link_url }
                  : {})}
                className={`neon neon-hover ${neonAt(index)} group flex items-center gap-5 rounded-sm bg-foreground px-6 py-6 text-background`}
              >
                <Icon className="h-7 w-7 shrink-0" />
                <div>
                  <p className="display text-xl sm:text-2xl">{placard.title}</p>
                  {placard.subtitle && <p className="eyebrow mt-2 text-background/60">{placard.subtitle}</p>}
                </div>
                {placard.link_url && (
                  <ArrowUpRight className="ml-auto h-5 w-5 shrink-0 text-background/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                )}
              </Tag>
            </Reveal>
          );
        })}

        <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 ${large.length ? "mt-3" : ""}`}>
          {small.map((placard, index) => {
            const Icon = ICON_MAP[placard.icon] || Trophy;
            const linked = Boolean(placard.link_url);
            const external = isExternal(placard.link_url);
            const Tag = linked ? (external ? "a" : Link) : "div";
            return (
              <Reveal key={placard.id} delay={index * 60}>
                <Tag
                  {...(linked
                    ? external
                      ? { href: placard.link_url, target: "_blank", rel: "noopener noreferrer" }
                      : { to: placard.link_url }
                    : {})}
                  className={`neon neon-hover ${neonAt(index + large.length)} group flex h-full flex-col rounded-sm bg-card p-6`}
                >
                  <Icon className="mb-5 h-6 w-6 text-muted-foreground transition-colors group-hover:text-foreground" />
                  <h3 className="text-[15px] font-semibold tracking-tight text-foreground">{placard.title}</h3>
                  <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-muted-foreground">{placard.description}</p>
                  {linked && (
                    <span className="eyebrow mt-5 inline-flex items-center gap-1.5">
                      See more
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  )}
                </Tag>
              </Reveal>
            );
          })}

          <Reveal key="debate-awards" delay={small.length * 60}>
            <DebateAwardsCard awards={awards} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function SkillsSection({ texts }) {
  const skills = (texts.skills_list || "").split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <section className="border-t border-border">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-24">
        <SectionHead title={texts.skills_heading} />
        <div className="flex flex-wrap gap-3">
          {skills.map((skill, index) => (
            <Reveal key={skill} delay={index * 40} className="inline-block">
              <span className={`pill neon ${neonAt(index)} cursor-default`}>{skill}</span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const texts = useSiteTexts();
  const [tab, setTab] = useState("achievements");
  const [placards, setPlacards] = useState([]);
  const [awards, setAwards] = useState([]);

  useEffect(() => {
    base44.entities.Placard.list("sort_order", 200).then(setPlacards).catch(() => setPlacards([]));
    base44.entities.Award.list("sort_order", 100).then(setAwards).catch(() => setAwards([]));
  }, []);

  // The hero links pick a tab and bring it into view; the row under them switches in place.
  const openTab = (next) => {
    setTab(next);
    document.getElementById("work")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-background text-foreground">
      <ScrollProgress />
      <HeroSection texts={texts} tab={tab} onTab={openTab} />
      <Marquee items={INTERESTS} />
      <AboutSection texts={texts} />
      <ContactSection texts={texts} />

      <div id="work" className="scroll-mt-16">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-5 pt-12 sm:px-6">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-pressed={tab === item.id}
              className={`inline-flex items-center border px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                tab === item.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-primary hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "achievements" ? (
          <AchievementsSection
            texts={texts}
            placards={placards}
            awards={awards}
            onSkip={() => setTab("projects")}
          />
        ) : (
          <LargeProjectsSection heading={texts.projects_heading} />
        )}
      </div>

      <SkillsSection texts={texts} />
      <Marquee items={STACK} reverse duration={54} />
      <FeedStrip />
    </main>
  );
}