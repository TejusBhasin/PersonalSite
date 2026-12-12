// Everything a kit needs that is not generated: the nuke image, the HID library, and the
// CircuitPython firmware for each board. The first two ship with the app; the firmware lives in
// public storage because the official host does not send CORS headers.
export const NUKE = {
  name: "universal_flash_nuke.uf2",
  url: "/picoit/universal_flash_nuke.uf2",
};

export const HID_LIBRARY = [
  "__init__.mpy",
  "consumer_control.mpy",
  "consumer_control_code.mpy",
  "keyboard.mpy",
  "keyboard_layout_base.mpy",
  "keyboard_layout_us.mpy",
  "keycode.mpy",
  "mouse.mpy",
].map((name) => ({ name, url: `/picoit/lib/adafruit_hid/${name}` }));

export const CIRCUITPYTHON = {
  raspberry_pi_pico: {
    name: "adafruit-circuitpython-raspberry_pi_pico-en_US-11.0.0.uf2",
    url: "https://base44.app/api/apps/6a29e04307b892bb19072d29/files/mp/public/6a29e04307b892bb19072d29/c936d16c4f9eabc9495a8e2b02c1eff2_adafruit-circuitpython-raspberry_pi_pico-en_US-1100.uf2",
    source: "https://downloads.circuitpython.org/bin/raspberry_pi_pico/en_US/adafruit-circuitpython-raspberry_pi_pico-en_US-11.0.0.uf2",
  },
  raspberry_pi_pico_w: {
    name: "adafruit-circuitpython-raspberry_pi_pico_w-en_US-11.0.0.uf2",
    url: "https://base44.app/api/apps/6a29e04307b892bb19072d29/files/mp/public/6a29e04307b892bb19072d29/d79539e60ec9c4e1be032926292728a9_adafruit-circuitpython-raspberry_pi_pico_w-en_US-1100.uf2",
    source: "https://downloads.circuitpython.org/bin/raspberry_pi_pico_w/en_US/adafruit-circuitpython-raspberry_pi_pico_w-en_US-11.0.0.uf2",
  },
  raspberry_pi_pico2: {
    name: "adafruit-circuitpython-raspberry_pi_pico2-en_US-11.0.0.uf2",
    url: "https://base44.app/api/apps/6a29e04307b892bb19072d29/files/mp/public/6a29e04307b892bb19072d29/92e9b5fdd975c276e7bd6e4c778f4167_adafruit-circuitpython-raspberry_pi_pico2-en_US-1100.uf2",
    source: "https://downloads.circuitpython.org/bin/raspberry_pi_pico2/en_US/adafruit-circuitpython-raspberry_pi_pico2-en_US-11.0.0.uf2",
  },
  raspberry_pi_pico2_w: {
    name: "adafruit-circuitpython-raspberry_pi_pico2_w-en_US-11.0.0.uf2",
    url: "https://base44.app/api/apps/6a29e04307b892bb19072d29/files/mp/public/6a29e04307b892bb19072d29/d063b0950a531554179f80402ebc890c_adafruit-circuitpython-raspberry_pi_pico2_w-en_US-1100.uf2",
    source: "https://downloads.circuitpython.org/bin/raspberry_pi_pico2_w/en_US/adafruit-circuitpython-raspberry_pi_pico2_w-en_US-11.0.0.uf2",
  },
};