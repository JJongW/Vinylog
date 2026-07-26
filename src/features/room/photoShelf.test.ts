import { describe, it, expect } from "vitest";
import { stageShelfLps } from "./PhotoShelf";

const mk = (n: number) => Array.from({ length: n }, (_, i) => ({ id: "id" + i }) as any);

describe("stageShelfLps", () => {
  it("max개까지만, 순서 보존", () => {
    const out = stageShelfLps(mk(50), 30);
    expect(out.length).toBe(30);
    expect(out[0].id).toBe("id0");
  });
  it("적으면 그대로", () => {
    expect(stageShelfLps(mk(5), 30).length).toBe(5);
  });
});
