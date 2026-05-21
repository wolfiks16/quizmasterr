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

export function rowLayoutForCount(count: number): RowLayout {
  if (count <= 4) {
    return {
      rowFs: '3.6cqi',
      rowGap: '1.2cqi',
      rowPadY: '1.2cqi',
      rowPadX: '2cqi',
      rankFs: '3.6cqi',
      rankWidth: '5cqi',
      dotSize: '2.4cqi',
      borderRadius: '1.4cqi'
    }
  }
  if (count <= 6) {
    return {
      rowFs: '3cqi',
      rowGap: '0.8cqi',
      rowPadY: '0.9cqi',
      rowPadX: '1.8cqi',
      rankFs: '3cqi',
      rankWidth: '4.4cqi',
      dotSize: '2cqi',
      borderRadius: '1.2cqi'
    }
  }
  if (count <= 8) {
    // Sized so 8 rows comfortably fit ~38cqi of list space:
    //   8 × (2.6 × 1.2 + 1.2) + 7 × 0.5 = 35.7cqi
    return {
      rowFs: '2.6cqi',
      rowGap: '0.5cqi',
      rowPadY: '0.6cqi',
      rowPadX: '1.4cqi',
      rankFs: '2.7cqi',
      rankWidth: '3.8cqi',
      dotSize: '1.7cqi',
      borderRadius: '1cqi'
    }
  }
  if (count <= 12) {
    return {
      rowFs: '2cqi',
      rowGap: '0.3cqi',
      rowPadY: '0.4cqi',
      rowPadX: '1.2cqi',
      rankFs: '2.2cqi',
      rankWidth: '3.2cqi',
      dotSize: '1.4cqi',
      borderRadius: '0.8cqi'
    }
  }
  // 13+ — rare on the round-end slide (the leaderboard paginates at 8)
  return {
    rowFs: '1.6cqi',
    rowGap: '0.2cqi',
    rowPadY: '0.3cqi',
    rowPadX: '1cqi',
    rankFs: '1.8cqi',
    rankWidth: '2.6cqi',
    dotSize: '1.2cqi',
    borderRadius: '0.6cqi'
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
