import { describe, expect, it } from "vitest";

import { keyAt, parseKey, planForDay, TOTAL_VERSES } from "@/lib/plan";
import { completedDates, currentStreak, longestStreak } from "@/lib/progress";

describe("daily plan", () => {
  it("gives three consecutive verses per day, starting at 1:1", () => {
    expect(planForDay(0)).toEqual(["1:1", "1:2", "1:3"]);
    expect(planForDay(2)).toEqual(["1:7", "2:1", "2:2"]);
  });
  it("covers the whole Quran and rejects verses that don't exist", () => {
    expect(TOTAL_VERSES).toBe(6236);
    expect(keyAt(TOTAL_VERSES - 1)).toBe("114:6");
    expect(parseKey("2:255")).toEqual({ surah: 2, ayah: 255 });
    expect(parseKey("1:8")).toBeNull();
    expect(parseKey("115:1")).toBeNull();
  });
});

describe("daily completion and streak", () => {
  const studied = {
    "1:1": "2026-12-18", "1:2": "2026-12-18", "1:3": "2026-12-18",
    "1:4": "2026-12-19", "1:5": "2026-12-19", "1:6": "2026-12-19",
    "1:7": "2026-12-20", "2:1": "2026-12-20",
  };
  it("counts a day only with at least three verses studied", () => {
    expect([...completedDates(studied)].sort()).toEqual(["2026-12-18", "2026-12-19"]);
  });
  it("keeps the streak while today is still open, and breaks it after a missed day", () => {
    const done = completedDates(studied);
    expect(currentStreak(done, "2026-12-20")).toBe(2);
    expect(currentStreak(done, "2026-12-21")).toBe(0);
    expect(longestStreak(done)).toBe(2);
  });
});
