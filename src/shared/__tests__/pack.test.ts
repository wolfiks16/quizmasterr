import { describe, expect, it } from 'vitest'
import { isQuiz } from '../quiz'
import {
  isQuizPack,
  mimeFromExtension,
  PACK_FORMAT,
  PACK_VERSION,
  type QuizPack
} from '../pack'

function makeValidPack(): QuizPack {
  return {
    format: PACK_FORMAT,
    version: PACK_VERSION,
    exportedAt: new Date().toISOString(),
    quiz: {
      id: 'q1',
      title: 'Test',
      theme: {
        bgColor: '#fff',
        accentColor: '#000',
        textColor: '#000',
        fontFamily: 'Inter'
      },
      rounds: [],
      teams: [],
      createdAt: '2025-01-01',
      updatedAt: '2025-01-01'
    },
    media: {}
  }
}

describe('isQuizPack', () => {
  it('accepts a well-formed pack', () => {
    expect(isQuizPack(makeValidPack())).toBe(true)
  })

  it('rejects null / non-objects', () => {
    expect(isQuizPack(null)).toBe(false)
    expect(isQuizPack(undefined)).toBe(false)
    expect(isQuizPack('not a pack')).toBe(false)
    expect(isQuizPack(42)).toBe(false)
  })

  it('rejects foreign JSON (no format tag)', () => {
    expect(isQuizPack({ name: 'package.json', version: '1.0.0' })).toBe(false)
  })

  it('rejects wrong format tag', () => {
    const pack = { ...makeValidPack(), format: 'something-else' }
    expect(isQuizPack(pack)).toBe(false)
  })

  it('rejects missing version', () => {
    const { version: _v, ...rest } = makeValidPack()
    expect(isQuizPack(rest)).toBe(false)
  })

  it('rejects missing quiz or media object', () => {
    const pack: Partial<QuizPack> = { ...makeValidPack() }
    // @ts-expect-error — testing runtime rejection
    pack.quiz = null
    expect(isQuizPack(pack)).toBe(false)

    const pack2: Partial<QuizPack> = { ...makeValidPack() }
    // @ts-expect-error — testing runtime rejection
    pack2.media = null
    expect(isQuizPack(pack2)).toBe(false)
  })
})

describe('isQuiz (shape guard)', () => {
  it('rejects an empty object', () => {
    expect(isQuiz({})).toBe(false)
  })

  it('accepts a well-formed quiz', () => {
    const quiz = makeValidPack().quiz
    expect(isQuiz(quiz)).toBe(true)
  })

  it('rejects quizzes missing rounds or teams array', () => {
    const quiz = makeValidPack().quiz
    expect(isQuiz({ ...quiz, rounds: 'oops' })).toBe(false)
    expect(isQuiz({ ...quiz, teams: undefined })).toBe(false)
  })
})

describe('mimeFromExtension', () => {
  it('maps common extensions', () => {
    expect(mimeFromExtension('a.png')).toBe('image/png')
    expect(mimeFromExtension('a.jpg')).toBe('image/jpeg')
    expect(mimeFromExtension('a.JPEG')).toBe('image/jpeg')
    expect(mimeFromExtension('a.mp3')).toBe('audio/mpeg')
    expect(mimeFromExtension('a.mp4')).toBe('video/mp4')
  })

  it('returns undefined for unknown extensions / no extension', () => {
    expect(mimeFromExtension('a.unknown')).toBeUndefined()
    expect(mimeFromExtension('noextension')).toBeUndefined()
  })
})
