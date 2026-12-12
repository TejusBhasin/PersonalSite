import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const SCHEMA = {
  type: 'object',
  properties: {
    circuitpython_version: { type: 'string' },
    summary: { type: 'string' },
    boards: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          chip: { type: 'string' },
          ram: { type: 'string' },
          flash: { type: 'string' },
          wifi: { type: 'boolean' },
          board_id: { type: 'string' },
        },
        required: ['name', 'board_id'],
      },
    },
    notes: { type: 'array', items: { type: 'string' } },
  },
  required: ['circuitpython_version', 'summary', 'boards', 'notes'],
};

// Runs from the biweekly workflow. Keeps PicoIt's generator aware of new Pico boards and new
// CircuitPython releases without anyone editing code.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const raw = await base44.asServiceRole.integrations.Core.InvokeLLM({
      model: 'gemini_3_8_flash',
      add_context_from_internet: true,
      response_json_schema: SCHEMA,
      prompt: `Research the current Raspberry Pi Pico family and the newest stable Adafruit CircuitPython release for RP2040 and RP2350 boards (today is ${new Date().toISOString().slice(0, 10)}).

Return JSON:
- circuitpython_version: the newest stable CircuitPython release, e.g. "10.3.1".
- summary: two or three sentences on what changed for the Pico family in that release.
- boards: every current Pico board (Pico, Pico H, Pico W, Pico WH, Pico 2, Pico 2 W and anything newer) with name, chip, ram, flash, wifi (boolean) and the CircuitPython board_id used in the UF2 filename.
- notes: short, concrete strings about anything that changes generated code: new or renamed libraries in the Adafruit bundle, usb_hid or keyboard layout changes, wifi/socketpool/ssl changes, board_id or UF2 naming changes, Pico 2 / RP2350 quirks.

Only report what current sources actually say. If something is uncertain, leave it out rather than guessing.`,
    });

    const data = raw && raw.data ? raw.data : raw;
    if (!data || !data.circuitpython_version) {
      return Response.json({ error: 'The refresh returned nothing usable.' }, { status: 502 });
    }

    const record = await base44.asServiceRole.entities.PicoKnowledge.create({
      circuitpython_version: String(data.circuitpython_version).slice(0, 40),
      summary: String(data.summary || '').slice(0, 2000),
      boards_json: JSON.stringify(Array.isArray(data.boards) ? data.boards : []).slice(0, 6000),
      notes: (Array.isArray(data.notes) ? data.notes : []).map(String).join('\n').slice(0, 4000),
      generated_at: new Date().toISOString(),
    });

    return Response.json({ ok: true, id: record.id, version: record.circuitpython_version });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}