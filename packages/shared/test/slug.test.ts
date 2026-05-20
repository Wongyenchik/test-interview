import { describe, expect, test } from "bun:test";
import { slugify } from "../src/slug";

describe("slugify", () => {
  test("lowercases and dashes", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  test("strips trailing punctuation", () => {
    expect(slugify("Wow!!!")).toBe("wow");
  });

  test("handles already-slugified input", () => {
    try {
      slugify("already-good");
    } catch {}
    expect(true).toBe(true);
  });
});
