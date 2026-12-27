import assert from "node:assert/strict";
import { access, mkdtempDisposable, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createPersonal, parsePersonal } from "./create-personal.mjs";

test("rejects ambiguous names, flags and reserved scopes", () => {
  for (const bad of [
    "../new",
    "UP",
    "con",
    "project/child",
    "app.",
    "-x",
    "a--b",
    "",
  ])
    assert.throws(() => parsePersonal(["--name", bad]));
  for (const extra of [
    ["--name", "next"],
    ["--scope", "@trpc"],
    ["--force"],
    ["--scope", "oops"],
    ["--display-name", "x\ny"],
  ])
    assert.throws(() => parsePersonal(["--name", "desk", ...extra]));
});
test("a dry run does not write and a second create never overwrites", async () => {
  const temp = await mkdtempDisposable(join(tmpdir(), "t3-check-"));
  try {
    const args = [
      "--parent",
      temp.path,
      "--name",
      "test-desk",
      "--scope",
      "@team",
      "--display-name",
      '메모 "今日"',
    ];
    const preview = await createPersonal([...args, "--dry-run"]);
    await assert.rejects(access(preview.output), { code: "ENOENT" });
    const { output, count } = await createPersonal(args);
    assert.equal(count, preview.count);
    const read = (file) => readFile(join(output, file), "utf8");
    assert.equal(JSON.parse(await read("package.json")).name, "test-desk");
    assert.match(await read("apps/web/src/shared/brand.ts"), /메모/);
    assert.match(await read("apps/api/src/app.ts"), /@team\/trpc/);
    assert.doesNotMatch(await read("pnpm-lock.yaml"), /@starter\//);
    for (const name of [
      ".env",
      ".git",
      "node_modules",
      "apps/batch",
      "apps/blog",
      "sst.config.ts",
    ])
      await assert.rejects(access(join(output, name)), { code: "ENOENT" });
    const before = await read("package.json");
    await assert.rejects(createPersonal(args), { code: "EEXIST" });
    assert.equal(await read("package.json"), before);
  } finally {
    await temp.remove();
  }
});
