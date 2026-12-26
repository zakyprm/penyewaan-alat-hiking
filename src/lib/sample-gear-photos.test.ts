import { describe, expect, it } from "vitest";
import { sampleGearPhoto } from "./sample-gear-photos";

describe("sampleGearPhoto", () => {
  it.each([
    ["Tenda Dome 2 Orang", "/images/sample-gear/tenda-dome-2-orang.webp"],
    ["Tenda Dome 4 Orang", "/images/sample-gear/tenda-dome-4-orang.webp"],
    ["Tenda Ultralight 1 Orang", "/images/sample-gear/tenda-ultralight-1-orang.webp"],
    ["Carrier 45 Liter", "/images/sample-gear/carrier-45-liter.webp"],
    ["Carrier 60 Liter", "/images/sample-gear/carrier-60-liter.webp"],
    ["Sleeping Bag Polar", "/images/sample-gear/sleeping-bag-polar.webp"],
    ["Sleeping Bag Down -5°C", "/images/sample-gear/sleeping-bag-down-minus-5.webp"],
    ["Kompor Portable", "/images/sample-gear/kompor-portable.webp"],
    ["Nesting Set 2-3 Orang", "/images/sample-gear/nesting-set.webp"],
    ["Headlamp", "/images/sample-gear/headlamp.webp"],
    ["Lampu Tenda", "/images/sample-gear/lampu-tenda.webp"],
    ["Trekking Pole (Sepasang)", "/images/sample-gear/trekking-pole.webp"],
    ["Matras Foam", "/images/sample-gear/matras-foam.webp"],
    ["Sepatu Hiking Waterproof (Ukuran 41)", "/images/sample-gear/sepatu-hiking-waterproof-41.webp"],
    ["Sepatu Hiking Waterproof (Ukuran 43)", "/images/sample-gear/sepatu-hiking-waterproof-43.webp"],
    ["Kursi Lipat Camping", "/images/sample-gear/kursi-lipat-camping.webp"],
    ["Hammock", "/images/sample-gear/hammock.webp"],
  ])("maps %s to its own reference photo", (name, path) => {
    expect(sampleGearPhoto(name)).toBe(path);
  });
  it("does not replace unrelated product names with a category photo", () => {
    expect(sampleGearPhoto("Tenda baru")).toBeUndefined();
    expect(sampleGearPhoto("Lampu senter")).toBeUndefined();
  });
});
