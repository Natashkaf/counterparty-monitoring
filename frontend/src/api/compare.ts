import { isLiquidatedStatus } from './labels'
import type { Counterparty, OfficialRecord, Severity } from './types'

export const REQUISITE_FIELDS = [
  { field: 'name', fieldLabel: 'наименование', key: 'name' },
  { field: 'shortName', fieldLabel: 'краткое наименование', key: 'shortName' },
  { field: 'legal_address', fieldLabel: 'юридический адрес', key: 'legalAddress' },
  { field: 'director', fieldLabel: 'руководитель', key: 'director' },
  { field: 'status', fieldLabel: 'статус', key: 'status' },
  { field: 'kpp', fieldLabel: 'КПП', key: 'kpp' },
  { field: 'ogrn', fieldLabel: 'ОГРН', key: 'ogrn' },
] as const

export interface RequisiteDiff {
  field: string
  fieldLabel: string
  oldValue: string
  newValue: string
}

function normalize(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

export function compareRequisites(
  current: Pick<
    Counterparty,
    'name' | 'shortName' | 'legalAddress' | 'director' | 'status' | 'kpp' | 'ogrn'
  >,
  official: Pick<
    OfficialRecord,
    'name' | 'shortName' | 'legalAddress' | 'director' | 'status' | 'kpp' | 'ogrn'
  >,
): RequisiteDiff[] {
  const diffs: RequisiteDiff[] = []
  for (const item of REQUISITE_FIELDS) {
    const oldValue = normalize(String(current[item.key] ?? ''))
    const newValue = normalize(String(official[item.key] ?? ''))
    if (oldValue !== newValue) {
      diffs.push({
        field: item.field,
        fieldLabel: item.fieldLabel,
        oldValue,
        newValue,
      })
    }
  }
  return diffs
}

export function severityForDiff(diff: RequisiteDiff): Severity {
  if (diff.field === 'status') {
    if (isLiquidatedStatus(diff.newValue as Counterparty['status'])) return 'critical'
    return 'high'
  }
  if (diff.field === 'director' || diff.field === 'legal_address') return 'high'
  return 'low'
}

export function explainDiff(
  counterpartyName: string,
  diff: RequisiteDiff,
): { llmText: string; llmHint: string | null } {
  const name = counterpartyName
  const oldValue = diff.oldValue
  const newValue = diff.newValue
  let llmText = `У ${name} изменилось поле «${diff.fieldLabel}»: было «${oldValue}», стало «${newValue}».`
  if (diff.field === 'director') {
    llmText = `Руководитель ${name} сменился с «${oldValue}» на «${newValue}».`
  } else if (diff.field === 'legal_address') {
    llmText = `Юридический адрес ${name} сменился с «${oldValue}» на «${newValue}».`
  } else if (diff.field === 'name' || diff.field === 'shortName') {
    llmText = `Наименование сменилось с «${oldValue}» на «${newValue}».`
  } else if (diff.field === 'status') {
    llmText = `Статус ${name} сменился с «${oldValue}» на «${newValue}».`
  }

  let llmHint: string | null = null
  if (diff.field === 'status' && isLiquidatedStatus(diff.newValue as Counterparty['status'])) {
    llmHint = 'Остановите новые оплаты, сверьте акты и передайте договор юристу.'
  } else if (diff.field === 'legal_address' || diff.field === 'director') {
    llmHint = 'Обновите реквизиты в договоре и проверьте полномочия подписанта.'
  } else if (diff.field === 'name' || diff.field === 'shortName') {
    llmHint = 'Проверьте, что в договоре указано актуальное наименование.'
  }
  return { llmText, llmHint }
}
