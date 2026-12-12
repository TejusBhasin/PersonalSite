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
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Sign in to generate a build.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const board = findBoard(body.board);
    if (!board) return Response.json({ error: 'Pick one of the supported boards.' }, { status: 400 });

    const os = OS_LABELS[body.os] ? body.os : 'any';
    const request = typeof body.request === 'string' ? body.request.trim().slice(0, 1200) : '';
    if (!request) return Response.json({ error: 'Describe what the board should do.' }, { status: 400 });

    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const historyText = history
      .map((turn) => `${turn.role === 'assistant' ? 'Previous build' : 'User'}: ${String(turn.content || '').slice(0, 500)}`)
      .join('\n');

    // Whatever the fortnightly refresh last learned about boards and releases.
    let knowledge = '';
    try {
      const { items } = await base44.entities.PicoKnowledge.filter({}, { sort: '-created_date', limit: 1 });
      const latest = items && items[0];
      if (latest) {
        knowledge = [
          latest.circuitpython_version ? `Latest CircuitPython: ${latest.circuitpython_version}` : '',
          latest.summary || '',
          latest.notes || '',
          latest.boards_json ? `Current lineup: ${latest.boards_json}` : '',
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
4. Import only modules that ship with CircuitPython: time, os, board, digitalio, usb_hid, storage, supervisor, microcontroller, neopixel, pwmio, busio, and on wireless boards only wifi, socketpool, ssl, adafruit_requests, ipaddress.
5. Third-party libraries belong in lib/ and must be listed in libraries (for example adafruit_hid, adafruit_requests).
6. No TODO, no placeholder, no "put your payload here". The returned file must run exactly as written.
7. Keep the program under about 120 lines and comment only what is not obvious.
8. WiFi work: read credentials and URLs with os.getenv(), and also return a settings.toml file with CIRCUITPY_WIFI_SSID, CIRCUITPY_WIFI_PASSWORD and your own keys set to empty strings. Wrap network calls in try/except, print progress, and never print secrets.
9. Keylogging: append the decoded keystrokes to a text file on the board's own drive (/keylog.txt), flush after each entry, and start immediately.
10. Never write anything about hiding the device, defeating security software, or targeting machines that are not the user's. The first line of every code file is the comment: # PicoIt - authorized testing on hardware you own.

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

    return Response.json({
      title: String(data.title || 'Pico build'),
      summary: String(data.summary || ''),
      payload_type: String(data.payload_type || 'other'),
      files: files.map((file) => ({
        path: String(file.path),
        language: String(file.language || 'python'),
        content: String(file.content),
      })),
      libraries: Array.isArray(data.libraries) ? data.libraries.map(String) : [],
      notes: Array.isArray(data.notes) ? data.notes.map(String) : [],
      board: board.name,
      os,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}