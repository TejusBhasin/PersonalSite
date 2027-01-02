// Real OpenSCAD compiler in the browser — the official openscad-playground build
// (OpenSCAD 2025.03.25, manifold backend, https://files.openscad.org/playground/, GPL-2.0+),
// served from /scad so it needs no third-party CDN and works offline once cached.
//
// Two things that build adds over a plain STL kernel, and what we do with them here:
//   * it can export OFF, which carries the per-face colours color() assigned, so the preview
//     can draw the model in the colours it was written in;
//   * it runs a real fontconfig, so the TTFs in /scad/fonts are installed into the compiler's
//     filesystem and text() builds actual glyph geometry.
//
// The compiler runs in a worker, one fresh engine instance per compile (an Emscripten module
// is not meant to run twice), and a run that stops without geometry is retried.

import { geometries } from "@jscad/modeling";

export const ENGINE_ID = "openscad-wasm";
export const ENGINE_LABEL = "OpenSCAD 2025.03 (WASM)";

// Resolved against the page's own base, not the domain root: the editor preview serves the app
// from a sub-path, and a hard "/scad/..." there is a 404, which left the preview with no model.
const ASSET_BASE =
  typeof document !== "undefined" ? new URL("./scad/", document.baseURI).href : "/scad/";
const MODULE_URL = ASSET_BASE + "openscad.js";
const FONT_DIR = ASSET_BASE + "fonts/";
const FONTS = [
  "LiberationSans-Regular.ttf",
  "LiberationSans-Bold.ttf",
  "LiberationSans-Italic.ttf",
  "NotoSans-Regular.ttf",
];

// Above this triangle count the jscad solids are skipped: they double the memory for nothing,
// since STL exports are written straight from the mesh.
const GEOM_LIMIT = 200000;

// Face colour for everything color() did not paint: the same light grey the viewport uses.
const DEFAULT_FACE = [0.839, 0.871, 0.914];

const WORKER_SOURCE = `
const ASSET_BASE = ${JSON.stringify(ASSET_BASE)};
const MODULE_URL = ${JSON.stringify(MODULE_URL)};
const FONT_DIR = ${JSON.stringify(FONT_DIR)};
const FONTS = ${JSON.stringify(FONTS)};

const FONTCONFIG = '<?xml version="1.0"?>\\n' +
  '<!DOCTYPE fontconfig SYSTEM "fonts.dtd">\\n' +
  '<fontconfig>\\n  <dir>/fonts</dir>\\n  <cachedir>/cache</cachedir>\\n</fontconfig>\\n';

let logSink = [];
let fontCache = null;

function mkdirp(FS, path) {
  let dir = "";
  for (const part of path.split("/").filter(Boolean)) {
    dir += "/" + part;
    try { FS.mkdir(dir); } catch (e) { /* already there */ }
  }
}

async function loadFonts() {
  if (!fontCache) {
    const loaded = await Promise.all(FONTS.map(async (name) => {
      try {
        const response = await fetch(FONT_DIR + name);
        if (!response.ok) return null;
        return new Uint8Array(await response.arrayBuffer());
      } catch (e) {
        return null;
      }
    }));
    fontCache = loaded;
  }
  return fontCache;
}

// A fresh engine per compile: the module keeps state and must not be run twice.
async function createEngine() {
  const mod = await import(MODULE_URL);
  const createOpenSCAD = mod.default || mod.createOpenSCAD;
  const api = await createOpenSCAD({
    noInitialRun: true,
    locateFile: (path) => ASSET_BASE + path,
    print: (line) => logSink.push(String(line)),
    printErr: (line) => logSink.push(String(line)),
  });

  const FS = api.FS;
  FS.chdir("/");
  mkdirp(FS, "/fonts");
  mkdirp(FS, "/etc/fonts");
  mkdirp(FS, "/cache");
  mkdirp(FS, "/locale");

  const fonts = await loadFonts();
  FONTS.forEach((name, index) => {
    const bytes = fonts[index];
    if (bytes) FS.writeFile("/fonts/" + name, bytes);
  });
  // fontconfig ships without a default config in this build: point it at the bundled fonts.
  FS.writeFile("/etc/fonts/fonts.conf", FONTCONFIG);
  FS.writeFile("/fonts/fonts.conf", FONTCONFIG);
  return api;
}

async function compile(source, args) {
  logSink = [];
  const api = await createEngine();
  api.FS.writeFile("model.scad", source);
  // The source and the output path are always the first arguments: without them the compiler
  // falls back to its GUI mode, which cannot open a display and exits without geometry.
  // A throw here (abort / out of memory) is rethrown so the host retries on a fresh engine.
  const exitCode = api.callMain(["model.scad", "-o", "out.off", ...args]);
  let text = null;
  try {
    text = new TextDecoder().decode(api.FS.readFile("out.off"));
  } catch (e) {
    text = null;
  }
  return { exitCode, logs: logSink.slice(), text };
}

self.onmessage = async (event) => {
  const { id, source, args } = event.data || {};
  try {
    const result = await compile(String(source || ""), Array.isArray(args) ? args : []);
    self.postMessage({ id, exitCode: result.exitCode, logs: result.logs, text: result.text });
  } catch (error) {
    self.postMessage({ id, fatal: String((error && error.message) || error) });
  }
};
`;

let worker = null;
let sequence = 0;
const waiting = new Map();

function startWorker() {
  const blob = new Blob([WORKER_SOURCE], { type: "text/javascript" });
  const instance = new Worker(URL.createObjectURL(blob), { type: "module" });
  instance.onmessage = (event) => {
    const data = event.data || {};
    const entry = waiting.get(data.id);
    if (!entry) return;
    waiting.delete(data.id);
    entry.resolve(data);
  };
  instance.onerror = (event) => {
    const error = new Error(event?.message || "The OpenSCAD compiler could not start.");
    waiting.forEach((entry) => entry.reject(error));
    waiting.clear();
    resetWorker();
  };
  return instance;
}

function resetWorker() {
  if (worker) worker.terminate();
  worker = null;
  waiting.forEach((entry) => entry.reject(new Error("The compiler restarted.")));
  waiting.clear();
}

// A heavy model can wedge the kernel. A run that never answers is cut off and restarted, so
// the editor is never left compiling forever behind a hung engine.
const ATTEMPT_TIMEOUT_MS = 180000;

function compileInWorker(source, args) {
  return new Promise((resolve, reject) => {
    if (!worker) {
      try {
        worker = startWorker();
      } catch (error) {
        reject(new Error("This browser blocked the model compiler."));
        return;
      }
    }
    const id = ++sequence;
    const timer = setTimeout(() => {
      waiting.delete(id);
      resetWorker();
      reject(new Error("The compiler took too long and was restarted."));
    }, ATTEMPT_TIMEOUT_MS);
    waiting.set(id, {
      resolve: (data) => {
        clearTimeout(timer);
        resolve(data);
      },
      reject: (error) => {
        clearTimeout(timer);
        reject(error);
      },
    });
    worker.postMessage({ id, source, args });
  });
}

// Manifold handles intricate CSG far beyond CGAL's reach. A build that predates the flag
// rejects it, so it is dropped the first time the compiler says it does not know it.
let manifoldEnabled = true;

function compilerArgs() {
  const args = ["--export-format", "off"];
  if (manifoldEnabled) args.push("--backend=manifold");
  return args;
}

function backendRejected(logs) {
  return /unknown backend|invalid backend|backend.*(not|un)supported|unrecognized (option|argument)/i.test(
    (logs || []).join("\n")
  );
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function now() {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function parseLogs(logs, exitCode) {
  const out = [];
  const seen = new Set();
  for (const entry of logs || []) {
    const text = String(entry).trim();
    const severity = /^ERROR/i.test(text) ? "error" : /^WARNING/i.test(text) ? "warning" : null;
    if (!severity) continue;
    const message = text
      .replace(/^(ERROR|WARNING):\s*/i, "")
      .replace(/\s*in file \/[^,]*,\s*/i, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!message || seen.has(message)) continue;
    seen.add(message);
    const line = text.match(/line (\d+)/i);
    out.push({ severity, line: line ? Number(line[1]) : null, message });
  }
  if (exitCode !== 0 && !out.some((d) => d.severity === "error")) {
    const tail = (logs || [])
      .map((entry) => String(entry).trim())
      .filter(Boolean)
      .pop();
    out.unshift({
      severity: "error",
      line: null,
      message: tail || "OpenSCAD could not render this source.",
    });
  }
  return out;
}

function looksOutOfMemory(logs) {
  return /out of memory|OOM|Aborted\(|memory access out of bounds|Cannot enlarge memory|allocation failed/i.test(
    (logs || []).join("\n")
  );
}

function firstError(logs) {
  const line = (logs || []).find((entry) => /^ERROR/i.test(String(entry).trim()));
  return line ? String(line).trim() : "";
}

// Pulls the numbers out of one line without the cost of split() on every face of a big model.
function scanNumbers(line) {
  const out = [];
  const length = line.length;
  let i = 0;
  while (i < length) {
    let code = line.charCodeAt(i);
    while (i < length && (code === 32 || code === 9 || code === 13)) {
      i += 1;
      code = line.charCodeAt(i);
    }
    if (i >= length) break;
    const start = i;
    while (i < length) {
      const c = line.charCodeAt(i);
      const digit = c >= 48 && c <= 57;
      const part = c === 46 || c === 45 || c === 43 || c === 101 || c === 69;
      if (!digit && !part) break;
      i += 1;
    }
    if (i === start) {
      i += 1;
      continue;
    }
    out.push(Number(line.slice(start, i)));
  }
  return out;
}

function pushTriangle(vertices, a, b, c, color, positions, normals, colors) {
  const ax = vertices[a * 3], ay = vertices[a * 3 + 1], az = vertices[a * 3 + 2];
  const bx = vertices[b * 3], by = vertices[b * 3 + 1], bz = vertices[b * 3 + 2];
  const cx = vertices[c * 3], cy = vertices[c * 3 + 1], cz = vertices[c * 3 + 2];
  const ux = bx - ax, uy = by - ay, uz = bz - az;
  const vx = cx - ax, vy = cy - ay, vz = cz - az;
  let nx = uy * vz - uz * vy;
  let ny = uz * vx - ux * vz;
  let nz = ux * vy - uy * vx;
  const length = Math.hypot(nx, ny, nz);
  if (length > 0) {
    nx /= length;
    ny /= length;
    nz /= length;
  } else {
    nx = 0;
    ny = 0;
    nz = 1;
  }
  positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  colors.push(color[0], color[1], color[2], color[0], color[1], color[2], color[0], color[1], color[2]);
}

// OFF (and its colour-carrying COFF) is what the compiler exports: vertices, then faces whose
// index list may be followed by the face colour as either 0-1 floats or 0-255 integers.
function meshFromOff(text) {
  if (!text) return null;
  const lines = text.split("\n");
  let cursor = 0;

  const nextLine = () => {
    while (cursor < lines.length && !lines[cursor].trim()) cursor += 1;
    return cursor < lines.length ? lines[cursor++] : "";
  };

  const header = nextLine().trim();
  const headerMatch = header.match(/^C?OFF\s*(.*)$/);
  if (!headerMatch) return null;

  let counts = headerMatch[1].trim();
  if (!counts) counts = nextLine().trim();
  const [vertexCount, faceCount] = counts.split(/\s+/).map(Number);
  if (!Number.isFinite(vertexCount) || !Number.isFinite(faceCount) || vertexCount <= 0) return null;

  const vertices = new Float32Array(vertexCount * 3);
  for (let i = 0; i < vertexCount; i += 1) {
    const numbers = scanNumbers(nextLine());
    if (numbers.length < 3) return null;
    vertices[i * 3] = numbers[0];
    vertices[i * 3 + 1] = numbers[1];
    vertices[i * 3 + 2] = numbers[2];
  }

  const positions = [];
  const normals = [];
  const colors = [];
  let colored = false;

  for (let f = 0; f < faceCount; f += 1) {
    const numbers = scanNumbers(nextLine());
    const count = numbers[0] | 0;
    if (count < 3 || numbers.length < count + 1) continue;

    let color = DEFAULT_FACE;
    const colorAt = count + 1;
    if (numbers.length >= colorAt + 3) {
      const r = numbers[colorAt];
      const g = numbers[colorAt + 1];
      const b = numbers[colorAt + 2];
      if ([r, g, b].every(Number.isFinite)) {
        const scale = Math.max(r, g, b) > 1.0001 ? 1 / 255 : 1;
        color = [r * scale, g * scale, b * scale];
        colored = true;
      }
    }

    for (let j = 1; j < count - 1; j += 1) {
      pushTriangle(vertices, numbers[1], numbers[j + 1], numbers[j + 2], color, positions, normals, colors);
    }
  }

  if (positions.length === 0) return null;
  const mesh = {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    colors: new Float32Array(colors),
    hasNormals: true,
    colored,
    triangles: positions.length / 9,
  };
  return mesh;
}

function solidFromMesh(mesh) {
  const triangles = [];
  const p = mesh.positions;
  for (let i = 0; i < p.length; i += 9) {
    triangles.push(
      geometries.poly3.create([
        [p[i], p[i + 1], p[i + 2]],
        [p[i + 3], p[i + 4], p[i + 5]],
        [p[i + 6], p[i + 7], p[i + 8]],
      ])
    );
  }
  return geometries.geom3.create(triangles);
}

// Sits the part on the build plate: centred on X/Y with its lowest point on Z = 0. The offset is
// written into the mesh, so the preview, the exports and the slicer all agree and no geometry
// ends up under the plane or lost in negative space.
function placeOnPlate(positions) {
  if (!positions || positions.length === 0) return;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i], y = positions[i + 1], z = positions[i + 2];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
  }
  const dx = -((minX + maxX) / 2);
  const dy = -((minY + maxY) / 2);
  const dz = -minZ;
  if (!dx && !dy && !dz) return;
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] += dx;
    positions[i + 1] += dy;
    positions[i + 2] += dz;
  }
}

function boundsOf(positions) {
  if (!positions || positions.length === 0) return null;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i], y = positions[i + 1], z = positions[i + 2];
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  return [maxX - minX, maxY - minY, maxZ - minZ].map((n) => Math.round(n * 100) / 100);
}

// How many times a run that died without geometry is retried before giving up.
const MAX_ATTEMPTS = 4;

/**
 * Compile OpenSCAD source to geometry.
 * Runs that stop without geometry (crash, out of memory, engine hiccup) are retried on a
 * fresh engine up to MAX_ATTEMPTS times, so a heavy model keeps trying instead of failing.
 */
export async function compileOpenScad(source, options = {}) {
  const onStatus = typeof options.onStatus === "function" ? options.onStatus : null;
  const text = String(source || "");
  const started = now();

  let raw = null;
  let lastError = null;
  let attempt = 0;

  while (attempt < MAX_ATTEMPTS) {
    attempt += 1;
    if (onStatus) onStatus({ attempt, maxAttempts: MAX_ATTEMPTS });
    try {
      raw = await compileInWorker(text, compilerArgs());
      // A failure inside the worker (engine could not load, out of memory) carries its own
      // message: surface it instead of leaving the run to look like an empty render.
      if (raw.fatal) throw new Error(raw.fatal);
      if (manifoldEnabled && backendRejected(raw.logs)) {
        manifoldEnabled = false;
        raw = await compileInWorker(text, compilerArgs());
      }
      lastError = null;
      const produced = raw.text && raw.text.length > 0;
      if (raw.exitCode === 0 && produced) break;
      // A syntax or modelling error in the source will not change on a retry.
      if (firstError(raw.logs)) break;
      // It ran to the end and simply had nothing to output (an empty model).
      if (raw.exitCode === 0) break;
      throw new Error("The compiler stopped before producing geometry.");
    } catch (error) {
      lastError = error;
      resetWorker();
      if (attempt < MAX_ATTEMPTS) await delay(350 * attempt);
    }
  }

  if (!raw) throw lastError || new Error("The OpenSCAD compiler could not run.");

  const diagnostics = parseLogs(raw.logs, raw.exitCode);
  const mesh = raw.text ? meshFromOff(raw.text) : null;
  const triangleCount = mesh ? mesh.triangles : 0;
  const durationMs = Math.round(now() - started);

  if (!triangleCount && looksOutOfMemory(raw.logs)) {
    diagnostics.unshift({
      severity: "error",
      line: null,
      message:
        "The model is too heavy for the browser compiler and ran out of memory. Lower $fn or the number of repeated features, then compile again.",
    });
  }

  if (!triangleCount || raw.exitCode !== 0) {
    return {
      engine: ENGINE_ID,
      engineLabel: ENGINE_LABEL,
      ok: false,
      mesh: null,
      geoms: [],
      diagnostics: mesh
        ? diagnostics
        : [
            ...diagnostics,
            {
              severity: "error",
              line: null,
              message:
                "The compiler stopped before the mesh was complete. Compile again, or lower the detail on a very heavy model.",
            },
          ],
      stats: { triangles: 0, solids: 0, sizeMm: null },
      durationMs,
      attempts: attempt,
    };
  }

  placeOnPlate(mesh.positions);
  return {
    engine: ENGINE_ID,
    engineLabel: ENGINE_LABEL,
    ok: true,
    mesh,
    geoms: mesh.triangles <= GEOM_LIMIT ? [solidFromMesh(mesh)] : [],
    diagnostics,
    stats: { triangles: mesh.triangles, solids: 1, sizeMm: boundsOf(mesh.positions) },
    durationMs,
    attempts: attempt,
  };
}