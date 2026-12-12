// Builds the offline code.py straight from the form values, so the file always matches
// exactly what was asked for: no model in the middle, no field quietly dropped.

const KEY_ALIASES = {
  CTRL: "CONTROL",
  WIN: "WINDOWS",
  CMD: "COMMAND",
  ESC: "ESCAPE",
  RETURN: "ENTER",
  OPTION: "ALT",
};

const num = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
};

const keycode = (token) => {
  const name = String(token || "").trim().toUpperCase();
  if (!name) return null;
  if (name.length === 1) return `Keycode.${name}`;
  return `Keycode.${KEY_ALIASES[name] || name}`;
};

export function parseHotkey(value) {
  return String(value || "")
    .split(/[+, ]+/)
    .map(keycode)
    .filter(Boolean);
}

export function buildOfflinePayload(fields, board) {
  const message = String(fields.message || "").replace(/\r\n/g, "\n");
  const pressEnter = Boolean(fields.pressEnter);
  const startDelay = num(fields.startDelay, 1.5);
  const typeDelay = num(fields.typeDelay, 0.02);
  const keyGap = num(fields.keyGap, 0.02);
  const repeatDelay = num(fields.repeatDelay, 10);
  const repeatCount = Math.floor(num(fields.repeatCount, 0));
  const hotkey = parseHotkey(fields.hotkey);

  const code = `# PicoIt - authorized testing on hardware you own.
import time
import usb_hid
from adafruit_hid.keyboard import Keyboard
from adafruit_hid.keyboard_layout_us import KeyboardLayoutUS
from adafruit_hid.keycode import Keycode

kbd = Keyboard(usb_hid.devices)
layout = KeyboardLayoutUS(kbd)

# ---- EDIT THESE ----
MESSAGE = ${JSON.stringify(message)}
PRESS_ENTER = ${pressEnter ? "True" : "False"}
START_DELAY = ${startDelay}      # seconds after boot before typing; 0 = instant
TYPE_DELAY = ${typeDelay}       # seconds each key is held down
KEY_GAP = ${keyGap}          # seconds between keystrokes
REPEAT_DELAY = ${repeatDelay}     # seconds to wait before typing again
REPEAT_COUNT = ${repeatCount}         # 0 = repeat forever
HOTKEY = [${hotkey.join(", ")}]   # pressed before the message, e.g. [Keycode.WINDOWS, Keycode.R]

count = 0
time.sleep(START_DELAY)
while REPEAT_COUNT == 0 or count < REPEAT_COUNT:
    if HOTKEY:
        kbd.press(*HOTKEY)
        time.sleep(TYPE_DELAY)
        kbd.release_all()
        time.sleep(KEY_GAP)
    for char in MESSAGE:
        for code in layout.keycodes(char):
            kbd.press(code)
        time.sleep(TYPE_DELAY)
        kbd.release_all()
        time.sleep(KEY_GAP)
    if PRESS_ENTER:
        kbd.press(Keycode.ENTER)
        time.sleep(0.05)
        kbd.release_all()
    time.sleep(REPEAT_DELAY)
    count += 1
`;

  const passes = repeatCount === 0 ? "forever" : `${repeatCount} time${repeatCount === 1 ? "" : "s"}`;
  const summary = `Types ${message.length} characters${pressEnter ? " then presses Enter" : ""}, repeats ${passes} with ${repeatDelay}s between passes, and starts ${
    startDelay === 0 ? "instantly" : `${startDelay}s after boot`
  }. Everything is in code.py: no WiFi, no server, no URL.`;

  return {
    title: `Offline payload for ${board?.name ?? "the Pico"}`,
    summary,
    payload_type: hotkey.length ? "composite" : "keystroke",
    mode: "offline",
    files: [{ path: "code.py", language: "python", content: code }],
    libraries: ["adafruit_hid"],
    notes: [
      "Copy adafruit_hid into CIRCUITPY/lib, otherwise the import fails on boot.",
      "The keyboard layout is US: characters outside it will come out wrong.",
      "Focus the window you want it to type into before plugging the board in.",
    ],
  };
}