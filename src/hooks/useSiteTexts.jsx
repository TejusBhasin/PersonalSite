import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

// Site copy is read once per visit and kept in memory + localStorage, so every page paints
// with the real text immediately and repeat visits never wait on the database at all.
const CACHE_KEY = "site_texts_v2";

export const TEXT_DEFAULTS = {
  brand_name: "Tejus Bhasin",
  brand_status: "Horace Mann School · Class of 2032",
  hero_title: "Tejus Bhasin",
  hero_subtitle: "Student at Horace Mann, Class of 2032",
  about_heading: "About Me",
  about_p1: "",
  about_p2: "",
  achievements_heading: "Highlights & Achievements",
  projects_heading: "Large Projects",
  skills_heading: "Skills & Interests",
  skills_list: "",
  contact_label_call: "Call/Text Me",
  contact_label_linkedin: "LinkedIn",
  contact_label_school_email: "School Email",
  contact_label_personal_email: "Personal Email",
  contact_label_save: "Save My Contact",
};

let cached = null;
let pending = null;

function readCache() {
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (raw) cached = JSON.parse(raw);
  } catch {
    // storage blocked: the first fetch fills it
  }
  return cached;
}

function load() {
  if (pending) return pending;
  pending = base44.entities.SiteText.list()
    .then((rows) => {
      const map = { ...TEXT_DEFAULTS };
      rows.forEach((r) => {
        map[r.key] = r.value;
      });
      cached = map;
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(map));
      } catch {
        // storage blocked: the in-memory copy still covers this visit
      }
      return map;
    })
    .catch(() => cached || TEXT_DEFAULTS)
    .finally(() => {
      pending = null;
    });
  return pending;
}

export default function useSiteTexts() {
  const [texts, set] = useState(() => readCache() || TEXT_DEFAULTS);

  useEffect(() => {
    let alive = true;
    load().then((map) => {
      if (alive) set(map);
    });
    return () => {
      alive = false;
    };
  }, []);

  return texts;
}