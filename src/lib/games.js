import { C6X_SLUGS, c6xUrl } from "@/lib/classroom6x";

export const GAME_SLUGS = [
  "2048", "adarkroom", "asciispace", "asteroids", "astray", "backcountry",
  "blackholesquare", "bounceback", "breaklock", "breakout", "captaincallisto",
  "chess", "chromaincident", "chromedino", "connect3", "cookieclicker",
  "duckhunt", "edgenotfound", "evilglitch", "factoryballsforever", "flappybird",
  "floppybird", "geometrydash", "hexgl", "hextris", "konnekt", "minecraft",
  "ninjavsevilcorp", "orbitdash", "packabunchas", "pacman", "particleclicker",
  "pushback", "q1k3", "racer", "radiusraid", "retrohaunt", "roadblocks", "run3",
  "shuttledeck", "skipro360", "skifree", "sleepingbeauty", "snake", "snakes",
  "spacecompany", "spacegarden", "spacehuggers", "tetris",
  "themazeofspacegoblins", "towermaster", "trimps", "underrun", "xx142-b2exe"
];

const NAME_OVERRIDES = {
  "adarkroom": "A Dark Room",
  "chromedino": "Chrome Dino",
  "duckhunt": "Duck Hunt",
  "flappybird": "Flappy Bird",
  "floppybird": "Floppy Bird",
  "geometrydash": "Geometry Dash",
  "cookieclicker": "Cookie Clicker",
  "hexgl": "HexGL",
  "pacman": "Pac-Man",
  "run3": "Run 3",
  "skifree": "SkiFree",
  "snakes": "Snakes",
  "themazeofspacegoblins": "The Maze of Space Goblins",
  "xx142-b2exe": "XX142-B2EXE",
  "captaincallisto": "Captain Callisto",
  "ninjavsevilcorp": "Ninja vs Evil Corp",
  "factoryballsforever": "Factory Balls Forever",
  "skipro360": "SKIPRO360",
  "orbitdash": "Orbit Dash",
  "chromaincident": "Chroma Incident",
  // Catalogue titles whose slug reads badly on its own.
  "1v1-lol": "1v1.LOL",
  "2048-multitask": "2048 Multitask",
  "8-ball-pool": "8 Ball Pool",
  "ovo": "OvO",
  "n-gon": "N-Gon",
  "g-switch-3": "G-Switch 3",
  "g-switch-4": "G-Switch 4",
  "gswitch-2": "G-Switch 2",
  "gswitch": "G-Switch",
  "fnf-b-sides": "FNF: B-Sides",
  "fnf-hatsune-miku": "FNF: Hatsune Miku",
  "fnf-shaggy-matt": "FNF: Shaggy & Matt",
  "fnf-week-7": "FNF: Week 7",
  "fnf-xe": "FNF: XE",
};

// Tokens that are not words, so capitalising them would read wrong.
const WORD_FIX = {
  "3d": "3D", "2d": "2D", "io": ".io", "vr": "VR", "frvr": "FRVR", "xs": "XS",
  "rpg": "RPG", "html5": "HTML5", "fnf": "FNF", "x3m": "X3M", "ko": "KO",
  "mx": "MX", "gt": "GT", "ufo": "UFO", "8bit": "8bit", "4x4": "4x4",
};

export const prettify = (slug) =>
  NAME_OVERRIDES[slug] ||
  slug.split("-").map((w) => WORD_FIX[w] || w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

const playable = GAME_SLUGS.map((slug) => ({ slug, name: prettify(slug) }));

// Catalogue titles play on classroom6x's own site, so they carry their own url.
const catalogue = C6X_SLUGS.map((slug) => ({
  slug,
  name: prettify(slug),
  external: true,
  url: c6xUrl(slug),
}));

export const GAMES = [...playable, ...catalogue];

// Served through the app's own backend function so the game renders playable on the site.
export const gameEmbedUrl = (slug) => `/functions/serveGame?slug=${slug}`;

// Built-in games ship with the site itself and run as React components,
// so they work on networks that block external game hosts.
const BUILTIN_GAMES = ["skipro360", "orbitdash", "chromedino"];
export const isBuiltinGame = (slug) => BUILTIN_GAMES.includes(slug);