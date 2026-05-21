/**
 * Adaptive layout numbers for slides that list teams (Leaderboard / RoundEnd
 * / FinalSlide).
 *
 * The 16:9 frame is ~100 × 56cqi; SlideFrame applies 5cqi padding so the
 * inner area is ~46cqi tall. Header content (AccentBadge ± optional
 * subtitle) usually claims 5-9cqi, leaving 35-41cqi for the team list.
 *
 * Row math: visible row height ≈ rowFs × lineHeight + 2 × rowPadY. We pin
 * line-height to LINE_HEIGHT (1.2) in the row style so this stays predictable.
 * Tier thresholds below were sized so all rows in the tier fit in the
 * available space without overflowing.
 */

export const LINE_HEIGHT = 1.2

export interface RowLayout {
  rowFs: string
  rowGap: string
  rowPadY: string
  rowPadX: string
  rankFs: string
  rankWidth: string
  dotSize: string
  borderRadius: string
}

/**
 * Row footprint = rowFs × LINE_HEIGHT (1.2) + 2 × rowPadY. Tiers below are
 * sized so `count × footprint + (count - 1) × gap` fits in the worst-case
 * list area (~34cqi, on RoundEndSlide which has the tallest header). The
 * LeaderboardSlide has a shorter header and so always has extra slack.
 */
export function rowLayoutForCount(count: number): RowLayout {
  if (count <= 4) {
    // 4 × (3.6 × 1.2 + 2) + 3 × 1 = 28.3cqi
    return {
      rowFs: '3.6cqi',
      rowGap: '1cqi',
      rowPadY: '1cqi',
      rowPadX: '2cqi',
      rankFs: '3.6cqi',
      rankWidth: '5cqi',
      dotSize: '2.4cqi',
      borderRadius: '1.4cqi'
    }
  }
  if (count <= 6) {
    // 6 × (2.8 × 1.2 + 1.2) + 5 × 0.5 = 30.4cqi
    return {
      rowFs: '2.8cqi',
      rowGap: '0.5cqi',
      rowPadY: '0.6cqi',
      rowPadX: '1.6cqi',
      rankFs: '2.8cqi',
      rankWidth: '4cqi',
      dotSize: '2cqi',
      borderRadius: '1.1cqi'
    }
  }
  if (count <= 8) {
    // 8 × (2.2 × 1.2 + 0.8) + 7 × 0.35 = 30.1cqi
    return {
      rowFs: '2.2cqi',
      rowGap: '0.35cqi',
      rowPadY: '0.4cqi',
      rowPadX: '1.3cqi',
      rankFs: '2.4cqi',
      rankWidth: '3.4cqi',
      dotSize: '1.6cqi',
      borderRadius: '0.9cqi'
    }
  }
  if (count <= 12) {
    // 12 × (1.7 × 1.2 + 0.6) + 11 × 0.2 = 33.4cqi
    return {
      rowFs: '1.7cqi',
      rowGap: '0.2cqi',
      rowPadY: '0.3cqi',
      rowPadX: '1.1cqi',
      rankFs: '1.9cqi',
      rankWidth: '2.8cqi',
      dotSize: '1.3cqi',
      borderRadius: '0.7cqi'
    }
  }
  if (count <= 16) {
    // 16 × (1.3 × 1.2 + 0.5) + 15 × 0.15 = 35.2cqi (borderline)
    return {
      rowFs: '1.3cqi',
      rowGap: '0.15cqi',
      rowPadY: '0.25cqi',
      rowPadX: '0.9cqi',
      rankFs: '1.5cqi',
      rankWidth: '2.4cqi',
      dotSize: '1.1cqi',
      borderRadius: '0.6cqi'
    }
  }
  // 17+ — rare; the leaderboard paginates at 8, so this only matters for
  // round-end with very large team counts.
  return {
    rowFs: '1.05cqi',
    rowGap: '0.1cqi',
    rowPadY: '0.2cqi',
    rowPadX: '0.7cqi',
    rankFs: '1.2cqi',
    rankWidth: '2cqi',
    dotSize: '0.9cqi',
    borderRadius: '0.4cqi'
  }
}

export interface FinalHeroLayout {
  /** Trophy emoji font size. */
  trophyFs: string
  /** Winner name font size. */
  nameFs: string
  /** Winner score font size. */
  scoreFs: string
  /** Gap between winner cards in a multi-winner grid. */
  gridGap: string
}

/**
 * Pick the right "winner hero" size on the final slide based on how many
 * winners share the spotlight. The FinalSlide no longer carries a list of
 * also-rans, so the hero block uses the entire inner area regardless of
 * the rest of the team count.
 */
export function finalHeroLayout(winnerCount: number): FinalHeroLayout {
  if (winnerCount <= 1) {
    return { trophyFs: '22cqi', nameFs: '12cqi', scoreFs: '4cqi', gridGap: '3cqi' }
  }
  if (winnerCount <= 3) {
    return { trophyFs: '14cqi', nameFs: '7cqi', scoreFs: '3cqi', gridGap: '3cqi' }
  }
  if (winnerCount <= 5) {
    return { trophyFs: '10cqi', nameFs: '5cqi', scoreFs: '2.4cqi', gridGap: '2.5cqi' }
  }
  return { trophyFs: '7cqi', nameFs: '3.6cqi', scoreFs: '2cqi', gridGap: '2cqi' }
}
