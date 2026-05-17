/**
 * Workaround: Expo CLI on some Node versions (e.g. 22) can throw
 * "Body is unusable: Body has already been read" when validating
 * dependencies (cached fetch + response.json). Disabling API cache avoids it.
 * @see https://docs.expo.dev/more/expo-cli/#environment-variables
 */
process.env.EXPO_NO_CACHE = "1";

const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const expoCli = path.join(__dirname, "..", "node_modules", "expo", "bin", "cli");
if (!fs.existsSync(expoCli)) {
  console.error("Expo CLI not found at", expoCli, "- run npm install.");
  process.exit(1);
}

const extra = process.argv.slice(2);
// Do not pass -c by default: "Bundler cache is empty" runs every time and slows startup.
// Clear Metro cache when needed: npm start -- -c
const result = spawnSync(
  process.execPath,
  ["--max-old-space-size=4096", expoCli, "start", ...extra],
  { stdio: "inherit", shell: false }
);

if (result.error) throw result.error;
process.exit(result.status === null ? 1 : result.status);
