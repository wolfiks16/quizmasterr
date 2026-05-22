import { describe, expect, it } from 'vitest'
import { createEmptyQuiz, createEmptyRound, newId } from '../quiz'
import type {
  ABCDQuestion,
  MediaQuestion,
  OpenQuestion,
  PlaceholderQuestion,
  Quiz,
  Round
} from '../types'
import { validateQuiz } from '../validation'

function abcd(overrides: Partial<ABCDQuestion> = {}): ABCDQuestion {
  return {
    id: newId(),
    type: 'abcd',
    text: 'Sample',
    points: 1,
    options: ['One', 'Two'],
    correctIndex: 0,
    ...overrides
  }
}

function open(overrides: Partial<OpenQuestion> = {}): OpenQuestion {
  return {
    id: newId(),
    type: 'open',
    text: 'Sample',
    points: 1,
    correctAnswer: 'Something',
    ...overrides
  }
}

function media(overrides: Partial<MediaQuestion> = {}): MediaQuestion {
  return {
    id: newId(),
    type: 'media',
    text: 'Sample',
    points: 1,
    questionMediaPath: 'abc.mp3',
    correctAnswer: 'A song',
    ...overrides
  }
}

function placeholder(overrides: Partial<PlaceholderQuestion> = {}): PlaceholderQuestion {
  return {
    id: newId(),
    type: 'placeholder',
    text: 'Sample',
    points: 0,
    instruction: 'Read out the riddle',
    ...overrides
  }
}

function makeQuiz(rounds: Round[]): Quiz {
  return {
    ...createEmptyQuiz('Quiz'),
    rounds,
    teams: [
      { id: 't1', name: 'Alice', scores: {} },
      { id: 't2', name: 'Bob', scores: {} }
    ]
  }
}

function roundWith(questions: ABCDQuestion[] | Array<ABCDQuestion | OpenQuestion | MediaQuestion | PlaceholderQuestion>): Round {
  return { ...createEmptyRound(1), title: 'R', questions }
}

describe('validateQuiz', () => {
  it('clean quiz produces no errors and no warnings', () => {
    const quiz = makeQuiz([roundWith([abcd(), abcd()])])
    const report = validateQuiz(quiz)
    expect(report.errors).toEqual([])
    expect(report.warnings).toEqual([])
  })

  it('reports missing title as an error', () => {
    const quiz = { ...makeQuiz([roundWith([abcd()])]), title: '   ' }
    const report = validateQuiz(quiz)
    expect(report.errors.some((e) => e.code === 'quiz.empty-title')).toBe(true)
  })

  it('reports a quiz with zero rounds as an error', () => {
    const quiz = makeQuiz([])
    const report = validateQuiz(quiz)
    expect(report.errors.some((e) => e.code === 'quiz.no-rounds')).toBe(true)
  })

  it('reports an empty round as an error', () => {
    const empty: Round = { ...createEmptyRound(1), questions: [] }
    const report = validateQuiz(makeQuiz([empty]))
    expect(report.errors.some((e) => e.code === 'round.no-questions')).toBe(true)
  })

  it('reports ABCD without a valid correct option as an error', () => {
    const q = abcd({ options: ['', 'Two'], correctIndex: 0 }) // empty correct
    const report = validateQuiz(makeQuiz([roundWith([q])]))
    expect(report.errors.some((e) => e.code === 'abcd.no-correct')).toBe(true)
  })

  it('warns on empty ABCD options when correct option is valid', () => {
    const q = abcd({ options: ['Real', ''], correctIndex: 0 })
    const report = validateQuiz(makeQuiz([roundWith([q])]))
    expect(report.warnings.some((w) => w.code === 'abcd.empty-option')).toBe(true)
    expect(report.errors.some((e) => e.code === 'abcd.no-correct')).toBe(false)
  })

  it('reports ABCD with too few options', () => {
    const q = abcd({ options: ['Only one'] })
    const report = validateQuiz(makeQuiz([roundWith([q])]))
    expect(report.errors.some((e) => e.code === 'abcd.too-few-options')).toBe(true)
  })

  it('reports open question with no correctAnswer', () => {
    const q = open({ correctAnswer: '  ' })
    const report = validateQuiz(makeQuiz([roundWith([q])]))
    expect(report.errors.some((e) => e.code === 'open.no-answer')).toBe(true)
  })

  it('reports media question without a file path', () => {
    const q = media({ questionMediaPath: undefined })
    const report = validateQuiz(makeQuiz([roundWith([q])]))
    expect(report.errors.some((e) => e.code === 'media.no-question-media')).toBe(true)
  })

  it('warns about media question with no expected answer text', () => {
    const q = media({ correctAnswer: '' })
    const report = validateQuiz(makeQuiz([roundWith([q])]))
    expect(report.warnings.some((w) => w.code === 'media.no-answer')).toBe(true)
  })

  it('warns about placeholder with empty instruction', () => {
    const q = placeholder({ instruction: '' })
    const report = validateQuiz(makeQuiz([roundWith([q])]))
    expect(report.warnings.some((w) => w.code === 'placeholder.no-instruction')).toBe(true)
  })

  it('warns about quiz with no teams', () => {
    const quiz = { ...makeQuiz([roundWith([abcd()])]), teams: [] }
    const report = validateQuiz(quiz)
    expect(report.warnings.some((w) => w.code === 'quiz.no-teams')).toBe(true)
  })

  it('warns about duplicate team names (case-insensitive)', () => {
    const quiz: Quiz = {
      ...makeQuiz([roundWith([abcd()])]),
      teams: [
        { id: 'a', name: 'Альфа', scores: {} },
        { id: 'b', name: 'альфа', scores: {} }
      ]
    }
    const report = validateQuiz(quiz)
    expect(report.warnings.some((w) => w.code === 'team.duplicate-name')).toBe(true)
  })

  it('flags empty question text as error (except for placeholder)', () => {
    const empty = abcd({ text: '   ' })
    const ph = placeholder({ text: '   ' })
    const reportAbcd = validateQuiz(makeQuiz([roundWith([empty])]))
    const reportPh = validateQuiz(makeQuiz([roundWith([ph])]))
    expect(reportAbcd.errors.some((e) => e.code === 'question.empty-text')).toBe(true)
    expect(reportPh.errors.some((e) => e.code === 'question.empty-text')).toBe(false)
  })
})
