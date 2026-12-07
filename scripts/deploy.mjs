import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
if (
  new Set(args).size !== args.length ||
  args.some((arg) => arg !== "--preview" && arg !== "--dry-run")
) {
  throw new Error("Usage: node scripts/deploy.mjs [--preview] [--dry-run]");
}
const dryRun = args.includes("--dry-run");
const preview = args.includes("--preview");

// Local validation may use Astro's localhost default; publication needs its final origin.
if (!dryRun || process.env.SITE_URL) {
  let site;
  try {
    site = new URL(process.env.SITE_URL);
  } catch {
    throw new Error(
      "Set SITE_URL to the public HTTPS origin before deployment.",
    );
  }
  if (
    site.protocol !== "https:" ||
    site.username ||
    site.password ||
    site.search ||
    site.hash ||
    site.pathname !== "/" ||
    ["localhost", "0.0.0.0", "[::1]"].includes(site.hostname) ||
    site.hostname.startsWith("127.") ||
    site.hostname.endsWith(".localhost") ||
    site.hostname.endsWith(".local")
  ) {
    throw new Error("SITE_URL must be a public HTTPS origin without a path.");
  }
  process.env.SITE_URL = site.origin;
}

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
function run(command, commandArgs) {
  const result = spawnSync(command, commandArgs, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// The deployment build always uses reviewed issues committed to this checkout.
process.env.JOURNEY_ISSUES_DIR = "issues";

// Rebuild for this origin so stale localhost canonicals and Feed IDs cannot be uploaded.
run("npm", ["run", "check"]);
run("npm", ["run", "build"]);
run(process.execPath, [
  fileURLToPath(new URL("../node_modules/cf/bin/cf", import.meta.url)),
  ...(preview ? ["previews", "deploy"] : ["deploy"]),
  "./dist",
  ...(dryRun ? ["--dry-run"] : []),
]);
