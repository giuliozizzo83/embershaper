const formatMetricNumber = (value: number) =>
  Number.isInteger(value) ? String(value) : String(value).replace(".", ",");

/**
 * Converts only imperial measurements found in a spell's structured range.
 * D&D's tabletop grid convention is used: 5 ft = 1.5 m and 1 mile = 1.5 km.
 */
export const formatSpellRangeMetric = (range: string) =>
  range
    .replace(
      /([\d,]+(?:\.\d+)?)\s*-?\s*(?:feet|foot|ft)\.?\b/gi,
      (_, rawValue: string) => {
        const feet = Number(rawValue.replaceAll(",", ""));
        return Number.isFinite(feet)
          ? `${formatMetricNumber(feet * 0.3)} m`
          : _;
      },
    )
    .replace(
      /([\d,]+(?:\.\d+)?)\s*(?:miles|mile)\b/gi,
      (_, rawValue: string) => {
        const miles = Number(rawValue.replaceAll(",", ""));
        return Number.isFinite(miles)
          ? `${formatMetricNumber(miles * 1.5)} km`
          : _;
      },
    );
