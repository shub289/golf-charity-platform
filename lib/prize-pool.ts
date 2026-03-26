export function calculatePrize(matches: number) {
  if (matches === 5) return "🏆 Jackpot Winner (40%)"
  if (matches === 4) return "🥈 Second Tier (35%)"
  if (matches === 3) return "🥉 Third Tier (25%)"
  return "No prize"
}