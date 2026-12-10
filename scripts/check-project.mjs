import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const requiredFiles = [
  "api/generate.js",
  "api/multiview.js",
  "api/task.js",
  "api/upload.js",
  "api/health.js"
];

function checkJavaScript(path) {
  const result = spawnSync(process.execPath, ["--check", path], {
    cwd: root,
    encoding: "utf8"
  });
  if (result.status !== 0) {
    process.stderr.write(result.stderr || result.stdout || "JavaScript syntax check failed.\n");
    process.exit(result.status || 1);
  }
  console.log("✓ " + path);
}

const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const html = readFileSync(join(root, "index.html"), "utf8");
const vercel = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));

for (const file of requiredFiles) checkJavaScript(file);

const moduleScript = html.match(/<script\s+type=["']module["']\s*>([\s\S]*?)<\/script>/i);
if (!moduleScript) throw new Error("Could not find the inline 3D viewer module in index.html.");

const tempDir = mkdtempSync(join(tmpdir(), "free3d-syntax-"));
try {
  const tempModule = join(tempDir, "viewer.mjs");
  writeFileSync(tempModule, moduleScript[1], "utf8");
  const result = spawnSync(process.execPath, ["--check", tempModule], {
    cwd: root,
    encoding: "utf8"
  });
  if (result.status !== 0) {
    process.stderr.write(result.stderr || result.stdout || "Viewer module syntax check failed.\n");
    process.exit(result.status || 1);
  }
  console.log("✓ index.html inline Three.js module");
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

if (!packageJson.engines || !packageJson.engines.node || !packageJson.scripts.check) {
  throw new Error("package.json must declare Node.js support and the project check script.");
}
if (!vercel.functions || !vercel.functions["api/*.js"]) {
  throw new Error("vercel.json is missing the API function configuration.");
}
if (/TRIPO_API_KEY\s*=/.test(html)) {
  throw new Error("A provider API key must never appear in frontend HTML.");
}

console.log("Project configuration checks passed.");
