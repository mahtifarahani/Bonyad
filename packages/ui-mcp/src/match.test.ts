import { describe, expect, it } from 'vitest'

import { createMatcher, distance, fold, singular } from './match.js'

describe('the word search', () => {
  it('writes a text one way: Arabic letters, ZWNJ, camelCase and signs', () => {
    expect(fold('كد تأييد')).toBe('کد تایید')
    expect(fold('صفحه‌بندی')).toBe('صفحه بندی')
    expect(fold('useTableSearch')).toBe('use table search')
    expect(fold('number with + and -')).toBe('number with plus minus')
  })

  it('reads English plurals', () => {
    const words = 'buttons boxes entries progress status'.split(' ')
    expect(words.map(singular)).toEqual(
      'button box entry progress status'.split(' '),
    )
  })

  it('measures a slip of the finger, up to a limit', () => {
    expect(distance('dialog', 'dialgo')).toBe(1)
    expect(distance('datepicker', 'datepickr')).toBe(1)
    expect(distance('button', 'table')).toBe(3)
  })

  const { search } = createMatcher(
    {
      same: 'image, picture, عکس\nuser, کاربر, karbar\nmenu, منو',
      stop: 'a of the for',
    },
    [
      {
        id: 'avatar',
        names: ['Avatar'],
        phrases: [{ text: 'user image' }],
        text: 'Shows a person.',
      },
      {
        id: 'dropdown',
        names: ['DropdownMenu'],
        phrases: [{ text: 'user menu' }, { text: 'menu' }],
      },
    ],
  )

  it('answers in any word order, language and spelling of a group', () => {
    for (const query of ['picture of the user', 'عکس کاربر', 'karbar image'])
      expect(search(query)[0]).toMatchObject({ id: 'avatar', sure: true })
  })

  it('is not sure when a part of a phrase, or only the prose, fits', () => {
    expect(search('user')[0]?.sure).toBe(false)
    expect(search('person')[0]).toMatchObject({ id: 'avatar', sure: false })
    expect(search('zebra')).toEqual([])
  })

  it('corrects a misspelt name without being sure of it', () => {
    expect(search('dropdwnmenu')[0]).toMatchObject({
      id: 'dropdown',
      sure: false,
    })
  })
})
