import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { findBoard } from '../../shared/picoBoards.ts';

const OS_LABELS = {
  windows: 'Windows 10 / 11',
  macos: 'macOS',
  linux: 'Linux desktop',
  chromeos: 'ChromeOS',
  any: 'any machine (plain typing only)',
};

const OS_HINTS = {
  windows: 'Keycode.WINDOWS is the GUI key. Win+R opens Run, Win+X the power menu, Win+D the desktop. PowerShell can be launched from Run. The keyboard layout is US.',
  macos: 'Keycode.COMMAND is the GUI key. Cmd+Space opens Spotlight, Cmd+Tab switches apps, Cmd+Q quits. The board identifies as a US keyboard.',
  linux: 'Keycode.CONTROL + Keycode.ALT + Keycode.T opens a terminal on most desktops. Avoid assuming a specific desktop environment.',
  chromeos: 'Ctrl+Alt+T opens the crosh shell on ChromeOS. Keep combinations conservative.',
  any: 'Use only plain typing and the Enter/Tab keys, with no OS-specific shortcut.',
};

const OFFLINE_RULES = `MODE: OFFLINE PAYLOAD
The payload is written into code.py. The board never touches a network.

REQUIRED SHAPE OF THE ANSWER
1. Return exactly one file named code.py. Never return settings.toml, a JSON file, a payload URL or a README.
2. The first line is the comment: # PicoIt - authorized testing on hardware you own.
3. Then the standard HID preamble, in this order (the imports must come before any field that uses Keycode):
   import time
   import usb_hid
   from adafruit_hid.keyboard import Keyboard
   from adafruit_hid.keyboard_layout_us import KeyboardLayoutUS
   from adafruit_hid.keycode import Keycode
   kbd = Keyboard(usb_hid.devices)
   layout = KeyboardLayoutUS(kbd)
4. Directly under it, an "EDIT THESE" block holding every knob, in this order and with these exact names:
     PAYLOAD = "the text to type"   # use \\n inside the string for a new line
     PRESS_ENTER = True             # press Enter after the text
     TYPE_DELAY = 0.02              # seconds each key is held down
     KEY_GAP = 0.02                 # seconds between keystrokes
     REPEAT_DELAY = 10.0            # seconds to wait before typing again
     REPEAT_COUNT = 0               # 0 = repeat forever
   Put the user's actual text in PAYLOAD: never a placeholder. Add HOTKEY = [Keycode.WINDOWS, Keycode.R] above PAYLOAD only when the user asks for a shortcut or to open an app; when they only want text typed into the focused window, leave it out.
5. Then the loop, written exactly in this shape with the fields above in place of the literals:
   count = 0
   time.sleep(1.5)
   while REPEAT_COUNT == 0 or count < REPEAT_COUNT:
       for char in PAYLOAD:
           codes = layout.keycodes(char)
           for code in codes:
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
   When HOTKEY is present, press those codes together before the character loop, hold TYPE_DELAY, release_all() and sleep KEY_GAP. Never call layout.write() for the main payload: the per-character loop is what the user expects.
6. Import only modules that ship with CircuitPython: time, os, json, board, digitalio, usb_hid, storage, supervisor, microcontroller, neopixel, pwmio, busio. The only third-party library is adafruit_hid, and it must be listed in libraries.
7. Offline only: never import wifi, socketpool, ssl, ipaddress or adafruit_requests, and never write a URL, a hostname, a token or any network call.
8. No TODO, no placeholder, no "put your payload here": the file must run exactly as written. Keep it under about 120 lines and comment only what is not obvious.
9. Keylogging: append decoded keystrokes to /keylog.txt on the board's own drive, flush after each entry, and start immediately.
10. Never write anything about hiding the device, defeating security software, or targeting machines that are not the user's.`;

const ONLINE_RULES = `MODE: WIFI REMOTE (the board fetches its payload)
The board joins WiFi and asks a payload URL for JSON commands, so the payload can change without reflashing.

REQUIRED SHAPE OF THE ANSWER
1. Always return a file named code.py - CircuitPython runs it on boot.
2. Standard HID preamble, in this order:
   import time
   import usb_hid
   from adafruit_hid.keyboard import Keyboard
   from adafruit_hid.keyboard_layout_us import KeyboardLayoutUS
   from adafruit_hid.keycode import Keycode
   kbd = Keyboard(usb_hid.devices)
   layout = KeyboardLayoutUS(kbd)
3. Sleep about 1.5 seconds before typing so the host finishes enumerating the keyboard. Hold a key about 20 ms, release it, leave about 20 ms before the next character. Use layout.write() for a long block and the character loop when timing matters.
4. Import only modules that ship with CircuitPython: time, os, json, board, digitalio, usb_hid, storage, supervisor, microcontroller, neopixel, pwmio, busio, and on wireless boards only wifi, socketpool, ssl, ipaddress.
5. Third-party libraries belong in lib/ and must be listed in libraries (for example adafruit_hid). Only adafruit_hid ships in the kit, so nothing else may be imported.
6. No TODO, no placeholder, no "put your payload here". The returned file must run exactly as written.
7. Keep the program under about 120 lines and comment only what is not obvious.
8. WiFi work: follow the WIFI + REMOTE HID block below exactly, including the settings.toml keys and the connect pattern.
9. Keylogging: append the decoded keystrokes to a text file on the board's own drive (/keylog.txt), flush after each entry, and start immediately.
10. Never write anything about hiding the device, defeating security software, or targeting machines that are not the user's. The first line of every code file is the comment: # PicoIt - authorized testing on hardware you own.

WIFI + REMOTE HID
- settings.toml sits next to code.py and holds the values the user fills in. Return it with exactly these keys and empty values (PICOIT_POLL_SECONDS may keep "10"):
    CIRCUITPY_WIFI_SSID = ""
    CIRCUITPY_WIFI_PASSWORD = ""
    PICOIT_PAYLOAD_URL = ""
    PICOIT_AUTH_TOKEN = ""
    PICOIT_POLL_SECONDS = "10"
- Use only modules built into CircuitPython on the network side: os, time, wifi, socketpool, ssl, json. Never import adafruit_requests or adafruit_connection_manager: they are not in the kit, and the helper below needs no extra library.
- Connect and poll with this shape, adapted to the request:
    import os, time, wifi, socketpool, ssl, json
    wifi.radio.connect(os.getenv("CIRCUITPY_WIFI_SSID"), os.getenv("CIRCUITPY_WIFI_PASSWORD"))
    pool = socketpool.SocketPool(wifi.radio)

    def http_get(url, token=""):
        rest = url.split("://", 1)[-1]
        host = rest.split("/", 1)[0]
        path = "/" + rest.split("/", 1)[1] if "/" in rest else "/"
        sock = ssl.create_default_context().wrap_socket(pool.socket(), server_hostname=host)
        sock.settimeout(10)
        req = "GET " + path + " HTTP/1.0\\r\\nHost: " + host + "\\r\\n"
        if token:
            req += "Authorization: Bearer " + token + "\\r\\n"
        req += "Connection: close\\r\\n\\r\\n"
        sock.send(req.encode())
        data = b""
        while True:
            chunk = sock.recv(512)
            if not chunk:
                break
            data += chunk
        sock.close()
        return json.loads(data.split(b"\\r\\n\\r\\n", 1)[1])
- PICOIT_PAYLOAD_URL is the absolute https:// address the board GETs to receive its next command. It answers with JSON such as {"text": "hello", "enter": true} or {"keys": ["WINDOWS", "R"]}. Parse it with json.loads and act on it.
- If PICOIT_PAYLOAD_URL is empty, print a warning and idle instead of crashing. Catch every exception around a poll, print only the exception class name, sleep poll seconds, and keep looping. Never print the SSID, password, token or a URL with a query string.`;

// Filled in by hand on the CIRCUITPY drive; the generator returns the same keys, this is the fallback.
const SETTINGS_KEYS = [
  'CIRCUITPY_WIFI_SSID',
  'CIRCUITPY_WIFI_PASSWORD',
  'PICOIT_PAYLOAD_URL',
  'PICOIT_AUTH_TOKEN',
  'PICOIT_POLL_SECONDS',
];

const WIFI_SETTINGS = `CIRCUITPY_WIFI_SSID = ""
CIRCUITPY_WIFI_PASSWORD = ""
PICOIT_PAYLOAD_URL = ""
PICOIT_AUTH_TOKEN = ""
PICOIT_POLL_SECONDS = "10"
`;

const SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    summary: { type: 'string' },
    payload_type: { type: 'string' },
    files: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          path: { type: 'string' },
          language: { type: 'string' },
          content: { type: 'string' },
        },
        required: ['path', 'content'],
      },
    },
    libraries: { type: 'array', items: { type: 'string' } },
    notes: { type: 'array', items: { type: 'string' } },
  },
  required: ['title', 'summary', 'files'],
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    const body = await req.json().catch(() => ({}));
    const board = findBoard(body.board);
    if (!board) return Response.json({ error: 'Pick one of the supported boards.' }, { status: 400 });

    const os = OS_LABELS[body.os] ? body.os : 'any';
    const mode = body.mode === 'online' && board.wifi ? 'online' : 'offline';
    const request = typeof body.request === 'string' ? body.request.trim().slice(0, 1200) : '';
    if (!request) return Response.json({ error: 'Describe what the board should do.' }, { status: 400 });

    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const historyText = history
      .map((turn) => `${turn.role === 'assistant' ? 'Previous build' : 'User'}: ${String(turn.content || '').slice(0, 500)}`)
      .join('\n');

    // Whatever the fortnightly refresh last learned about boards and releases.
    let knowledge = '';
    try {
      const { items } = await base44.asServiceRole.entities.PicoKnowledge.filter({}, { sort: '-created_date', limit: 1 });
      const latest = items && items[0];
      if (latest) {
        knowledge = [
          latest.circuitpython_version ? `Latest CircuitPython: ${latest.circuitpython_version}` : '',
          latest.summary || '',
          latest.notes || '',
          mode === 'online' && latest.boards_json ? `Current lineup: ${latest.boards_json}` : '',
        ]
          .filter(Boolean)
          .join('\n')
          .slice(0, 2500);
      }
    } catch {
      knowledge = '';
    }

    const prompt = `You are PicoIt, a firmware engineer for the Raspberry Pi Pico family. You write complete, ready-to-run Adafruit CircuitPython programs for one specific board, and you specialise in USB HID keystroke payloads (DuckyScript-style typing), on-device keylogging, and WiFi actions on the wireless boards. Everything you produce is for hardware the user owns and tests themselves.

TARGET BOARD
- ${board.name} (${board.chip}), ${board.cores}, ${board.ram}, ${board.flash}
- CircuitPython board id: ${board.boardId}
- WiFi: ${board.wifi ? 'yes (CYW43439)' : 'no - never import wifi, socketpool, ssl or adafruit_requests'}
- Board notes: ${board.notes}

TARGET MACHINE: ${OS_LABELS[os]}
- ${OS_HINTS[os]}

${mode === 'online' ? ONLINE_RULES : OFFLINE_RULES}

${knowledge ? `PLATFORM NOTES (refreshed automatically every two weeks)\n${knowledge}\n` : ''}${historyText ? `CONVERSATION SO FAR\n${historyText}\n` : ''}THE USER WANTS
${request}

Return JSON matching the schema: title, one-paragraph summary, payload_type (keystroke | keylogger | wifi | composite | other), files (path, language, content), libraries, and notes (what will bite them when flashing or running it).`;

    const raw = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: SCHEMA,
    });

    const data = raw && raw.data ? raw.data : raw;
    const files = Array.isArray(data && data.files) ? data.files.filter((file) => file && file.path && file.content) : [];
    if (!files.length) return Response.json({ error: 'The build came back empty. Try describing it again.' }, { status: 502 });

    // An offline build is one self-contained file: drop anything the model added alongside it.
    const kept = mode === 'offline' ? files.filter((file) => !/(^|\/)settings\.toml$/i.test(file.path)) : files;
    const notes = Array.isArray(data.notes) ? data.notes.map(String) : [];

    // A network build on a wireless board always needs settings.toml, holding every key the code reads.
    const touchesNetwork = kept.some((file) => /wifi\.radio|socketpool|adafruit_requests/.test(file.content));
    if (mode === 'online' && board.wifi && touchesNetwork) {
      const settings = kept.find((file) => /(^|\/)settings\.toml$/i.test(file.path));
      if (!settings) {
        kept.push({ path: 'settings.toml', language: 'toml', content: WIFI_SETTINGS });
      } else {
        const missing = SETTINGS_KEYS.filter((key) => !new RegExp(`^\\s*${key}\\s*=`, 'm').test(settings.content));
        if (missing.length) {
          const lines = missing.map((key) => `${key} = "${key === 'PICOIT_POLL_SECONDS' ? '10' : ''}"`);
          settings.content = `${settings.content.trimEnd()}\n${lines.join('\n')}\n`;
        }
      }
      notes.push('Fill in CIRCUITPY_WIFI_SSID, CIRCUITPY_WIFI_PASSWORD and PICOIT_PAYLOAD_URL in settings.toml before you unplug the board.');
    }

    return Response.json({
      title: String(data.title || 'Pico build'),
      summary: String(data.summary || ''),
      payload_type: String(data.payload_type || 'other'),
      mode,
      files: kept.map((file) => ({
        path: String(file.path),
        language: String(file.language || 'python'),
        content: String(file.content),
      })),
      libraries: Array.isArray(data.libraries) ? data.libraries.map(String) : ['adafruit_hid'],
      notes,
      board: board.name,
      os,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}