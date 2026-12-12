import { makeZip } from "./zip";
import { CIRCUITPYTHON, HID_LIBRARY, NUKE } from "./assets";

const OS_FOLDER = {
  windows: "Windows",
  macos: "MacOS",
  linux: "Linux",
  chromeos: "ChromeOS",
  any: "AnyOS",
};

const binary = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not fetch ${url.split("/").pop()}`);
  return new Uint8Array(await res.arrayBuffer());
};

const stepOne = (board) => `STEP 1 - NUKE
Clears whatever is already on the ${board.name} so the next step starts clean.

1. Unplug the board.
2. Hold the BOOTSEL button and plug the USB cable in.
3. A drive called RPI-RP2 appears on your computer.
4. Drag universal_flash_nuke.uf2 onto that drive.
5. The board reboots and the drive disappears. That is normal.
`;

const stepTwo = (board, cp) => `STEP 2 - CIRCUITPYTHON
Flashes the CircuitPython runtime for the ${board.name} (${board.chip}).

File in this folder: ${cp.name}

1. Unplug the board.
2. Hold BOOTSEL and plug the USB cable in again. RPI-RP2 comes back.
3. Drag the .uf2 file onto that drive.
4. The drive disappears and comes back a few seconds later as CIRCUITPY.
   If it does not, unplug and replug once without holding BOOTSEL.
`;

const stepThree = (result) => `STEP 3 - THE PAYLOAD
Everything that runs on the board.

1. Open the CIRCUITPY drive.
2. Copy code.py (and settings.toml, if it is here) to the root of the drive.
3. Copy the adafruit_hid folder into CIRCUITPY/lib so the path reads lib/adafruit_hid/
4. If settings.toml is here, fill in the values before unplugging:
     CIRCUITPY_WIFI_SSID      your WiFi name (2.4 GHz only on the Pico W)
     CIRCUITPY_WIFI_PASSWORD  the WiFi password, "" for an open network
     PICOIT_PAYLOAD_URL       full https:// address the board fetches for its next commands
     PICOIT_AUTH_TOKEN        optional shared secret, sent as Authorization: Bearer ...
     PICOIT_POLL_SECONDS      how often it asks for new commands
5. Eject the drive, then unplug the board.

Build: ${result.title}
${result.summary || ""}
`;

const instructions = ({ board, osLabel, folder, result }) => `PicoIt kit - ${board.name} -> ${osLabel}
${folder}
Built ${new Date().toLocaleString()}

WHAT IS IN THIS FOLDER
  Step 1 - Nuke/            universal_flash_nuke.uf2
  Step 2 - CircuitPython/   the CircuitPython firmware for the ${board.name}
  Step 3 - Code/            code.py, settings.toml (when used), lib/adafruit_hid

Do the steps in order. Each folder has its own short instructions too.

STEP 1 - NUKE
  Hold BOOTSEL, plug in, drag universal_flash_nuke.uf2 onto the RPI-RP2 drive.

STEP 2 - CIRCUITPYTHON
  Hold BOOTSEL, plug in, drag the CircuitPython .uf2 onto the RPI-RP2 drive.
  The drive comes back as CIRCUITPY.

STEP 3 - THE CODE
  Copy code.py (and settings.toml) to the root of CIRCUITPY.
  Copy the adafruit_hid folder into CIRCUITPY/lib/
  Fill in settings.toml if there is one, eject, and unplug.

SETTINGS.TOML (only when the build uses WiFi)
  CIRCUITPY_WIFI_SSID       your WiFi name. The Pico W radio is 2.4 GHz only.
  CIRCUITPY_WIFI_PASSWORD   the WiFi password, "" for an open network.
  PICOIT_PAYLOAD_URL        the payload URL: the full https:// address the board fetches for
                            its next commands. It must answer with JSON, not a web page.
  PICOIT_AUTH_TOKEN         optional shared secret, sent as "Authorization: Bearer <token>".
  PICOIT_POLL_SECONDS       how often the board asks for new commands, e.g. 10.

RUN IT
  Plug the board into the ${osLabel} machine. It mounts as a USB keyboard and runs
  code.py on boot. Focus the window you want it to type into before plugging in.

WHAT THIS BUILD DOES
  ${result.title}
  ${result.summary || ""}

NOTES
${(result.notes || []).map((note) => `  - ${note}`).join("\n") || "  - none"}

Authorized testing on hardware you own.
`;

export async function downloadKit({ board, os, result }) {
  const osLabel = OS_FOLDER[os] || "AnyOS";
  const folder = `PicoDucky2-${osLabel}`;
  const entries = [];
  const text = (path, content) => entries.push({ path: `${folder}/${path}`, data: content });

  text("instructions.txt", instructions({ board, osLabel, folder, result }));

  entries.push({ path: `${folder}/Step 1 - Nuke/${NUKE.name}`, data: await binary(NUKE.url) });
  text("Step 1 - Nuke/step-1.txt", stepOne(board));

  const cp = CIRCUITPYTHON[board.boardId];
  if (cp) {
    try {
      entries.push({ path: `${folder}/Step 2 - CircuitPython/${cp.name}`, data: await binary(cp.url) });
    } catch {
      text(
        "Step 2 - CircuitPython/DOWNLOAD-THIS-FILE.txt",
        `Download ${cp.name} from the official site and put it in this folder:\n\n${cp.source}\n`
      );
    }
    text("Step 2 - CircuitPython/step-2.txt", stepTwo(board, cp));
  }

  (result.files || []).forEach((file) => {
    text(`Step 3 - Code/${file.path}`, file.content);
  });

  const libraries = await Promise.all(HID_LIBRARY.map((lib) => binary(lib.url)));
  HID_LIBRARY.forEach((lib, index) => {
    entries.push({ path: `${folder}/Step 3 - Code/lib/adafruit_hid/${lib.name}`, data: libraries[index] });
  });
  text("Step 3 - Code/step-3.txt", stepThree(result));

  const blob = makeZip(entries);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${folder}.zip`;
  link.click();
  URL.revokeObjectURL(url);

  return `${folder}.zip`;
}