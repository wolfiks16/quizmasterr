/**
 * Adaptive layout numbers for slides that list teams (Leaderboard / RoundEnd
 * / FinalSlide).
 *
 * The 16:9 frame is ~100 × 56cqi. Row-style content stacked vertically can
 * easily overflow once there are more than 3-4 entries, so we step the font
 * size, padding, and gap down based on how many rows we need to fit. All
 * values are in `cqi` to scale with the projector resolution.
 */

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
      rowFs: '4cqi',
      rowGap: '1.5cqi',
      rowPadY: '1.5cqi',
      rowPadX: '2cqi',
      rankFs: '4cqi',
      rankWidth: '5cqi',
      dotSize: '2.5cqi',
      borderRadius: '1.5cqi'
    }
  }
  if (count <= 7) {
    return {
      rowFs: '3.2cqi',
      rowGap: '1cqi',
      rowPadY: '1cqi',
      rowPadX: '1.8cqi',
      rankFs: '3.2cqi',
      rankWidth: '4.2cqi',
      dotSize: '2cqi',
      borderRadius: '1.2cqi'
    }
  }
  if (count <= 11) {
    return {
      rowFs: '2.6cqi',
      rowGap: '0.6cqi',
      rowPadY: '0.7cqi',
      rowPadX: '1.4cqi',
      rankFs: '2.8cqi',
      rankWidth: '3.6cqi',
      dotSize: '1.6cqi',
      borderRadius: '1cqi'
    }
  }
  return {
    rowFs: '2.2cqi',
    rowGap: '0.4cqi',
    rowPadY: '0.5cqi',
    rowPadX: '1.2cqi',
    rankFs: '2.4cqi',
    rankWidth: '3cqi',
    dotSize: '1.4cqi',
    borderRadius: '0.8cqi'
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
 * winners share the spotlight and how many losing teams need to be listed
 * below. With many teams the hero shrinks aggressively so the leaderboard
 * underneath still fits.
 */
export function finalHeroLayout(
  winnerCount: number,
  othersCount: number
): FinalHeroLayout {
  // No "also-rans" — winner block can take the full frame
  if (othersCount === 0) {
    if (winnerCount <= 1) {
      return { trophyFs: '22cqi', nameFs: '12cqi', scoreFs: '4cqi', gridGap: '3cqi' }
    }
    if (winnerCount <= 3) {
      return { trophyFs: '12cqi', nameFs: '7cqi', scoreFs: '3cqi', gridGap: '3cqi' }
    }
    if (winnerCount <= 5) {
      return { trophyFs: '9cqi', nameFs: '5cqi', scoreFs: '2.4cqi', gridGap: '2.5cqi' }
    }
    return { trophyFs: '6cqi', nameFs: '3.6cqi', scoreFs: '2cqi', gridGap: '2cqi' }
  }

  // Hero + others list — pick a compact hero so list rows fit underneath.
  const singleWinner = winnerCount <= 1
  if (othersCount <= 2) {
    return singleWinner
      ? { trophyFs: '14cqi', nameFs: '9cqi', scoreFs: '3cqi', gridGap: '3cqi' }
      : { trophyFs: '9cqi', nameFs: '5cqi', scoreFs: '2.5cqi', gridGap: '2.5cqi' }
  }
  if (othersCount <= 5) {
    return singleWinner
      ? { trophyFs: '10cqi', nameFs: '6.5cqi', scoreFs: '2.6cqi', gridGap: '2.5cqi' }
      : { trophyFs: '7cqi', nameFs: '4cqi', scoreFs: '2cqi', gridGap: '2cqi' }
  }
  if (othersCount <= 9) {
    return singleWinner
      ? { trophyFs: '7cqi', nameFs: '5cqi', scoreFs: '2.2cqi', gridGap: '2cqi' }
      : { trophyFs: '5cqi', nameFs: '3cqi', scoreFs: '1.8cqi', gridGap: '1.5cqi' }
  }
  return singleWinner
    ? { trophyFs: '5cqi', nameFs: '3.6cqi', scoreFs: '1.8cqi', gridGap: '1.5cqi' }
    : { trophyFs: '4cqi', nameFs: '2.6cqi', scoreFs: '1.6cqi', gridGap: '1.2cqi' }
}
