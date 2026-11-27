const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { analyzeProject, formatText, hasRunInstructions, hasCheckScript, looksLikeSecretValue } = require("../src/analyzer");

const sample = path.join(__dirname, "..", "examples", "sample-project");

function tempProject(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "repodoctor-test-"));
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, name), content);
  }
  return dir;
}

describe("analyzeProject on examples/sample-project", () => {
  it("scores 56/100, needs polish, with the expected checks", () => {
    const report = analyzeProject(sample);
    assert.equal(report.score, 56);
    assert.equal(report.status, "needs polish");
    const checks = Object.fromEntries(report.checks.map(check => [check.name, check.ok]));
    assert.deepEqual(checks, {
      "Git repository": false,
      "README": true,
      "Run instructions": true,
      "Screenshots": false,
      "License": false,
      "Git ignore": true,
      "Project metadata": true,
      "Check script": false,
      "No obvious secrets": true
    });
    assert.equal(report.suggestions.length, 4);
    assert.equal(report.secretHits.length, 0);
  });
});

describe("hasRunInstructions", () => {
  it("a README that says there is nothing to run does not pass", () => {
    assert.equal(hasRunInstructions("# Demo\n\nNo need to run anything, just read the code.\n"), false);
  });

  it("a Run heading with a code block passes", () => {
    assert.equal(hasRunInstructions("# Demo\n\n## Run\n\n```bash\nnode index.js\n```\n"), true);
  });

  it("a Run heading without a code block does not pass", () => {
    assert.equal(hasRunInstructions("# Demo\n\n## Run\n\nJust open it.\n"), false);
  });
});

describe("hasCheckScript", () => {
  it("needs a non-empty check or test script", () => {
    assert.equal(hasCheckScript({}), false);
    assert.equal(hasCheckScript({ start: "node index.js" }), false);
    assert.equal(hasCheckScript({ check: "   " }), false);
    assert.equal(hasCheckScript({ check: "node --check index.js" }), true);
    assert.equal(hasCheckScript({ test: "node --test tests/" }), true);
  });
});

describe("secrets", () => {
  it("ignores .env.example and placeholders", () => {
    const dir = tempProject({
      ".env.example": "password = \"supersecretpassword123\"\n",
      "config.js": "const password = \"change-me-please-123\";\n"
    });
    assert.deepEqual(analyzeProject(dir).secretHits, []);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("flags a real .env file and a real-looking token", () => {
    const dir = tempProject({
      ".env": "API_KEY=abc123\n",
      "config.js": "const api_key = \"aB3dE5gH7jK9mN2pQ4rS6tU8v\";\n"
    });
    const hits = analyzeProject(dir).secretHits;
    assert.equal(hits.length, 2);
    assert.ok(hits.some(hit => hit.file === ".env" && hit.reason === "environment file"));
    assert.ok(hits.some(hit => hit.file === "config.js"));
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("looksLikeSecretValue rejects short and placeholder values", () => {
    assert.equal(looksLikeSecretValue("secreto123"), false);
    assert.equal(looksLikeSecretValue("change-me"), false);
    assert.equal(looksLikeSecretValue("AKIAIOSFODNN7EXAMPLE"), false);
    assert.equal(looksLikeSecretValue("aB3dE5gH7jK9mN2pQ4rS6tU8v"), true);
  });
});

describe("formatText", () => {
  it("says all checks passed when there is nothing to fix", () => {
    const report = {
      root: "/tmp/x",
      score: 100,
      status: "excellent",
      checks: Array.from({ length: 9 }, (_, i) => ({ name: `check ${i + 1}`, ok: true })),
      secretHits: [],
      suggestions: []
    };
    const text = formatText(report);
    assert.match(text, /All 9 checks passed\./);
    assert.ok(!text.includes("Keep building"));
  });
});
