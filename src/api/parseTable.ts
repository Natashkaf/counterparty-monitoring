import type { ColumnMapping, UploadPreview } from './types'

export function parseCsv(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, '')
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i]
    const next = source[i + 1]
    if (quoted) {
      if (char === '"' && next === '"') {
        cell += '"'
        i += 1
      } else if (char === '"') {
        quoted = false
      } else {
        cell += char
      }
      continue
    }
    if (char === '"') {
      quoted = true
      continue
    }
    if (char === ',' || char === ';') {
      row.push(cell.trim())
      cell = ''
      continue
    }
    if (char === '\n') {
      row.push(cell.trim())
      if (row.some((value) => value.length > 0)) rows.push(row)
      row = []
      cell = ''
      continue
    }
    if (char === '\r') continue
    cell += char
  }

  row.push(cell.trim())
  if (row.some((value) => value.length > 0)) rows.push(row)
  return rows
}

function normalizeHeader(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '_')
}

function findColumn(headers: string[], aliases: string[]): number {
  const normalized = headers.map(normalizeHeader)
  for (const alias of aliases) {
    const index = normalized.indexOf(alias)
    if (index >= 0) return index
  }
  return -1
}

export function suggestMapping(headers: string[]): ColumnMapping {
  return {
    number: findColumn(headers, [
      'number',
      'номер',
      'номер_договора',
      'contract',
      'договор',
      'contract_number',
    ]),
    inn: findColumn(headers, ['inn', 'инн']),
    ownerEmail: findColumn(headers, [
      'owner_email',
      'owner',
      'email',
      'email_ответственного',
      'ответственный',
      'сотрудник',
    ]),
    name: findColumn(headers, ['name', 'название', 'наименование', 'company']),
    title: findColumn(headers, ['title', 'предмет', 'предмет_договора', 'contract_title']),
  }
}

export function mappingIssues(mapping: ColumnMapping): string[] {
  const issues: string[] = []
  if (mapping.number < 0) issues.push('Не найдена колонка номера договора')
  if (mapping.inn < 0) issues.push('Не найдена колонка ИНН')
  if (mapping.ownerEmail < 0) issues.push('Не найдена колонка ответственного сотрудника')
  return issues
}

export async function parseSpreadsheet(file: File): Promise<{
  kind: 'csv' | 'xlsx'
  rows: string[][]
}> {
  const lower = file.name.toLowerCase()
  if (lower.endsWith('.csv')) {
    return { kind: 'csv', rows: parseCsv(await file.text()) }
  }
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    const XLSX = await import('xlsx')
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'array' })
    const firstSheet = workbook.SheetNames[0]
    if (!firstSheet) {
      throw new Error('В книге Excel нет листов')
    }
    const sheet = workbook.Sheets[firstSheet]
    const raw = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(sheet, {
      header: 1,
      raw: false,
      defval: '',
    })
    const rows = raw
      .map((line) => line.map((cell) => String(cell ?? '').trim()))
      .filter((line) => line.some((cell) => cell.length > 0))
    return { kind: 'xlsx', rows }
  }
  throw new Error('Нужен файл CSV или Excel')
}

export async function previewSpreadsheet(file: File): Promise<UploadPreview> {
  const parsed = await parseSpreadsheet(file)
  if (parsed.rows.length < 1) {
    throw new Error('Файл пустой')
  }
  const headers = parsed.rows[0]
  const suggestedMapping = suggestMapping(headers)
  return {
    filename: file.name,
    kind: parsed.kind,
    headers,
    rows: parsed.rows.slice(1, 9),
    suggestedMapping,
    issues: mappingIssues(suggestedMapping),
  }
}
