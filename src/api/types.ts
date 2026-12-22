export type Role = 'employee' | 'admin'

export type Severity = 'critical' | 'high' | 'low'

export type CounterpartyStatus =
  | 'Действующее'
  | 'В стадии ликвидации'
  | 'Ликвидировано'
  | 'Банкротство'
  | 'Прекратило деятельность'

export type SyncStatus = 'ok' | 'changed' | 'liquidated' | 'error'

export interface User {
  id: string
  fullName: string
  email: string
  role: Role
}

export interface Counterparty {
  id: string
  inn: string
  ogrn: string
  kpp: string
  name: string
  legalAddress: string
  director: string
  status: CounterpartyStatus
  statusDate: string
  lastSyncAt: string | null
  syncStatus: SyncStatus
  llmHint: string | null
}

export interface Contract {
  id: string
  number: string
  counterpartyId: string
  ownerUserId: string
  uploadedAt: string
}

export interface ChangeEvent {
  id: string
  contractId: string
  counterpartyId: string
  field: string
  fieldLabel: string
  oldValue: string
  newValue: string
  severity: Severity
  detectedAt: string
  llmText: string
  llmHint: string | null
  acknowledged: boolean
}

export interface UploadRowError {
  row: number
  message: string
}

export interface UploadResult {
  filename: string
  rowsOk: number
  rowsError: number
  errors: UploadRowError[]
}

export interface UploadBatch {
  id: string
  filename: string
  uploadedBy: string
  uploadedAt: string
  rowsOk: number
  rowsError: number
}

export interface SyncJob {
  id: string
  startedAt: string
  finishedAt: string | null
  status: 'running' | 'done' | 'error'
  checked: number
  changed: number
  failed: number
}

export interface LiquidatedRow {
  company: string
  inn: string
  contractNumber: string
  ownerName: string
  status: CounterpartyStatus
  statusDate: string
}

export interface Summary {
  period: 'daily' | 'weekly'
  generatedAt: string
  summaryText: string
  eventIds: string[]
}

export interface ChangeFilters {
  unreadOnly: boolean
  severity: Severity | 'all'
  from: string
  to: string
}
