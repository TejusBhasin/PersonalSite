export const PRESETS = [
  {
    label: "Type a message",
    prompt:
      "Type a short friendly message into whatever window is focused, press Enter, then repeat every 10 seconds.",
  },
  {
    label: "Windows Run",
    prompt:
      "On Windows, open the Run dialog, launch Notepad, and type a few lines of text into it.",
  },
  {
    label: "macOS Spotlight",
    prompt:
      "On macOS, open Spotlight, launch Terminal, then type a harmless echo command and run it.",
  },
  {
    label: "Keylogger",
    prompt:
      "Log every keystroke to /keylog.txt on the board's own drive so I can read it back after plugging in, and flush after each key.",
  },
  {
    label: "WiFi fetch",
    wifi: true,
    prompt:
      "Join WiFi, fetch https://example.com over HTTPS, and type the status code and the first line of the response into the focused window.",
  },
  {
    label: "Remote HID",
    wifi: true,
    prompt:
      'Join WiFi, then poll PICOIT_PAYLOAD_URL every PICOIT_POLL_SECONDS for JSON commands like {"text": "hello", "enter": true} and type them as keystrokes on the host. Include settings.toml with CIRCUITPY_WIFI_SSID, CIRCUITPY_WIFI_PASSWORD, PICOIT_PAYLOAD_URL, PICOIT_AUTH_TOKEN and PICOIT_POLL_SECONDS.',
  },
];