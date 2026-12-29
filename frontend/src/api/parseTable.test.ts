import { describe, expect, it } from 'vitest'
import { parseCsv, suggestMapping } from './parseTable'

describe('parseCsv', () => {
  it('parses quoted commas and semicolon files', () => {
    const rows = parseCsv('number,inn,owner_email,name\n"Д-1","7707083893","ivanov@demo.local","ПАО, Сбербанк"\n')
    expect(rows[1]?.[3]).toBe('ПАО, Сбербанк')
    const semi = parseCsv('number;inn;owner_email\nД-2;7736050003;ivanov@demo.local')
    expect(semi[1]?.[1]).toBe('7736050003')
  })
})

describe('suggestMapping', () => {
  it('maps Russian and English headers', () => {
    const mapping = suggestMapping(['Номер', 'ИНН', 'owner_email', 'Наименование'])
    expect(mapping.number).toBe(0)
    expect(mapping.inn).toBe(1)
    expect(mapping.ownerEmail).toBe(2)
    expect(mapping.name).toBe(3)
  })
})
