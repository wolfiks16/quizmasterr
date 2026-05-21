import { BrowserWindow, dialog } from 'electron'
import ExcelJS from 'exceljs'
import { stat } from 'node:fs/promises'
import { rankTeams } from '../shared/slides'
import type {
  LiveScores,
  Quiz,
  ResultsExportResult,
  Team
} from '../shared/types'

const HEADER_FILL = 'FFEFE7CF' // soft sand
const ROW_BANDING_FILL = 'FFF9F4E3'
const WINNER_FILL = 'FFFFE680'
const ACCENT_BORDER = 'FFDCA73C'

/**
 * Write a two-sheet .xlsx with the current quiz results:
 *
 *   "Лидерборд" — Место | Команда | Очки. Ties share a rank and the winner
 *                 row(s) get a yellow highlight.
 *   "Детали"    — wide matrix: Команда | (per round: Q1, Q2, …, Σ R) | Итог.
 *                 Each round is grouped via a top-row super-header.
 *
 * Returns null if the user cancelled the Save dialog.
 */
export async function exportResultsXlsx(
  quiz: Quiz,
  scores: LiveScores
): Promise<ResultsExportResult | null> {
  const win = BrowserWindow.getFocusedWindow() ?? BrowserWindow.getAllWindows()[0]
  const defaultName = `${slugify(quiz.title) || 'results'} — результаты.xlsx`

  const result = await dialog.showSaveDialog(win!, {
    title: 'Выгрузить результаты в Excel',
    defaultPath: defaultName,
    filters: [{ name: 'Excel', extensions: ['xlsx'] }]
  })
  if (result.canceled || !result.filePath) return null

  // Bake live scores into the team objects so rankTeams sees the right values.
  const teams: Team[] = quiz.teams.map((t) => ({
    ...t,
    scores: { ...(scores[t.id] ?? {}) }
  }))

  const wb = new ExcelJS.Workbook()
  wb.creator = 'QuizMaster'
  wb.created = new Date()

  buildLeaderboardSheet(wb, quiz, teams)
  buildDetailsSheet(wb, quiz, teams)

  await wb.xlsx.writeFile(result.filePath)
  const written = await stat(result.filePath)
  return { path: result.filePath, bytes: written.size }
}

function buildLeaderboardSheet(wb: ExcelJS.Workbook, quiz: Quiz, teams: Team[]): void {
  const ws = wb.addWorksheet('Лидерборд', {
    views: [{ state: 'frozen', ySplit: 3 }]
  })
  ws.columns = [
    { key: 'rank', width: 10 },
    { key: 'team', width: 32 },
    { key: 'score', width: 12 }
  ]

  // Title row
  ws.mergeCells('A1:C1')
  const titleCell = ws.getCell('A1')
  titleCell.value = quiz.title || 'Результаты квиза'
  titleCell.font = { name: 'Calibri', bold: true, size: 16 }
  titleCell.alignment = { horizontal: 'left', vertical: 'middle' }
  ws.getRow(1).height = 26

  // Subtitle: date + team / round counts
  ws.mergeCells('A2:C2')
  const subtitleCell = ws.getCell('A2')
  subtitleCell.value = `${new Date().toLocaleString('ru-RU')} · команд: ${quiz.teams.length} · раундов: ${quiz.rounds.length}`
  subtitleCell.font = { italic: true, color: { argb: 'FF808080' }, size: 10 }

  // Header row
  const headerRow = ws.getRow(3)
  headerRow.values = ['Место', 'Команда', 'Очки']
  headerRow.font = { bold: true }
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' }
  headerRow.height = 22
  headerRow.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_FILL } }
    cell.border = { bottom: { style: 'medium', color: { argb: ACCENT_BORDER } } }
  })

  const ranked = rankTeams(teams)
  const winners = ranked.filter((r) => r.rank === 1)
  const tiedWinners = winners.length > 1

  ranked.forEach((row, i) => {
    const r = ws.addRow({ rank: row.rank, team: row.team.name, score: row.score })
    const isWinner = row.rank === 1
    r.alignment = { vertical: 'middle' }
    r.getCell('rank').alignment = { horizontal: 'center', vertical: 'middle' }
    r.getCell('score').alignment = { horizontal: 'center', vertical: 'middle' }
    r.getCell('score').font = { bold: true }
    if (isWinner) {
      r.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: WINNER_FILL } }
        cell.font = { bold: true }
      })
    } else if (i % 2 === 1) {
      r.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: ROW_BANDING_FILL } }
      })
    }
  })

  if (tiedWinners) {
    const noteRow = ws.addRow([])
    ws.mergeCells(`A${noteRow.number}:C${noteRow.number}`)
    const noteCell = ws.getCell(`A${noteRow.number}`)
    noteCell.value = `Ничья на 1 месте — победителей: ${winners.length}`
    noteCell.font = { italic: true, color: { argb: 'FF666666' }, size: 11 }
    noteCell.alignment = { horizontal: 'left' }
  }
}

function buildDetailsSheet(wb: ExcelJS.Workbook, quiz: Quiz, teams: Team[]): void {
  const ws = wb.addWorksheet('Детали', {
    views: [{ state: 'frozen', xSplit: 1, ySplit: 2 }]
  })

  // Build column structure: Команда | (per round: Q1..Qn | Σ Round) | Итог
  const columns: Partial<ExcelJS.Column>[] = [{ key: 'team', header: '', width: 28 }]
  const groupSpans: Array<{ round: number; start: number; end: number }> = []
  quiz.rounds.forEach((round) => {
    const start = columns.length + 1 // 1-based for cell refs
    round.questions.forEach((_, i) => {
      columns.push({ key: `r${round.id}q${i}`, header: `Q${i + 1}`, width: 6 })
    })
    columns.push({ key: `r${round.id}sum`, header: 'Σ', width: 8 })
    groupSpans.push({ round: round.num, start, end: columns.length })
  })
  columns.push({ key: 'total', header: 'Итог', width: 10 })
  ws.columns = columns

  // Row 1: round super-headers (merged across each group's columns)
  for (const span of groupSpans) {
    if (span.end <= span.start) continue
    const startRef = ws.getCell(1, span.start).address
    const endRef = ws.getCell(1, span.end).address
    ws.mergeCells(`${startRef}:${endRef}`)
    const cell = ws.getCell(startRef)
    const round = quiz.rounds.find((r) => r.num === span.round)
    cell.value = round?.title ? `Раунд ${round.num} · ${round.title}` : `Раунд ${span.round}`
    cell.font = { bold: true, size: 11 }
    cell.alignment = { horizontal: 'center', vertical: 'middle' }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_FILL } }
    cell.border = { right: { style: 'thin', color: { argb: 'FFCCCCCC' } } }
  }
  // Корнер для столбца "Команда" в первой строке
  const cornerCell = ws.getCell(1, 1)
  cornerCell.value = ''
  cornerCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_FILL } }
  // Корнер для "Итог" в первой строке
  const totalColIdx = columns.length
  const totalSuperCell = ws.getCell(1, totalColIdx)
  totalSuperCell.value = ''
  totalSuperCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_FILL } }
  ws.getRow(1).height = 22

  // Row 2: per-question headers (Q1..Qn | Σ) per round
  // exceljs already populated row 2 from columns[].header? It uses headerRow at column-defs.
  // But since we wrote a custom super-header in row 1, exceljs put headers in row 1.
  // We need to manually populate row 2 instead.
  const sub = ws.getRow(2)
  sub.values = columns.map((c) => {
    const h = c.header
    if (typeof h === 'string') return h
    if (Array.isArray(h)) return h.join(' ')
    return ''
  })
  sub.font = { bold: true }
  sub.alignment = { horizontal: 'center', vertical: 'middle' }
  sub.height = 18
  sub.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_FILL } }
    cell.border = { bottom: { style: 'medium', color: { argb: ACCENT_BORDER } } }
  })
  // Override: clear text in row 1 cells exceljs auto-filled from header.
  // (exceljs writes column headers to row 1 by default — we already overrode
  // them via mergeCells, but the unmerged "Команда" and "Итог" headers still
  // show in row 1. Move them down to row 2.)
  ws.getCell(1, 1).value = ''
  ws.getCell(2, 1).value = 'Команда'
  ws.getCell(1, totalColIdx).value = ''
  ws.getCell(2, totalColIdx).value = 'Итог'

  // Data rows — keep them in the same display order as the editor.
  for (const team of teams) {
    const rowValues: Record<string, string | number> = { team: team.name }
    let total = 0
    for (const round of quiz.rounds) {
      let roundSum = 0
      round.questions.forEach((q, i) => {
        const pts = team.scores[q.id] ?? 0
        rowValues[`r${round.id}q${i}`] = pts
        roundSum += pts
      })
      rowValues[`r${round.id}sum`] = roundSum
      total += roundSum
    }
    rowValues.total = total
    const r = ws.addRow(rowValues)
    r.alignment = { vertical: 'middle' }
    r.getCell('team').alignment = { vertical: 'middle' }
    r.getCell('total').font = { bold: true }

    // Highlight the Σ-round and Итог columns
    for (const span of groupSpans) {
      const sumCell = r.getCell(span.end)
      sumCell.font = { bold: true, color: { argb: 'FF7A5C13' } }
      sumCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAF4DC' } }
      sumCell.alignment = { horizontal: 'center', vertical: 'middle' }
    }
    r.getCell(totalColIdx).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFAE6A0' }
    }
    r.getCell(totalColIdx).alignment = { horizontal: 'center', vertical: 'middle' }

    // Center per-question cells
    for (const span of groupSpans) {
      for (let col = span.start; col < span.end; col++) {
        r.getCell(col).alignment = { horizontal: 'center', vertical: 'middle' }
      }
    }
  }
}

function slugify(title: string): string {
  return title
    .replace(/[\\/:*?"<>|]/g, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 80)
}
