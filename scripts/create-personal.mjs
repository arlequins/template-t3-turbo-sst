import { mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = join(root, "starters", "personal");

function inside(parent, child) {
  const path = relative(parent, child);
  return path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}

export function parsePersonal(args) {
  const options = {};
  const seen = new Set();
  for (let i = 0; i < args.length; i++) {
    const flag = args[i];
    if (flag === "--") continue;
    if (seen.has(flag)) throw new Error("Duplicate option");
    seen.add(flag);
    if (flag === "--dry-run") {
      options.preview = true;
      continue;
    }
    if (!["--name", "--scope", "--display-name", "--parent"].includes(flag))
      throw new Error("Unknown option");
    const value = args[++i];
    if (!value || value.startsWith("--"))
      throw new Error("Missing option value");
    options[flag.slice(2)] = value;
  }
  const name = options.name ?? "";
  if (
    !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name) ||
    name.length > 48 ||
    /^(con|prn|aux|nul|com\d|lpt\d|node_modules)$/i.test(name)
  )
    throw new Error("Choose a short lowercase project slug");
  const scope = options.scope ?? `@${name}`;
  if (
    !/^@[a-z][a-z0-9-]{0,47}$/.test(scope) ||
    [
      "@trpc",
      "@types",
      "@hono",
      "@tanstack",
      "@tailwindcss",
      "@biomejs",
      "@starter",
    ].includes(scope)
  )
    throw new Error("Use a distinct npm scope such as @team");
  const brand = (
    options["display-name"] ??
    name
      .split("-")
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(" ")
  ).trim();
  if (!brand || brand.length > 64 || /\p{Cc}/u.test(brand))
    throw new Error("Choose a display name of 1 to 64 characters");
  return {
    name,
    scope,
    brand,
    parent: options.parent ?? resolve(root, ".."),
    preview: options.preview ?? false,
  };
}

export async function createPersonal(args) {
  const { name, scope, brand, parent, preview } = parsePersonal(args);
  const output = join(await realpath(parent), name);
  if (inside(await realpath(root), output))
    throw new Error("Choose a directory outside the source workspace");
  const manifest = JSON.parse(
    await readFile(join(root, "scripts", "personal-files.json"), "utf8"),
  );
  const entries = [];
  for (const file of manifest) {
    const base = [
      "LICENSE",
      "NOTICE",
      ".nvmrc",
      ".gitattributes",
      "scripts/check-architecture.mjs",
    ].includes(file)
      ? root
      : source;
    const path = join(base, file);
    if (
      !inside(base, path) ||
      !inside(base, await realpath(path)) ||
      file
        .split("/")
        .some(
          (x) => x.startsWith(".env") || x === "node_modules" || x === ".git",
        )
    )
      throw new Error("Unsafe template file");
    let text = (await readFile(path, "utf8"))
      .replaceAll("\r\n", "\n")
      .replaceAll("@starter/", `${scope}/`);
    if (file === "package.json") {
      const pkg = JSON.parse(text);
      pkg.name = name;
      text = `${JSON.stringify(pkg, null, 2)}\n`;
    }
    if (file === "biome.json") {
      text = text.replace('"root": false', '"root": true');
    }
    if (file === "apps/web/src/shared/brand.ts")
      text = `export const brand = ${JSON.stringify(brand)};\n`;
    entries.push([file, text]);
  }
  if (!preview) {
    await mkdir(output);
    for (const [file, text] of entries) {
      const dest = join(output, file);
      await mkdir(dirname(dest), { recursive: true });
      await writeFile(dest, text, { flag: "wx" });
    }
  }
  return { output, preview, count: entries.length };
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const { output, preview, count } = await createPersonal(
      process.argv.slice(2),
    );
    console.log(preview ? "Preview" : "Created", output, "·", count, "files");
    if (!preview)
      console.log(
        "Enter the new folder and run pnpm install --frozen-lockfile, then pnpm dev.",
      );
  } catch (error) {
    console.error(
      error.code === "EEXIST"
        ? "Destination exists. Nothing was replaced."
        : error.message,
    );
    process.exitCode = 1;
  }
}
