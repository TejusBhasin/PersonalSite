import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { buildPrompt, retrieveKnowledge, RESPONSE_SCHEMA, KNOWLEDGE_STATUS } from '../../shared/scadKnowledge.ts';

// AI service adapter: generation, modification and error repair.
// Provider is swappable — this file is the only place that knows how the model is called.
//
// A long model cannot be echoed back in full: the answer gets cut off and the file is lost.
// So an existing project is changed with exact "find"/"replace" edits that are applied here,
// and only an empty project asks for a complete file.
const CODE_LIMIT = 120000;
// A reply this much smaller than the file it edited is a fragment, not a change.
const COMPLETE_RATIO = 0.6;

const REPAIR_NOTE =
  '\n\nIMPORTANT: your previous answer changed nothing. Answer again using "edits": each find must be copied exactly from the current source (whole lines, with indentation) and replace is what those lines become. Leave "code" empty.';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const request = typeof body.prompt === "string" ? body.prompt.trim() : "";
    const code = typeof body.code === "string" ? body.code.slice(0, CODE_LIMIT) : "";
    const diagnostics = Array.isArray(body.diagnostics) ? body.diagnostics.slice(0, 8) : [];
    const parameters = Array.isArray(body.parameters) ? body.parameters.slice(0, 40) : [];
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];

    if (!request) return Response.json({ error: "prompt is required" }, { status: 400 });
    if (request.length > 2000) return Response.json({ error: "prompt is too long" }, { status: 400 });

    const knowledge = retrieveKnowledge(`${request} ${code.slice(0, 1500)}`, 4);
    const prompt = buildPrompt({ request, code, history, parameters, diagnostics, knowledge });

    const ask = (text) =>
      base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: text,
        response_json_schema: RESPONSE_SCHEMA,
      });

    let parsed = normalize(await ask(prompt));
    let resolved = resolveSource(code, parsed);

    if (!resolved.ok) {
      parsed = normalize(await ask(prompt + REPAIR_NOTE));
      resolved = resolveSource(code, parsed);
    }

    if (!resolved.ok) {
      return Response.json({ error: failureMessage(resolved.reason) }, { status: 502 });
    }

    return Response.json({
      reply: parsed?.reply || "Here is the updated model.",
      title: parsed?.title || "",
      code: resolved.code,
      parameters: Array.isArray(parsed?.parameters) ? parsed.parameters : [],
      assumptions: Array.isArray(parsed?.assumptions) ? parsed.assumptions : [],
      warnings: Array.isArray(parsed?.warnings) ? parsed.warnings : [],
      knowledge: {
        ...KNOWLEDGE_STATUS,
        used: knowledge.map((k) => k.title),
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

function failureMessage(reason) {
  if (reason === "edits") {
    return "The assistant could not place its change in this file, so nothing was changed. Ask for a smaller, more specific change.";
  }
  if (reason === "fragment") {
    return "The assistant kept returning only part of the file, so nothing was changed. Ask for one change at a time.";
  }
  return "The model did not return usable OpenSCAD source. Try rephrasing.";
}

// Works out the new source: applied edits, a complete replacement, or (for a question with no
// change) the file as it stands.
function resolveSource(previous, parsed) {
  if (!parsed) return { ok: false, code: "", reason: "unusable" };
  const source = String(previous || "");

  if (!source.trim()) {
    const created = String(parsed.code || "").trim();
    return created ? { ok: true, code: String(parsed.code) } : { ok: false, code: "", reason: "unusable" };
  }

  const edits = Array.isArray(parsed.edits) ? parsed.edits : [];
  if (edits.length) {
    const applied = applyEdits(source, edits);
    if (applied && applied.trim()) return { ok: true, code: applied };
    return { ok: false, code: "", reason: "edits" };
  }

  const whole = String(parsed.code || "");
  if (!whole.trim()) return { ok: true, code: source };
  if (isComplete(source, whole)) return { ok: true, code: whole };
  return { ok: false, code: "", reason: "fragment" };
}

// Applies each edit in order. A find that does not match character for character is retried
// with whitespace collapsed, so indentation differences from the model do not lose the change.
function applyEdits(source, edits) {
  let out = source;
  for (const edit of edits) {
    const find = String(edit?.find ?? "");
    const replace = String(edit?.replace ?? "");
    if (!find) continue;

    const exact = out.indexOf(find);
    if (exact !== -1) {
      out = out.slice(0, exact) + replace + out.slice(exact + find.length);
      continue;
    }

    const loose = matchIgnoringWhitespace(out, find);
    if (!loose) return null;
    out = out.slice(0, loose.start) + replace + out.slice(loose.end);
  }
  return out;
}

function matchIgnoringWhitespace(source, find) {
  const target = find.replace(/\s+/g, " ").trim();
  if (!target) return null;
  const map = [];
  let text = "";
  let pendingSpace = false;
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (/\s/.test(char)) {
      pendingSpace = text.length > 0;
      continue;
    }
    if (pendingSpace) {
      text += " ";
      map.push(i);
      pendingSpace = false;
    }
    text += char;
    map.push(i);
  }
  const at = text.indexOf(target);
  if (at === -1) return null;
  return { start: map[at], end: map[at + target.length - 1] + 1 };
}

function isComplete(previous, next) {
  const before = String(previous || "").trim();
  const after = String(next || "").trim();
  if (!before) return Boolean(after);
  return after.length >= before.length * COMPLETE_RATIO;
}

function normalize(value) {
  if (!value) return null;
  if (typeof value === "object") return value;
  return safeParse(String(value));
}

function safeParse(text) {
  try {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1) return null;
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}