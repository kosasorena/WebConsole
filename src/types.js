/**
 * @typedef {'string' | 'number' | 'boolean'} WccValueType
 */

/**
 * @typedef {Object} WccArgSpec
 * @property {string} name
 * @property {WccValueType} type
 * @property {string | number | boolean | undefined} defaultValue
 */

/**
 * @typedef {Object} WccCommandDef
 * @property {string} name
 * @property {string} summary
 * @property {string} usage
 * @property {WccArgSpec[]} args
 * @property {'text' | 'json' | 'ansi'} format
 * @property {string[]} steps
 */

export const SUPPORTED_TYPES = new Set(["string", "number", "boolean"]);

/**
 * Coerce a raw CLI token into a FormatOrder/WCC typed value.
 * @param {string} raw
 * @param {WccValueType} type
 */
export function coerceValue(raw, type = "string") {
  if (raw === undefined) return undefined;
  switch (type) {
    case "number": {
      const n = Number(raw);
      return Number.isNaN(n) ? raw : n;
    }
    case "boolean":
      return raw === "true" || raw === "1";
    case "string":
    default:
      return String(raw);
  }
}
