import { describe, expect, it } from "vitest";
import { test } from "../src/index.ts";

describe("@unmilley/get-website-favicon", () => {
  it("pass", () => {
    expect(test()).toBe("works!");
  });
});
