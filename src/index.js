import { loadWccCommands } from "./loader.js";
import { parseWcc } from "./parser.js";
import { WccRuntime } from "./runtime.js";

export { parseWcc, loadWccCommands, WccRuntime };

/**
 * Create an embeddable WebConsole instance for any web app.
 * @param {Object} options
 * @param {HTMLElement} options.target
 * @param {string} [options.commandsDir='/command']
 * @param {string[]} [options.commands=['hello', 'help', 'clear', 'js']]
 * @param {string} [options.prompt='>']
 * @param {boolean} [options.allowJs=true]
 * @param {Record<string, any>} [options.context]
 */
export function createWebConsole(options) {
  const {
    target,
    commandsDir = "/command",
    commands = ["hello", "help", "clear", "js"],
    prompt = ">",
    allowJs = true,
    context = {},
  } = options;

  const history = [];
  let historyIndex = -1;
  let runtime = null;

  target.innerHTML = `
    <div class="wc-shell" style="display:flex;flex-direction:column;height:100%;background:#000000;color:#ffffff;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;border:1px solid #262626;">
      <div class="wc-log" style="flex:1;overflow:auto;padding:14px;line-height:1.5;font-size:14px;background:#000000;"></div>
      <form class="wc-form" style="display:flex;align-items:center;gap:8px;padding:10px 14px;background:#000000;border-top:1px solid #262626;">
        <span class="wc-prompt" style="color:#ffffff;font-weight:700;user-select:none;">${prompt}</span>
        <input class="wc-input" type="text" autocomplete="off" spellcheck="false" placeholder="hello world / js 1 + 2" style="flex:1;background:#000000;border:0;outline:none;color:#ffffff;font:inherit;" />
      </form>
    </div>
  `;

  const logEl = target.querySelector(".wc-log");
  const formEl = target.querySelector(".wc-form");
  const inputEl = target.querySelector(".wc-input");

  function appendLine(type, text) {
    if (type === "clear") {
      logEl.innerHTML = "";
      return;
    }
    const row = document.createElement("div");
    const colorMap = {
      input: "#a3a3a3",
      stdout: "#ffffff",
      json: "#e5e5e5",
      warn: "#d4d4d4",
      error: "#ff6b6b",
      meta: "#a3a3a3",
    };
    row.style.color = colorMap[type] || "#ffffff";
    row.style.whiteSpace = "pre-wrap";
    row.textContent = text;
    logEl.appendChild(row);
    logEl.scrollTop = logEl.scrollHeight;
  }

  formEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    const line = inputEl.value;
    if (!line.trim()) return;
    history.push(line);
    historyIndex = history.length;
    inputEl.value = "";

    appendLine("input", `${prompt} ${line}`);
    if (!runtime) {
      appendLine("error", "Runtime not initialized.");
      return;
    }
    const outputs = await runtime.execute(line);
    for (const out of outputs) {
      appendLine(out.type, out.text);
    }
  });

  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && history.length > 0) {
      e.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      inputEl.value = history[historyIndex];
    } else if (e.key === "ArrowDown" && history.length > 0) {
      e.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      inputEl.value = history[historyIndex] || "";
    }
  });

  async function init() {
    appendLine("meta", `Loading .wcc commands from ${commandsDir}...`);
    const registry = await loadWccCommands(commandsDir, commands);
    runtime = new WccRuntime(registry, context, { allowJs });
    appendLine("meta", `Ready. Loaded: ${Array.from(registry.keys()).join(", ")}`);
    return runtime;
  }

  return {
    init,
    registerWcc(name, source) {
      if (!runtime) runtime = new WccRuntime(new Map(), context, { allowJs });
      runtime.registry.set(name, parseWcc(source, name));
    },
    on(event, fn) {
      runtime?.on(event, fn);
    },
    print: appendLine,
    focus: () => inputEl.focus(),
  };
}
