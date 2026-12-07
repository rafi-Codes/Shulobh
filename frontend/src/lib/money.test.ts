import { describe, expect, it } from "vitest";
import { formatTaka, toPaisa } from "@/lib/money";

describe("paisa money helpers", () => {
  it("rounds taka to the nearest paisa", () => {
    expect(toPaisa(10.125)).toBe(1013);
    expect(toPaisa(10.124)).toBe(1012);
  });

  it("formats whole taka and paisa with optional Bangla numerals", () => {
    expect(formatTaka(166000, "en")).toBe("৳ 1,660");
    expect(formatTaka(166050, "en")).toBe("৳ 1,660.50");
    expect(formatTaka(166050, "en", { banglaNumerals: true })).toBe("৳ ১,৬৬০.৫০");
  });

  it("rejects values that cannot represent a valid amount", () => {
    expect(() => toPaisa(Number.NaN)).toThrow(RangeError);
    expect(() => toPaisa(Number.MAX_SAFE_INTEGER)).toThrow(RangeError);
    expect(() => formatTaka(1.5)).toThrow(RangeError);
  });
});
