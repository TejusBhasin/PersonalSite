// The board catalogue PicoIt generates against. The page carries its own display copy of this
// list; this one is the source of truth for what the generator is allowed to target.
export const PICO_BOARDS = [
  {
    id: "pico",
    name: "Pico",
    chip: "RP2040",
    cores: "2x Cortex-M0+ @ 133 MHz",
    ram: "264 KB SRAM",
    flash: "2 MB flash",
    wifi: false,
    boardId: "raspberry_pi_pico",
    notes: "USB HID works out of the box. No radio, so no network code at all.",
  },
  {
    id: "pico-h",
    name: "Pico H",
    chip: "RP2040",
    cores: "2x Cortex-M0+ @ 133 MHz",
    ram: "264 KB SRAM",
    flash: "2 MB flash",
    wifi: false,
    boardId: "raspberry_pi_pico",
    notes: "Same silicon as the Pico with pre-soldered headers. USB HID only.",
  },
  {
    id: "pico-w",
    name: "Pico W",
    chip: "RP2040 + CYW43439",
    cores: "2x Cortex-M0+ @ 133 MHz",
    ram: "264 KB SRAM",
    flash: "2 MB flash",
    wifi: true,
    boardId: "raspberry_pi_pico_w",
    notes: "WiFi via wifi/socketpool/ssl. The LED is on the wireless chip (board.LED), not a plain pin.",
  },
  {
    id: "pico-wh",
    name: "Pico WH",
    chip: "RP2040 + CYW43439",
    cores: "2x Cortex-M0+ @ 133 MHz",
    ram: "264 KB SRAM",
    flash: "2 MB flash",
    wifi: true,
    boardId: "raspberry_pi_pico_w",
    notes: "Wireless Pico with headers. Same firmware and board id as the Pico W.",
  },
  {
    id: "pico2",
    name: "Pico 2",
    chip: "RP2350A",
    cores: "2x Cortex-M33 @ 150 MHz (or RISC-V Hazard3)",
    ram: "520 KB SRAM",
    flash: "4 MB flash",
    wifi: false,
    boardId: "raspberry_pi_pico2",
    notes: "RP2350 needs its own CircuitPython build and board id. No radio.",
  },
  {
    id: "pico2-w",
    name: "Pico 2 W",
    chip: "RP2350A + CYW43439",
    cores: "2x Cortex-M33 @ 150 MHz (or RISC-V Hazard3)",
    ram: "520 KB SRAM",
    flash: "4 MB flash",
    wifi: true,
    boardId: "raspberry_pi_pico2_w",
    notes: "rp2350a silicon. Use the pico2_w CircuitPython build; WiFi through the same wifi/socketpool stack.",
  },
];

export function findBoard(id) {
  return PICO_BOARDS.find((board) => board.id === id) || null;
}