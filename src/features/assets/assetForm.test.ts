import { expect, it } from 'vitest'
import { assets } from '../../data/sample'
import { parseAmount, parseRate } from '../../forms/parse'
import { assetPresets, assetSchema, emptyForm, isCarOrProperty, returnInfo, toForm } from './assetForm'

it('reads amounts the way people type them', () => {
  expect(['50000', 'RM 50,000.50', ' rm1,000 ', '0'].map(parseAmount)).toEqual([50000, 50000.5, 1000, 0])
  expect(['', '-5', 'abc', '1.234,56', '5.', '1e5'].map(parseAmount)).toEqual(Array(6).fill(null))
})

it('reads rates as percentages', () => {
  expect(['5.5', '7%', '0', '3.1'].map(parseRate)).toEqual([0.055, 0.07, 0, 0.031])
  expect(['', '100', '-1', 'x'].map(parseRate)).toEqual(Array(4).fill(null))
})

it('keeps every asset unchanged when opened and saved', () => {
  for (const asset of [...assets, { ...assets[2]!, balance: 1234.56, annualReturn: 0.07, monthlyContribution: 150 }]) {
    expect({ id: asset.id, profileId: asset.profileId, ...assetSchema.parse(toForm(asset)) }).toEqual(asset)
  }
})

it('reports each invalid field', () => {
  const result = assetSchema.safeParse({ ...emptyForm, name: ' ', balance: 'abc', annualReturn: '', monthlyContribution: '-1' })
  expect(result.error?.issues.map((i) => i.path[0])).toEqual(['name', 'balance', 'annualReturn', 'monthlyContribution'])
})

it('ignores growth fields for things that do not grow', () => {
  const car = assetSchema.parse({ ...emptyForm, name: 'Car', balance: '30000', investment: false, annualReturn: 'junk' })
  expect(car).toMatchObject({ annualReturn: 0, monthlyContribution: 0 })
})

it('works out contributions from salary only for EPF', () => {
  const contribution = (name: string) =>
    assetSchema.parse({ ...emptyForm, name, balance: '1', fromSalary: true, monthlyContribution: '50' }).monthlyContribution
  expect(['EPF', 'kwsp akaun 1', 'ASB', 'Bank'].map(contribution)).toEqual(['epf', 'epf', 50, 50])
})

it('has valid presets once a balance is entered', () => {
  for (const p of assetPresets()) expect(assetSchema.safeParse({ ...p, balance: '1' }).success).toBe(true)
})

it('explains the suggested return, matching the preset', () => {
  for (const name of ['EPF', 'ASB', 'Tabung Haji']) {
    const preset = assetPresets().find((p) => p.name === name)!
    expect(returnInfo(name)?.title).toBe(`Why ${preset.annualReturn}% for ${name}?`)
  }
  expect(['kwsp', 'my asb', 'ASB 2', 'ASB2', 'Bank', ''].map((name) => Boolean(returnInfo(name)))).toEqual([true, true, false, false, false, false])
})

it('never counts a car or property as liquid or towards retirement', () => {
  for (const name of ['Car', 'Property', 'my house', 'Kereta']) {
    expect(assetSchema.parse({ ...emptyForm, name, balance: '1', annualReturn: '5' })).toMatchObject({ liquid: false, investment: false, annualReturn: 0 })
  }
  expect(['House deposit', 'Property fund', 'Car savings', 'Tabung rumah', 'Card', 'Gold'].filter(isCarOrProperty)).toEqual([])
})
