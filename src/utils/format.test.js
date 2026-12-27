import { describe, test, expect, afterEach } from "vitest";
import { formatBigNumber, formatCalendarDate, formatDelta } from "./format.js";

describe("formatBigNumber", () => {
  test("formats sub-1k integers with toLocaleString (no suffix)", () => {
    expect(formatBigNumber(0)).toBe("0");
    expect(formatBigNumber(1)).toBe("1");
    expect(formatBigNumber(42)).toBe("42");
    expect(formatBigNumber(999)).toBe("999");
  });

  test("formats 1K-100K with one decimal so small changes are visible", () => {
    expect(formatBigNumber(1000)).toBe("1.0K+");
    expect(formatBigNumber(2_809)).toBe("2.8K+");
    expect(formatBigNumber(5_869)).toBe("5.9K+");
    expect(formatBigNumber(9_999)).toBe("10.0K+");
    expect(formatBigNumber(94_963)).toBe("95.0K+");
    expect(formatBigNumber(99_999)).toBe("100.0K+");
  });

  test("formats 100K-1M with whole K (already 3 sig figs)", () => {
    expect(formatBigNumber(100_000)).toBe("100K+");
    expect(formatBigNumber(330_000)).toBe("330K+");
    expect(formatBigNumber(398_650)).toBe("398K+");
    expect(formatBigNumber(999_999)).toBe("999K+");
  });

  test("formats millions with M+ suffix and one decimal", () => {
    expect(formatBigNumber(1_000_000)).toBe("1.0M+");
    expect(formatBigNumber(1_500_000)).toBe("1.5M+");
    expect(formatBigNumber(9_300_000)).toBe("9.3M+");
  });

  test("formats billions with B+ suffix and two decimals", () => {
    // 2 decimals at B-scale so M-scale additions (e.g. AI Tokens local
    // inference adding ~14M to a 9.3B baseline) actually move the
    // displayed digit instead of being absorbed by rounding.
    expect(formatBigNumber(1_000_000_000)).toBe("1.00B+");
    expect(formatBigNumber(9_300_000_000)).toBe("9.30B+");
    expect(formatBigNumber(9_314_000_000)).toBe("9.31B+");
    expect(formatBigNumber(12_500_000_000)).toBe("12.50B+");
  });

  test("boundary values cross to the next suffix tier", () => {
    expect(formatBigNumber(999)).toBe("999");
    expect(formatBigNumber(1000)).toBe("1.0K+");
    expect(formatBigNumber(99_999)).toBe("100.0K+");
    expect(formatBigNumber(100_000)).toBe("100K+");
    expect(formatBigNumber(999_999)).toBe("999K+");
    expect(formatBigNumber(1_000_000)).toBe("1.0M+");
    expect(formatBigNumber(1_000_000_000)).toBe("1.00B+");
  });
});

describe("formatDelta", () => {
  test("zero renders as ±0", () => {
    expect(formatDelta(0)).toBe("±0");
  });

  test("positive deltas use + prefix", () => {
    expect(formatDelta(1)).toBe("+1");
    expect(formatDelta(42)).toBe("+42");
    expect(formatDelta(999)).toBe("+999");
  });

  test("negative deltas use unicode minus", () => {
    expect(formatDelta(-1)).toBe("−1");
    expect(formatDelta(-42)).toBe("−42");
  });

  test("K/M abbreviation for large deltas", () => {
    expect(formatDelta(1_000)).toBe("+1.0K");
    expect(formatDelta(36_000)).toBe("+36.0K");
    expect(formatDelta(100_000)).toBe("+100K");
    expect(formatDelta(1_500_000)).toBe("+1.5M");
    expect(formatDelta(-2_500)).toBe("−2.5K");
  });

  test("B abbreviation for billions-scale deltas (AI Tokens)", () => {
    expect(formatDelta(6_191_876_497)).toBe("+6.19B");
    expect(formatDelta(1_000_000_000)).toBe("+1.00B");
    expect(formatDelta(-2_500_000_000)).toBe("−2.50B");
  });
});

describe("formatCalendarDate", () => {
  const originalTz = process.env.TZ;
  afterEach(() => {
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  });

  test.each(["America/Los_Angeles", "America/Mexico_City", "UTC", "Asia/Tokyo"])(
    "shows the written day to a visitor in %s",
    (tz) => {
      process.env.TZ = tz;
      expect(formatCalendarDate("2026-12-27")).toBe("Dec 27, 2026");
      expect(formatCalendarDate("2026-09-05")).toBe("Sep 5, 2026");
    },
  );

  test("returns null for a missing or unreadable date", () => {
    expect(formatCalendarDate(undefined)).toBeNull();
    expect(formatCalendarDate("")).toBeNull();
    expect(formatCalendarDate("soon")).toBeNull();
  });
});
