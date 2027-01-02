import type { ChangeRow, Summary } from './types'

const LLM_BASE = '/llm'

async function postJson<T>(path: string, body: unknown): Promise<T | null> {
  try {
    const response = await fetch(`${LLM_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!response.ok) return null
    return (await response.json()) as T
  } catch {
    return null
  }
}

export async function requestExplain(input: {
  field: string
  fieldLabel: string
  oldValue: string
  newValue: string
  counterpartyName: string
  contractNumber?: string
  statusDate?: string
}): Promise<{ llmText: string; llmHint: string | null } | null> {
  const explained = await postJson<{ llm_text: string }>('/explain', {
    field: input.field,
    field_label: input.fieldLabel,
    old_value: input.oldValue,
    new_value: input.newValue,
    counterparty_name: input.counterpartyName,
    contract_number: input.contractNumber,
    status_date: input.statusDate,
  })
  if (!explained?.llm_text) return null

  const advised = await postJson<{ llm_hint: string | null }>('/advise', {
    status: input.field === 'status' ? input.newValue : 'Действующее',
    counterparty_name: input.counterpartyName,
    contract_number: input.contractNumber,
    field: input.field,
  })

  return {
    llmText: explained.llm_text,
    llmHint: advised?.llm_hint ?? null,
  }
}

export async function requestSummary(
  period: Summary['period'],
  events: ChangeRow[],
  scopeLabel: string,
): Promise<string | null> {
  const result = await postJson<{ summary_text: string }>('/summary', {
    period,
    scope_label: scopeLabel,
    events: events.map((event) => ({
      counterparty_name: event.counterpartyName,
      contract_number: event.contractNumber,
      field_label: event.fieldLabel,
      old_value: event.oldValue,
      new_value: event.newValue,
      severity: event.severity,
      acknowledged: event.acknowledged,
      inn: event.counterpartyInn,
    })),
  })
  return result?.summary_text ?? null
}

export async function requestAdvice(input: {
  status: string
  counterpartyName: string
  contractNumber?: string
}): Promise<string | null> {
  const result = await postJson<{ llm_hint: string | null }>('/advise', {
    status: input.status,
    counterparty_name: input.counterpartyName,
    contract_number: input.contractNumber,
  })
  return result?.llm_hint ?? null
}
