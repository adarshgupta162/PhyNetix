export type Difficulty = "easy" | "medium" | "hard";
export type Anchor = { score: number; percentile: number };
export type Calibration = { difficulty: Difficulty; anchors: Anchor[] };
export function parseCalibration(difficulty: Difficulty, text: string): Calibration {
  if (!["easy", "medium", "hard"].includes(difficulty)) throw new Error("Choose a paper difficulty.");
  const lines = text.trim().split(/\r?\n/).filter(line => line.trim());
  if (lines.length < 2 || lines.length > 100) throw new Error("Enter between 2 and 100 score, percentile pairs.");
  const anchors = lines.map((line, index) => {
    const parts = line.split(",").map(part => part.trim());
    if (parts.length !== 2 || parts.some(part => !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(part))) throw new Error("Invalid pair on line " + (index + 1));
    const [score, percentile] = parts.map(Number);
    if (!Number.isFinite(score) || !Number.isFinite(percentile) || percentile < 0 || percentile > 100) throw new Error("Invalid score or percentile on line " + (index + 1));
    return {score, percentile};
  }).sort((a,b) => a.score-b.score);
  for (let i=1;i<anchors.length;i++) {
    if (anchors[i].score <= anchors[i-1].score) throw new Error("Scores must be unique.");
    if (anchors[i].percentile < anchors[i-1].percentile) throw new Error("Percentiles must not decrease as scores increase.");
  }
  return {difficulty, anchors};
}
export function readCalibration(value: unknown): Calibration | null {
  if (!value || typeof value !== "object") return null;
  const candidate = (value as { percentilePrediction?: unknown }).percentilePrediction;
  if (!candidate || typeof candidate !== "object") return null;
  const c = candidate as Calibration;
  if (!Array.isArray(c.anchors)) return null;
  try { return parseCalibration(c.difficulty, c.anchors.map(a => `${a.score},${a.percentile}`).join("\n")); } catch { return null; }
}
export function predictPercentile(score: number, calibration: Calibration) {
  if (!Number.isFinite(score)) return null;
  const anchors=calibration.anchors;
  if (anchors.length<2 || score<anchors[0].score || score>anchors[anchors.length-1].score) return null;
  for(let i=1;i<anchors.length;i++){
    const lo=anchors[i-1],hi=anchors[i];
    if(score<=hi.score){
      const percentile=lo.percentile+(score-lo.score)/(hi.score-lo.score)*(hi.percentile-lo.percentile);
      return {percentile, lower:lo, upper:hi, exact:score===lo.score||score===hi.score};
    }
  }
  return null;
}
