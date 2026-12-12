// settings.toml is the only file a user has to edit by hand, so the kit treats its keys as
// form fields: read them out, write them back, and remember what was typed for the next build.

const STORAGE_KEY = "picoit.settings";
const LINE = /^(\w+)\s*=\s*"(.*)"\s*$/;

export const SETTING_FIELDS = [
  {
    key: "CIRCUITPY_WIFI_SSID",
    label: "WiFi name",
    placeholder: "MyHomeNetwork",
    hint: "A 2.4 GHz network the board can see.",
  },
  {
    key: "CIRCUITPY_WIFI_PASSWORD",
    label: "WiFi password",
    placeholder: "network password",
    hint: "Blank only for an open network.",
  },
  {
    key: "PICOIT_PAYLOAD_URL",
    label: "Payload URL",
    placeholder: "https://example.com/api/next",
    hint: "Any https:// address that answers with JSON like {\"text\": \"hello\", \"enter\": true}. Replace the CAPITALS with your own.",
    note: "No server yet? Make a public GitHub repo with a command.json in it and pick GitHub file.",
    suggestions: [
      { label: "GitHub file", value: "https://raw.githubusercontent.com/USER/REPO/main/command.json" },
      { label: "JSONBin", value: "https://api.jsonbin.io/v3/b/BIN_ID/latest" },
      { label: "My server", value: "https://my-server.example/api/next" },
    ],
  },
  {
    key: "PICOIT_AUTH_TOKEN",
    label: "Auth token",
    placeholder: "optional",
    hint: "Sent as a bearer token. Optional: leave blank for a public URL.",
    optional: true,
  },
  {
    key: "PICOIT_POLL_SECONDS",
    label: "Poll every (seconds)",
    placeholder: "10",
    hint: "How often the board asks for work.",
    optional: true,
    suggestions: [
      { label: "5s", value: "5" },
      { label: "10s", value: "10" },
      { label: "30s", value: "30" },
    ],
  },
];

export function readSettings(content) {
  const values = {};
  String(content || "")
    .split("\n")
    .forEach((line) => {
      const match = line.match(LINE);
      if (match) values[match[1]] = match[2];
    });
  return values;
}

export function writeSetting(content, key, value) {
  const safe = String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const line = `${key} = "${safe}"`;
  const lines = String(content || "").split("\n");
  const index = lines.findIndex((entry) => entry.match(LINE)?.[1] === key);
  if (index === -1) return [...lines, line].join("\n");
  lines[index] = line;
  return lines.join("\n");
}

// Only keys this build actually wrote are offered, and only the required ones count as empty.
export function presentFields(content) {
  const values = readSettings(content);
  return SETTING_FIELDS.filter((field) => field.key in values);
}

export function missingFields(content) {
  const values = readSettings(content);
  return presentFields(content).filter((field) => !field.optional && !(values[field.key] || "").trim());
}

export function loadSavedSettings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveSettings(values) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  } catch {
    /* private browsing: the kit still carries what was typed */
  }
}

export function withSavedSettings(content) {
  const saved = loadSavedSettings();
  return presentFields(content).reduce((next, field) => {
    if ((readSettings(next)[field.key] || "").trim()) return next;
    const remembered = (saved[field.key] || "").trim();
    return remembered ? writeSetting(next, field.key, remembered) : next;
  }, content);
}