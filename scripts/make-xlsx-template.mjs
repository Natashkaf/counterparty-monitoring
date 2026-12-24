import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as XLSX from 'xlsx'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rows = [
  ['number', 'inn', 'owner_email', 'name', 'title'],
  ['Д-1001', '7707083893', 'ivanov@demo.local', 'ПАО Сбербанк', 'Расчётно-кассовое обслуживание'],
  ['Д-1002', '7736050003', 'ivanov@demo.local', 'ПАО Газпром', 'Поставка газа'],
]
const sheet = XLSX.utils.aoa_to_sheet(rows)
const book = XLSX.utils.book_new()
XLSX.utils.book_append_sheet(book, sheet, 'contracts')
const out = path.join(root, 'public', 'contracts-template.xlsx')
fs.writeFileSync(out, XLSX.write(book, { type: 'buffer', bookType: 'xlsx' }))
console.log(out)
