import { expect, test } from 'vitest'

import { introducedErrors } from '../../server/lint/provenance.ts'

const inherited =
  'KPI cell must not show percentages: «Open 25%». Use counts and units.'
const added =
  'KPI cell must not show percentages: «New 5٪». Use counts and units.'

test('baseline KPI subtraction preserves newly introduced cells and duplicate multiplicity', () => {
  expect(introducedErrors([inherited], [inherited])).toEqual([])
  expect(introducedErrors([inherited, added], [inherited])).toEqual([added])
  expect(introducedErrors([inherited, inherited], [inherited])).toEqual([
    inherited,
  ])
})

test('a renamed KPI cell is a new defect rather than an inherited one', () => {
  const baseline =
    'KPI cell must not use a separate number card: «Open 25». Use one shared Paper with a divided grid.'
  const renamed =
    'KPI cell must not use a separate number card: «New category 25». Use one shared Paper with a divided grid.'
  expect(introducedErrors([renamed], [baseline])).toEqual([renamed])
})

test('measured pixels do not make an inherited error look new', () => {
  const baseline =
    'Horizontal overflow in Tickets: scrollWidth 1668px > clientWidth 1226px + 2px.'
  const moved =
    'Horizontal overflow in Tickets: scrollWidth 1700.5px > clientWidth 1226px + 2px.'
  const other =
    'Horizontal overflow in Orders: scrollWidth 1700px > clientWidth 1226px + 2px.'
  expect(introducedErrors([moved], [baseline])).toEqual([])
  expect(introducedErrors([other], [baseline])).toEqual([other])
})
