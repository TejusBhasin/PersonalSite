// Minimal ZIP writer: every entry is stored uncompressed, which is all a kit of text files and
// two firmware images needs. No dependency, no worker, builds in the browser.

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const u16 = (value) => new Uint8Array([value & 0xff, (value >>> 8) & 0xff]);
const u32 = (value) =>
  new Uint8Array([value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff]);

export function makeZip(entries) {
  const encoder = new TextEncoder();
  const parts = [];
  const directory = [];
  let offset = 0;

  entries.forEach((entry) => {
    const name = encoder.encode(entry.path);
    const bytes = entry.data instanceof Uint8Array ? entry.data : encoder.encode(entry.data);
    const crc = crc32(bytes);
    const header = new Uint8Array([
      ...u32(0x04034b50),
      ...u16(20),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0x21),
      ...u32(crc),
      ...u32(bytes.length),
      ...u32(bytes.length),
      ...u16(name.length),
      ...u16(0),
    ]);
    parts.push(header, name, bytes);
    directory.push({ name, crc, size: bytes.length, offset });
    offset += header.length + name.length + bytes.length;
  });

  const dirParts = [];
  let dirSize = 0;
  directory.forEach((item) => {
    const header = new Uint8Array([
      ...u32(0x02014b50),
      ...u16(20),
      ...u16(20),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0x21),
      ...u32(item.crc),
      ...u32(item.size),
      ...u32(item.size),
      ...u16(item.name.length),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u16(0),
      ...u32(0),
      ...u32(item.offset),
    ]);
    dirParts.push(header, item.name);
    dirSize += header.length + item.name.length;
  });

  const end = new Uint8Array([
    ...u32(0x06054b50),
    ...u16(0),
    ...u16(0),
    ...u16(directory.length),
    ...u16(directory.length),
    ...u32(dirSize),
    ...u32(offset),
    ...u16(0),
  ]);

  return new Blob([...parts, ...dirParts, end], { type: "application/zip" });
}