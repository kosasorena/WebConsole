import { parseWcc } from "./parser.js";

/**
 * Load a single .wcc file over HTTP(S).
 * @param {string} commandsDir
 * @param {string} name
 * @param {typeof fetch} [fetcher]
 */
export async function loadWccCommand(commandsDir, name, fetcher = fetch) {
  const base = commandsDir.replace(/\/+$/, "");
  const url = `${base}/${name}.wcc`;
  const res = await fetcher(url);
  if (!res.ok) {
    throw new Error(`Failed to load command "${name}" from ${url} (${res.status})`);
  }
  const text = await res.text();
  return parseWcc(text, name);
}

/**
 * Load multiple .wcc commands into a Map.
 * @param {string} commandsDir
 * @param {string[]} names
 * @param {typeof fetch} [fetcher]
 */
export async function loadWccCommands(commandsDir, names = [], fetcher = fetch) {
  const registry = new Map();
  await Promise.all(
    names.map(async (name) => {
      const def = await loadWccCommand(commandsDir, name, fetcher);
      registry.set(def.name, def);
    })
  );
  return registry;
}
