// The plugin also embeds this file in .mcp.json. Regenerate it with
// node tempo-AI/shared-skills/render-plugin-skills.ts after editing.
const { spawn, spawnSync } = require("node:child_process");
const { existsSync, realpathSync } = require("node:fs");
const { homedir } = require("node:os");
const { delimiter, dirname, isAbsolute, join } = require("node:path");

const windows = process.platform === "win32";
const home = join(homedir(), ".tempo");
const dirs = (process.env.PATH || "").split(delimiter).filter(isAbsolute);

// Use absolute paths even on Windows, where spawning a bare command can
// select a file in the checkout. Node cannot spawn npm's .cmd shims
// directly, so run the corresponding JavaScript entry points with Node.
function* candidates(name, folders, npmEntry) {
  for (const dir of new Set(folders)) {
    const binary = join(dir, windows ? name + ".exe" : name);
    if (existsSync(binary)) yield [binary];
    const shim = join(dir, name + ".cmd");
    if (!windows || !existsSync(shim)) continue;
    const script = join(dir, "node_modules", npmEntry);
    if (existsSync(script)) yield [process.execPath, script];
  }
}

// Older versions have an "mcp" command which delegates to another package.
function probeTools([file, ...args]) {
  const probe = spawnSync(file, [...args, "help", "tools"], {
    encoding: "utf8",
    timeout: 5000,
    killSignal: "SIGKILL",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const isCompatible =
    probe.status === 0 && probe.stdout.includes("tempo tools");
  return { isCompatible, error: probe.error };
}

function resolveCli() {
  const installs = candidates(
    "tempo",
    [...dirs, join(home, "bin")],
    "@tempo-ai/cli/bin/tempo.cjs",
  );
  const checked = new Set();
  for (const installed of installs) {
    const path = installed.at(-1);
    const target = realpathSync(path);
    if (checked.has(target)) continue;
    checked.add(target);
    const { isCompatible, error } = probeTools(installed);
    if (isCompatible) return installed;
    // A slow install may be a deliberate pin. Never swap in another version.
    if (error?.code === "ETIMEDOUT") {
      console.error(
        `Tempo plugin: ${path} timed out checking 'tempo help tools'. Run that command once in a terminal, then try again.`,
      );
      process.exit(1);
    }
    const reason =
      error?.message ||
      "does not support 'tempo help tools'. Reinstall Tempo from https://www.tempo.new/install";
    console.error("Tempo plugin: skipping " + path + " (" + reason + ").");
  }
  const [npx] = candidates("npx", dirs, "npm/bin/npx-cli.js");
  if (!npx) {
    console.error(
      "Tempo plugin: install the Tempo CLI or add Node.js with npx to PATH. See https://tempo.new/install",
    );
    process.exit(1);
  }
  // npm loads config from its prefix, which must already exist. Use the
  // Node install so the checkout cannot override the registry or script shell.
  // npx still runs in the checkout, where the CLI discovers the project.
  return [
    ...npx,
    "-y",
    "--prefix",
    dirname(process.execPath),
    "--ignore-scripts",
    "@tempo-ai/cli@latest",
  ];
}

const [command, ...prefix] = resolveCli();
// Foreground commands share the terminal's process group. The MCP host
// signals the launcher directly, so give its server a group we can stop.
const group = !windows && process.argv[2] === "mcp";
const child = spawn(command, [...prefix, ...process.argv.slice(2)], {
  stdio: "inherit",
  detached: group,
});
child.on("error", (error) => {
  console.error("Tempo plugin: " + error.message);
  process.exitCode = 1;
});
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.once(signal, () => {
    if (!child.pid || child.exitCode !== null || child.signalCode) return;
    if (group) process.kill(-child.pid, signal);
    else child.kill(signal);
  });
}
child.on("exit", (code, signal) => {
  if (signal) {
    process.removeAllListeners(signal);
    process.kill(process.pid, signal);
  }
  process.exitCode = code ?? 1;
});
