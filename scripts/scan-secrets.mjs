import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const staged = process.argv.includes("--staged");
const command = staged
  ? ["diff", "--cached", "--name-only", "--diff-filter=ACM"]
  : ["diff", "--name-only", "--diff-filter=ACM"];
const trackedFiles = execFileSync("git", command, { encoding: "utf8" })
  .split(/\r?\n/)
  .filter(Boolean);
const untrackedFiles = staged
  ? []
  : execFileSync("git", ["ls-files", "--others", "--exclude-standard"], {
      encoding: "utf8",
    })
      .split(/\r?\n/)
      .filter(Boolean);
const files = [...new Set([...trackedFiles, ...untrackedFiles])];
const secretPattern =
  /(sk_(?:live|test)_[A-Za-z0-9]{16,}|service_role\s*[:=]\s*["']?(?!\$|\{|<)[A-Za-z0-9_-]{24,}|(?:UPSTASH_REDIS_REST_TOKEN|CLERK_SECRET_KEY)\s*=\s*(?!\$|\{|<)[A-Za-z0-9_-]{24,})/i;
const forbiddenFiles = files.filter(
  (file) =>
    !/(^|[\\/])\.env\.example$/.test(file) &&
    /(^|[\\/])\.env(?:\.|$)|(^|[\\/])\.mcp\.json$|(^|[\\/])env vars\.txt$|context-files[\\/]keys\.(txt|json)$/.test(
      file,
    ),
);
const candidates = files.filter(
  (file) =>
    /(^|[\\/])\.env\.example$|\.(?:ts|tsx|js|mjs|json|yaml|yml|sql|txt|ps1|sh)$/.test(
      file,
    ) && !/(^|[\\/])tests?[\\/]|scan-secrets\.mjs$/.test(file),
);
let leaked = [];
for (const file of candidates) {
  const content =
    staged && trackedFiles.includes(file)
      ? execFileSync("git", ["show", `:${file}`], {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"],
        })
      : readFileSync(file, "utf8");
  if (secretPattern.test(content)) leaked.push(file);
}
if (forbiddenFiles.length || leaked.length) {
  console.error(
    `Secret scan failed. Forbidden files: ${forbiddenFiles.join(", ") || "none"}. Content matches: ${leaked.join(", ") || "none"}.`,
  );
  process.exit(1);
}
console.log(`Secret scan passed for ${files.length} tracked file(s).`);
