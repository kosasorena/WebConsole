import { coerceValue } from "./types.js";

function tokenize(input) {
  const matches = input.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
  return matches.map((m) => m.replace(/^["']|["']$/g, ""));
}

function interpolate(template, scope) {
  return template.replace(/\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g, (_, path) => {
    const parts = path.split(".");
    let cur = scope;
    for (const p of parts) {
      if (cur == null || !(p in cur)) return "";
      cur = cur[p];
    }
    return String(cur ?? "");
  });
}

export class WccRuntime {
  /**
   * @param {Map<string, import('./types.js').WccCommandDef>} registry
   * @param {Record<string, any>} [context]
   */
  constructor(registry, context = {}) {
    this.registry = registry;
    this.context = context;
    this.listeners = new Map();
  }

  on(event, handler) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(handler);
  }

  emit(event, payload) {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const fn of set) fn(payload);
  }

  /**
   * Execute a raw command line like: `hello world 2`
   * @param {string} line
   */
  async execute(line) {
    const trimmed = line.trim();
    if (!trimmed) return [];

    const [cmdName, ...rawArgs] = tokenize(trimmed);
    const def = this.registry.get(cmdName);
    if (!def) {
      return [{ type: "error", text: `Unknown command: ${cmdName} (try "help")` }];
    }

    const args = {};
    def.args.forEach((spec, idx) => {
      const raw = rawArgs[idx];
      args[spec.name] = raw !== undefined ? coerceValue(raw, spec.type) : spec.defaultValue;
    });

    const scope = {
      ...args,
      args,
      ctx: this.context,
      commands: Array.from(this.registry.keys()),
    };

    const outputs = [];
    for (const step of def.steps) {
      if (step === "clear") {
        outputs.push({ type: "clear", text: "" });
        continue;
      }
      if (step.startsWith("echo ")) {
        const text = interpolate(step.slice(5), scope);
        outputs.push({ type: def.format === "json" ? "json" : "stdout", text });
        continue;
      }
      if (step.startsWith("warn ")) {
        outputs.push({ type: "warn", text: interpolate(step.slice(5), scope) });
        continue;
      }
      if (step.startsWith("error ")) {
        outputs.push({ type: "error", text: interpolate(step.slice(5), scope) });
        continue;
      }
      if (step.startsWith("emit ")) {
        const rest = step.slice(5).trim();
        const spaceIdx = rest.indexOf(" ");
        const eventName = spaceIdx === -1 ? rest : rest.slice(0, spaceIdx);
        const payload = spaceIdx === -1 ? "" : interpolate(rest.slice(spaceIdx + 1), scope);
        this.emit(eventName, payload);
        outputs.push({ type: "meta", text: `[event:${eventName}] ${payload}` });
      }
    }

    return outputs;
  }
}
