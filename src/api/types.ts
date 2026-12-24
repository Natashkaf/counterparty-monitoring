export type Role = 'employee' | 'admin'

export type Severity = 'critical' | 'high' | 'low'

export type CounterpartyStatus =
  | 'Действующее'
  | 'В стадии ликвидации'
  | 'Ликвидировано'
  | 'Банкротство'
  | 'Прекратило деятельность'

export type SyncStatus = 'ok' | 'changed' | 'liquidated' | 'error'

export type NotificationChannel = 'in_app' | 'email'

export interface User {
  id: string
  fullName: string
  email: string
  role: Role
  active: boolean
}

export interface Counterparty {
  id: string
  inn: string
  ogrn: string
  kpp: string
  name: string
  shortName: string
  legalAddress: string
  director: string
  status: CounterpartyStatus
  statusDate: string
  lastSyncAt: string | null
  lastReconciledAt: string | null
  syncStatus: SyncStatus
  llmHint: string | null
}

export interface OfficialRecord {
  inn: string
  ogrn: string
  kpp: string
  name: string
  shortName: string
  legalAddress: string
  director: string
  status: CounterpartyStatus
  statusDate: string
  available: boolean
}

export interface Contract {
  id: string
  number: string
  counterpartyId: string
  ownerUserId: string
  uploadedAt: string
  title: string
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

export interface AppNotification {
  id: string
  userId: string
  changeId: string | null
  counterpartyId: string | null
  title: string
  body: string
  severity: Severity
  createdAt: string
  read: boolean
  channel: NotificationChannel
}

export interface TaskItem {
  id: string
  userId: string
  title: string
  dueAt: string
  relatedPath: string
  done: boolean
}

export interface CheckRecord {
  id: string
  counterpartyId: string
  inn: string
  checkedAt: string
  result: SyncStatus
  source: 'demo-egrul'
}

export interface SystemError {
  id: string
  at: string
  source: string
  message: string
  resolved: boolean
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
  counterpartyId: string
  ownerName: string
  status: CounterpartyStatus
  statusDate: string
  severity: Severity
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

export interface ContractQuery {
  query?: string
  status?: SyncStatus | 'all'
  ownerUserId?: string | 'all'
  sortBy?: 'number' | 'name' | 'inn' | 'status' | 'lastSyncAt' | 'owner'
  sortDir?: 'asc' | 'desc'
  page?: number
  pageSize?: number
}

export interface PagedResult<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface ContractRow extends Contract {
  counterparty: Counterparty
  ownerName: string
}

export interface ChangeRow extends ChangeEvent {
  contractNumber: string
  contractTitle: string
  counterpartyName: string
  counterpartyInn: string
}

export interface DashboardData {
  contractsTotal: number
  counterpartiesTotal: number
  changesTotal: number
  criticalTotal: number
  liquidatedThisMonth: number
  unreadTotal: number
  latestEvents: ChangeRow[]
  tasks: TaskItem[]
  summary: Summary
}

export interface AnalyticsData {
  severity: Record<Severity, number>
  checks: CheckRecord[]
  contractsTotal: number
  changesTotal: number
  acknowledgedTotal: number
  unreadTotal: number
  fieldCounts: Array<{ fieldLabel: string; count: number }>
}

export interface UploadPreview {
  filename: string
  kind: 'csv' | 'xlsx'
  headers: string[]
  rows: string[][]
  suggestedMapping: ColumnMapping
  issues: string[]
}

export interface ColumnMapping {
  number: number
  inn: number
  ownerEmail: number
  name: number
  title: number
}

export interface SearchHit {
  id: string
  kind: 'contract' | 'counterparty' | 'change'
  title: string
  subtitle: string
  path: string
}
