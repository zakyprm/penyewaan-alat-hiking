/** Reference images for the demo seed inventory. Uploaded product photos take precedence.
 * These are generated representative product photos, not photographs of store stock.
 * Keep this exact-name mapping so unrelated items never inherit the wrong photo.
 */
const samplePhotos = new Map<string, string>([
  ["tenda dome 2 orang", "/images/sample-gear/tenda-dome-2-orang.webp"],
  ["tenda dome 4 orang", "/images/sample-gear/tenda-dome-4-orang.webp"],
  ["tenda ultralight 1 orang", "/images/sample-gear/tenda-ultralight-1-orang.webp"],
  ["carrier 45 liter", "/images/sample-gear/carrier-45-liter.webp"],
  ["carrier 60 liter", "/images/sample-gear/carrier-60-liter.webp"],
  ["sleeping bag polar", "/images/sample-gear/sleeping-bag-polar.webp"],
  ["sleeping bag down -5°c", "/images/sample-gear/sleeping-bag-down-minus-5.webp"],
  ["kompor portable", "/images/sample-gear/kompor-portable.webp"],
  ["nesting set 2-3 orang", "/images/sample-gear/nesting-set.webp"],
  ["headlamp", "/images/sample-gear/headlamp.webp"],
  ["lampu tenda", "/images/sample-gear/lampu-tenda.webp"],
  ["trekking pole (sepasang)", "/images/sample-gear/trekking-pole.webp"],
  ["matras foam", "/images/sample-gear/matras-foam.webp"],
  ["sepatu hiking waterproof (ukuran 41)", "/images/sample-gear/sepatu-hiking-waterproof-41.webp"],
  ["sepatu hiking waterproof (ukuran 43)", "/images/sample-gear/sepatu-hiking-waterproof-43.webp"],
  ["kursi lipat camping", "/images/sample-gear/kursi-lipat-camping.webp"],
  ["hammock", "/images/sample-gear/hammock.webp"],
]);

export function sampleGearPhoto(name: string): string | undefined {
  return samplePhotos.get(name.trim().toLowerCase());
}
