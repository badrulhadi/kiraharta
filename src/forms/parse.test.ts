import { expect, it } from 'vitest'
import { amountText, groupDigits, groupedCaret, parseAmount } from './parse'

it('adds commas to amounts', () => {
  expect(['999', '1000', '1250000', '1,2345', '1000.', '1000.5', '12345.67'].map(groupDigits))
    .toEqual(['999', '1,000', '1,250,000', '12,345', '1,000.', '1,000.5', '12,345.67'])
  expect(amountText(170000.5)).toBe('170,000.5')
  expect(parseAmount(groupDigits('1234567.89'))).toBe(1234567.89)
})

it('leaves other text alone', () => {
  for (const text of ['', 'abc', 'RM 5000', '-5000', '1.2.3']) expect(groupDigits(text)).toBe(text)
})

it('keeps the cursor beside the same digit', () => {
  expect(groupedCaret('1000', 4, '1,000')).toBe(5)
  expect(groupedCaret('19,000', 2, '19,000')).toBe(2)
  expect(groupedCaret('91,000,000', 1, '91,000,000')).toBe(1)
  expect(groupedCaret('12345,678', 3, '12,345,678')).toBe(4)
  expect(groupedCaret('1234', 1, '1,234')).toBe(1)
})
