import { SUPPORTED_TYPES, coerceValue } from "./types.js";

/**
 * Parse arguments declaration like: "name:string=world, times:number=1"
 * @param {string} rawArgs
 */
export function parseArgsSpec(rawArgs = "") {
  if (!rawArgs.trim()) return [];
  return rawArgs.split(",").map((part) => {
    const token = part.trim();
    const [left, defaultRaw] = token.split("=");
    const [argName, rawType = "string"] = left.split(":").map((s) => s.trim());
    const type = SUPPORTED_TYPES.has(rawType) ? rawType : "string";
    return {
      name: argName,
      type,
      defaultValue: defaultRaw !== undefined ? coerceValue(defaultRaw.trim(), type) : undefined,
    };
  });
}

/**
 * Parse a .wcc (FormatOrder-compatible) command definition.
 * @param {string} source
 * @param {string} [fallbackName]
 */
export function parseWcc(source, fallbackName = "command") {
  const normalized = source.replace(/\r\n/g, "\n");
  const separatorIndex = normalized.indexOf("\n---\n");

  const headerText = separatorIndex >= 0 ? normalized.slice(0, separatorIndex) : normalized;
  const bodyText = separatorIndex >= 0 ? normalized.slice(separatorIndex + 5) : "";

  const meta = {
    name: fallbackName,
    summary: "",
    usage: "",
    args: [],
    format: "text",
  };

  for (const rawLine of headerText.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim().toLowerCase();
    const value = line.slice(colonIdx + 1).trim();

    if (key === "name") meta.name = value;
    else if (key === "summary") meta.summary = value;
    else if (key === "usage") meta.usage = value;
    else if (key === "args") meta.args = parseArgsSpec(value);
    else if (key === "format") meta.format = value || "text";
  }

  const steps = bodyText
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

  return {
    ...meta,
    steps,
  };
}
