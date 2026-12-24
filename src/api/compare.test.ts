import { describe, expect, it } from 'vitest'
import { compareRequisites, severityForDiff } from './compare'

describe('compareRequisites', () => {
  it('detects structured requisite differences without an LLM', () => {
    const diffs = compareRequisites(
      {
        name: 'ПАО Сбербанк',
        shortName: 'Сбербанк',
        legalAddress: 'г. Москва, ул. Вавилова, д. 19',
        director: 'Греф Г. О.',
        status: 'Действующее',
        kpp: '773601001',
        ogrn: '1027700132195',
      },
      {
        name: 'ПАО Сбербанк',
        shortName: 'Сбербанк',
        legalAddress: 'г. Москва, ул. Вавилова, д. 19',
        director: 'Греф Герман Оскарович',
        status: 'Действующее',
        kpp: '773601001',
        ogrn: '1027700132195',
      },
    )
    expect(diffs).toHaveLength(1)
    expect(diffs[0]?.field).toBe('director')
    expect(severityForDiff(diffs[0]!)).toBe('high')
  })

  it('marks liquidation as critical', () => {
    expect(
      severityForDiff({
        field: 'status',
        fieldLabel: 'статус',
        oldValue: 'Действующее',
        newValue: 'Ликвидировано',
      }),
    ).toBe('critical')
  })
})
