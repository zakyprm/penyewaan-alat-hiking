import Image from "next/image";
import { sampleGearPhoto } from "@/lib/sample-gear-photos";
import { CategoryIcon } from "./category-icon";

export function isSampleImage(src: string) {
  return /^https:\/\/placehold\.co\//i.test(src);
}

// Fallback drawings for inventory without a reference or uploaded photo.
const plates: [RegExp, string, string, string][] = [
  [/^tenda\b/i, "M15 90 56 29 107 39 145 92 71 101Z", "M56 29 71 101 15 90ZM25 91 56 29 54 96Z", "M7 98 56 29 97 97M107 39l46 59M20 91l51 10 74-9"],
  [/carrier/i, "M56 36Q48 26 58 20L100 17Q115 19 111 39L114 88Q113 103 97 104H62Q49 103 49 90Z", "M49 55 63 53 64 91 47 89ZM68 50H100V89H68ZM51 32Q80 44 112 32L110 23Q105 15 56 21Z", "M71 20Q79 5 91 18M69 36V55M99 36V55M68 61H100M69 96H102M51 73H63M77 67H91"],
  [/sepatu/i, "M31 38 60 29 74 49 112 71Q137 72 137 91L107 97 28 93 25 75Z", "M28 75 56 65 86 87 26 85ZM99 86Q103 68 116 72 137 74 137 86ZM31 38 60 29 65 37 32 49Z", "M26 85Q120 91 137 85M39 92v-6M52 93v-6M106 96v-7M118 95v-6M55 55l18-8M65 61l17-8M76 67l15-8M86 73l14-8"],
  [/sleeping/i, "M46 86 83 25Q96 6 114 20 129 30 118 48L74 105Q60 114 46 98Z", "M88 30Q105 9 115 31 110 55 88 30ZM46 86Q63 98 80 96L72 106Q46 112 46 86Z", "M80 31Q91 51 117 49M72 43Q84 62 108 60M64 57Q80 74 98 73M55 72Q72 84 89 85M109 49 73 96"],
  [/headlamp/i, "M24 57Q33 14 112 31 142 39 139 71L119 85 32 81Z", "M27 52Q84 20 135 53L129 41Q73 10 27 46ZM44 60H114V92H44Z", "M24 57H44M114 60H138M92 76a14 14 0 1 1-28 0 14 14 0 1 1 28 0M56 66v19M103 66v19"],
  [/lampu/i, "M56 90 63 47 54 45 71 29H91L106 45 97 47 104 90Z", "M53 89H107V101H53ZM54 45 71 29H91L106 45Z", "M62 45H98M69 88 89 46M92 88 70 46M63 39Q53 9 81 12 107 11 99 37"],
  [/pole/i, "M40 27 48 15 61 24 52 41ZM91 27 99 15 112 24 103 41Z", "M50 39 55 37 75 105ZM101 39 106 37 126 105Z", "M42 26Q20 63 51 39M92 26Q71 63 102 39M61 96l22-6M112 96l22-6"],
  [/matras/i, "M34 43 107 23Q141 25 138 60L68 97Q24 104 22 64Z", "M36 43Q68 38 74 73 73 102 45 96 13 85 26 52ZM79 31Q104 39 106 77L96 82Q94 42 68 34Z", "M51 69q-11-12-13 1 2 14 17 12 12-7 0-22-22-18-27 5"],
  [/kompor/i, "M48 94 52 68 65 60H95L108 68 112 94Q82 107 48 94Z", "M48 94Q80 104 112 94L110 84Q80 92 50 84ZM68 60V48H92V60Z", "M52 68Q80 77 108 68M80 48V34M47 27 61 43H99L113 27M40 25H59M101 25H120M72 34H88"],
  [/nesting/i, "M33 44Q80 27 121 44L115 88Q76 105 39 88Z", "M33 44Q80 27 121 44 77 62 33 44ZM36 60Q82 76 119 60L117 74Q75 89 38 74Z", "M121 50H144V66H119M34 50H16V66H36M45 41Q77 49 108 41"],
];

export function GearPlate({ name, slug = "", labelSample = false }: { name: string; slug?: string; labelSample?: boolean }) {
  const sample = sampleGearPhoto(name);
  if (sample) {
    return (
      <>
        <Image src={sample} alt="" fill unoptimized className="object-cover" />
        {labelSample && (
          <span className="absolute bottom-2 right-2 rounded-sm bg-background/90 px-1.5 py-0.5 text-[10px] text-foreground">Foto contoh</span>
        )}
      </>
    );
  }
  const plate = plates.find(([pattern]) => pattern.test(name));
  if (!plate) return <CategoryIcon slug={slug} className="absolute inset-0 m-auto size-1/3 text-primary" />;
  const [, outline, panels, seams] = plate;
  const warm = /tenda|kompor|sepatu|matras/i.test(name);
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true" className="absolute inset-0 size-full" style={{ backgroundColor: warm ? "#f3eadb" : "#e5ece6" }}>
      <ellipse cx="80" cy="104" rx="52" ry="3" fill="#203c34" opacity=".12" />
      <g stroke="#203c34" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path fill={warm ? "#e98245" : "#7aa895"} d={outline} />
        <path fill="#fff7e9" d={panels} />
        <path fill="none" d={seams} />
      </g>
    </svg>
  );
}
