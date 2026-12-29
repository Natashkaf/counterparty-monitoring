import { beforeEach, describe, expect, it } from 'vitest'
import * as XLSX from 'xlsx'
import { getContracts, login, previewUpload, resetDemoData, uploadContracts } from './client'
import { USER_KEY } from './store'

async function asUser(email: string) {
  const user = await login(email, 'demo')
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  return user
}

function csvFile(name: string, body: string) {
  return new File([body], name, { type: 'text/csv' })
}

function xlsxFile(name: string, rows: string[][]) {
  const sheet = XLSX.utils.aoa_to_sheet(rows)
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, 'contracts')
  const buffer = XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
  return new File([buffer], name, {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
}

describe('contract uploads', () => {
  beforeEach(() => {
    localStorage.clear()
    resetDemoData()
  })

  it('previews and imports a CSV list', async () => {
    await asUser('ivanov@demo.local')
    const file = csvFile(
      'new-contracts.csv',
      'number,inn,owner_email,name,title\nД-9101,7707083893,ivanov@demo.local,ПАО Сбербанк,Новый договор CSV\n',
    )

    const preview = await previewUpload(file)
    expect(preview.kind).toBe('csv')
    expect(preview.issues).toEqual([])

    const result = await uploadContracts(file, preview.suggestedMapping)
    expect(result.rowsOk).toBe(1)
    expect(result.rowsError).toBe(0)

    const contracts = await getContracts({ query: 'Д-9101', page: 1, pageSize: 10 })
    expect(Array.isArray(contracts)).toBe(false)
    if (!Array.isArray(contracts)) {
      expect(contracts.items.some((row) => row.number === 'Д-9101')).toBe(true)
    }
  })

  it('previews and imports an XLSX list', async () => {
    await asUser('ivanov@demo.local')
    const file = xlsxFile('new-contracts.xlsx', [
      ['number', 'inn', 'owner_email', 'name', 'title'],
      ['Д-9102', '7736050003', 'ivanov@demo.local', 'ПАО Газпром', 'Новый договор XLSX'],
    ])

    const preview = await previewUpload(file)
    expect(preview.kind).toBe('xlsx')
    expect(preview.headers[0]).toBe('number')

    const result = await uploadContracts(file, preview.suggestedMapping)
    expect(result.rowsOk).toBe(1)
    expect(result.rowsError).toBe(0)

    const contracts = await getContracts({ query: 'Д-9102', page: 1, pageSize: 10 })
    expect(Array.isArray(contracts)).toBe(false)
    if (!Array.isArray(contracts)) {
      expect(contracts.items.some((row) => row.number === 'Д-9102')).toBe(true)
    }
  })
})
