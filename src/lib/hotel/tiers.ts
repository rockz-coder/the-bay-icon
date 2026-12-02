/** Bay Icon: the membership level a number of square feet reaches, and the next one. */
export const tierFor = <T extends { minSqft: number }>(tiers: T[], sqft: number) => {
  const sorted = [...tiers].sort((a, b) => a.minSqft - b.minSqft)
  const current = [...sorted].reverse().find((t) => sqft >= t.minSqft) || null
  const next = sorted.find((t) => t.minSqft > sqft) || null
  return { current, next }
}
