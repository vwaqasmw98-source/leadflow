
export type KeywordData = {
  keyword: string;
  searchVolume: number | null;
  competition: string | null;
  competitionIndex: number | null;
  cpc: number | null;
};

export type ScoredKeyword = KeywordData & {
  demandScore: number;
  competitionScore: number;
  cpcScore: number;
  opportunityScore: number;
  opportunityLevel: "Excellent" | "Good" | "Moderate" | "Low";
  dataCompleteness: number;
};

export function calculateKeywordScores(
  keywords: KeywordData[]
): ScoredKeyword[] {
  // Fixed benchmarks: scores remain comparable across research sessions.
  const MAX_DEMAND_VOLUME = 10000;
  const MAX_CPC = 10;

  return keywords.map((item) => {
    const hasValidSearchVolume =
  item.searchVolume !== null &&
  Number.isFinite(item.searchVolume) &&
  item.searchVolume >= 0;

const hasValidCompetition =
  (item.competitionIndex !== null &&
    Number.isFinite(item.competitionIndex) &&
    item.competitionIndex >= 0 &&
    item.competitionIndex <= 100) ||
  ["low", "medium", "high"].includes(
    item.competition?.toLowerCase() ?? ""
  );

const hasValidCpc =
  item.cpc !== null &&
  Number.isFinite(item.cpc) &&
  item.cpc >= 0;
    // Demand: maximum 40 points.
    const demandScore =
  hasValidSearchVolume && item.searchVolume! > 0
    ? Math.min(item.searchVolume! / MAX_DEMAND_VOLUME, 1) * 40
    : 0;

    // Google Ads competition: maximum 35 points.
    const competitionScore = hasValidCompetition
    ? item.competitionIndex !== null &&
      Number.isFinite(item.competitionIndex) &&
      item.competitionIndex >= 0 &&
      item.competitionIndex <= 100
      ? (1 - item.competitionIndex / 100) * 35
      : item.competition?.toLowerCase() === "low"
        ? 35
        : item.competition?.toLowerCase() === "medium"
          ? 17.5
          : 0
    : 0;
              

    // CPC: maximum 25 points.
    const cpcScore =
  hasValidCpc && item.cpc! > 0
    ? Math.min(item.cpc! / MAX_CPC, 1) * 25
    : 0;

    // Normalize using available metrics to avoid penalizing missing data.
    const availableWeight =
  (hasValidSearchVolume ? 40 : 0) +
  (hasValidCompetition ? 35 : 0) +
  (hasValidCpc ? 25 : 0);

    const rawScore = demandScore + competitionScore + cpcScore;

    const opportunityScore =
      availableWeight > 0
        ? (rawScore / availableWeight) * 100
        : 0;

    const roundedScore = Math.round(opportunityScore);

    const dataCompleteness = Math.round(availableWeight);

   const opportunityLevel =
  availableWeight === 0
    ? "Low"
    : roundedScore >= 80
      ? "Excellent"
      : roundedScore >= 60
        ? "Good"
        : roundedScore >= 40
          ? "Moderate"
          : "Low";

    return {
      ...item,
      demandScore: Math.round(demandScore),
      competitionScore: Math.round(competitionScore),
      cpcScore: Math.round(cpcScore),
      opportunityScore: roundedScore,
      opportunityLevel,
      dataCompleteness,
    };
  });
}
