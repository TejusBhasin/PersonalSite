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
      const { items } = await base44.asServiceRole.entities.PicoKnowledge.filter({}, { sort: '-created_date', limit: 1 });
      const latest = items && items[0];
      if (latest) {
        knowledge = [
          latest.circuitpython_version ? `Latest CircuitPython: ${latest.circuitpython_version}` : '',
          latest.summary || '',
          latest.notes || '',
        ]
          .filter(Boolean)
          .join('\n')
          .slice(0, 2000);
      }
    } catch {
      knowledge = '';
    }

    const prompt = `You are PicoIt, a firmware engineer for the Raspberry Pi Pico family. You write complete, ready-to-run Adafruit CircuitPython programs for one specific board. Every build is fully offline: the payload lives inside code.py, and the board never touches a network.

TARGET BOARD
- ${board.name} (${board.chip}), ${board.cores}, ${board.ram}, ${board.flash}
- CircuitPython board id: ${board.boardId}
- Board notes: ${board.notes}

TARGET MACHINE: ${OS_LABELS[os]}
- ${OS_HINTS[os]}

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
10. Never write anything about hiding the device, defeating security software, or targeting machines that are not the user's.

${knowledge ? `PLATFORM NOTES (refreshed automatically every two weeks)\n${knowledge}\n` : ''}${historyText ? `CONVERSATION SO FAR\n${historyText}\n` : ''}THE USER WANTS
${request}

Return JSON matching the schema: title, one-paragraph summary, payload_type (keystroke | keylogger | shortcut | composite | other), files (path, language, content), libraries, and notes (what will bite them when flashing or running it).`;

    const raw = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: SCHEMA,
    });

    const data = raw && raw.data ? raw.data : raw;
    const files = (Array.isArray(data && data.files) ? data.files : []).filter(
      (file) => file && file.path && file.content && !/(^|\/)settings\.toml$/i.test(file.path)
    );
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
      libraries: Array.isArray(data.libraries) ? data.libraries.map(String) : ['adafruit_hid'],
      notes: Array.isArray(data.notes) ? data.notes.map(String) : [],
      board: board.name,
      os,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}