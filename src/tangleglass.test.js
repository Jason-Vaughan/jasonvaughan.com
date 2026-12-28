import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { gridProjects } from "./data/projects";

const page = readFileSync("public/tangleglass/index.html", "utf8");
const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8"));

describe("TangleGlass coming-soon page", () => {
  it("offers nothing to download or buy yet", () => {
    expect(page).not.toMatch(/stripe\.com|github\.com|\.dmg|\.exe/i);
  });

  it("links its own files by full path, so it works with or without a trailing slash", () => {
    const files = [...page.matchAll(/(?:src|href)="(?!https?:|mailto:|data:)([^"]+)"/g)].map((m) => m[1]);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(file).toMatch(/^\/tangleglass\//);
      expect(existsSync(`public${file}`), file).toBe(true);
    }
  });

  it("takes over the old addresses", () => {
    expect(existsSync("public/notse")).toBe(false);
    const to = Object.fromEntries(redirects.map((r) => [r.source, r.destination]));
    // Vercel treats an address with a trailing slash as a different one, and the app links to "/notse/".
    for (const old of ["/notse", "/notse/(.*)"]) expect(to[old], old).toBe("/tangleglass");
    for (const old of ["/projects/notse", "/projects/notse/"]) expect(to[old], old).toBe("/projects/tangleglass");
    expect(gridProjects.find((p) => p.slug === "tangleglass").link).toBe("/tangleglass");
  });
});
