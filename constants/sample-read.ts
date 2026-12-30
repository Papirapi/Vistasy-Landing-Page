// One sample read, used wherever the site shows more than the four headline readings. The sixteen readings are the
// app's own (shared/concerns.py, pipeline 2.1), named in plain words. Values are invented and always labelled as a
// sample; each is the median of three reads, and lo/hi are the lowest and highest. Milia is left unscored on purpose:
// when a photo does not show something clearly, the app says so instead of guessing.
export type Region = "face" | "forehead" | "underEye" | "tZone" | "cheeks";
export type SampleReading = { key: string; region: Region; value: number | null; lo?: number; hi?: number };

export const SAMPLE_READ: readonly SampleReading[] = [
  { key: "texture", region: "cheeks", value: 51, lo: 49, hi: 54 },
  { key: "photodamage", region: "face", value: 44, lo: 42, hi: 47 },
  { key: "blemishes", region: "cheeks", value: 38, lo: 36, hi: 41 },
  { key: "darkCircles", region: "underEye", value: 33, lo: 31, hi: 34 },
  { key: "pores", region: "tZone", value: 31, lo: 29, hi: 34 },
  { key: "unevenTone", region: "face", value: 29, lo: 27, hi: 31 },
  { key: "fineLines", region: "forehead", value: 27, lo: 25, hi: 30 },
  { key: "dullness", region: "face", value: 26, lo: 24, hi: 29 },
  { key: "pigmentation", region: "cheeks", value: 24, lo: 22, hi: 26 },
  { key: "oiliness", region: "tZone", value: 22, lo: 20, hi: 25 },
  { key: "darkMarks", region: "cheeks", value: 19, lo: 17, hi: 21 },
  { key: "redness", region: "cheeks", value: 18, lo: 16, hi: 20 },
  { key: "dryness", region: "face", value: 16, lo: 14, hi: 19 },
  { key: "blackheads", region: "tZone", value: 14, lo: 12, hi: 16 },
  { key: "razorBumps", region: "face", value: 2, lo: 1, hi: 4 },
  { key: "milia", region: "underEye", value: null },
];
/** what a free scan opens, as the pricing page says: the overall result and the top three */
export const FREE_READINGS = 3;
