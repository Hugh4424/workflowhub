// ORACLE-PHASE-READINESS — P7/T018 就绪探针必须有真输出。
//
// 目标断言（RED）：一条 `test -r README.md` 探针、exit 0、`output_ref` 指向
// 0 字节文件，改前读取侧只 `existsSync` 就判 `resolved`（退 0 放行）；改后必须
// 给 `readiness.empty-output`。判据读输出内容（非空白字节），不是命令名黑名单，
// 也不是只查文件存在；缺 `output_sha256` 另给 `readiness.missing-digest`。
import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { readinessEvidenceStatus } from "../../tools/cli/run-checks.mjs";

function taskRoot(files = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "p7-readiness-")));
  const record = join(root, "quality/tests");
  mkdirSync(record, { recursive: true });
  for (const [ref, body] of Object.entries(files)) {
    const path = join(root, ref);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, body);
  }
  return { root, record, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

const sha256 = (text) => createHash("sha256").update(Buffer.from(text, "utf8")).digest("hex");
const digest = sha256("real probe output\n");
const probeOf = (outputRef, sha256 = digest) => ({
  probe: "test -r README.md", expected: "0", exit_code: 0, status: "pass",
  output_ref: outputRef, ...(sha256 === null ? {} : { output_sha256: sha256 }), output_bytes: 0,
});

describe("ORACLE-PHASE-READINESS probe output", () => {
  it("refuses a zero-byte probe output instead of passing on existence (V3-1, V3-4)", () => {
    const fixture = taskRoot({ "quality/tests/readiness-empty.output": "" });
    try {
      const outputRef = join(fixture.root, "quality/tests/readiness-empty.output");
      const status = readinessEvidenceStatus("quality/tests/readiness-empty.output", {
        recordRoot: fixture.root, probe: probeOf(outputRef),
      });
      expect(status.status).toBe("empty-output");
      expect(status.problem).toContain("readiness.empty-output");
    } finally { fixture.cleanup(); }
  });

  it("refuses an output that holds only whitespace", () => {
    const fixture = taskRoot({ "quality/tests/readiness-blank.output": "  \n\t\n" });
    try {
      const outputRef = join(fixture.root, "quality/tests/readiness-blank.output");
      const status = readinessEvidenceStatus("quality/tests/readiness-blank.output", {
        recordRoot: fixture.root, probe: probeOf(outputRef),
      });
      expect(status.status).toBe("empty-output");
    } finally { fixture.cleanup(); }
  });

  it("names a missing output digest instead of treating the output as evidence (V3-6)", () => {
    const fixture = taskRoot({ "quality/tests/readiness-good.output": "/private/tmp/repo\n" });
    try {
      const outputRef = join(fixture.root, "quality/tests/readiness-good.output");
      const status = readinessEvidenceStatus("quality/tests/readiness-good.output", {
        recordRoot: fixture.root, probe: probeOf(outputRef, null),
      });
      expect(status.status).toBe("missing-digest");
      expect(status.problem).toContain("readiness.missing-digest");
    } finally { fixture.cleanup(); }
  });

  it("passes a probe with a readable, non-blank output and its digest (V3-3)", () => {
    const fixture = taskRoot({ "quality/tests/readiness-good.output": "/private/tmp/repo\n" });
    try {
      const outputRef = join(fixture.root, "quality/tests/readiness-good.output");
      const body = readFileSync(outputRef);
      const status = readinessEvidenceStatus("quality/tests/readiness-good.output", {
        recordRoot: fixture.root, probe: probeOf(outputRef, createHash("sha256").update(body).digest("hex")),
      });
      expect(status.status).toBe("resolved");
    } finally { fixture.cleanup(); }
  });
});
