import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { gridProjects } from "./data/projects";

const SITE = "https://glass.tangleclaw.com/";
const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8"));

describe("TangleGlass addresses", () => {
  it("forwards its old addresses to its own site", () => {
    const to = Object.fromEntries(redirects.map((r) => [r.source, r.destination]));
    // Vercel treats an address with a trailing slash as a different one, and the app links to "/notse/".
    for (const old of ["/tangleglass", "/tangleglass/(.*)", "/notse", "/notse/(.*)"]) expect(to[old], old).toBe(SITE);
    for (const name of ["notse", "tangleglass"]) for (const end of ["", "/"]) expect(to[`/projects/${name}${end}`], name + end).toBe(SITE);
  });

  it("keeps no second copy of the page, and links the project card to the site", () => {
    for (const old of ["public/notse", "public/tangleglass"]) expect(existsSync(old), old).toBe(false);
    expect(gridProjects.find((p) => p.slug === "tangleglass").link).toBe(SITE);
  });

  it("no longer uses the old name where visitors or the chat assistant can see it", () => {
    for (const file of ["public/openai/index.html", "public/chat-context.json", "content/embeddings.json", "public/sitemap.xml", "src/data/projects.js"]) {
      expect(readFileSync(file, "utf8"), file).not.toMatch(/notse/i);
    }
  });
});
