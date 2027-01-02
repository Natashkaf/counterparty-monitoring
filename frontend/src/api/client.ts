import { compareRequisites, explainDiff, severityForDiff } from './compare'
import { requestAdvice, requestExplain, requestSummary } from './llm'
import { CURRENT_MONTH, isLiquidatedStatus } from './labels'
import { mappingIssues, parseSpreadsheet, previewSpreadsheet } from './parseTable'
import {
  currentUser,
  delay,
  innIsValid,
  readStore,
  requireAdmin,
  resetDemoData as resetStore,
  visibleContracts,
  visibleCounterparties,
  visibleCounterpartyIds,
  writeStore,
} from './store'
import type { Store } from './seed'
import type {
  AnalyticsData,
  AppNotification,
  ChangeFilters,
  ChangeRow,
  CheckRecord,
  ColumnMapping,
  ContractQuery,
  ContractRow,
  Counterparty,
  DashboardData,
  LiquidatedRow,
  PagedResult,
  Role,
  SearchHit,
  Severity,
  Summary,
  SyncJob,
  SystemError,
  TaskItem,
  UploadBatch,
  UploadPreview,
  UploadResult,
  UploadRowError,
  User,
} from './types'

function contractRows(store: Store, user: User): ContractRow[] {
  return visibleContracts(store, user).map((contract) => {
    const counterparty = store.counterparties.find((item) => item.id === contract.counterpartyId)
    const owner = store.users.find((item) => item.id === contract.ownerUserId)
    if (!counterparty || !owner) {
      throw new Error('Повреждённые демо-данные')
    }
    return { ...contract, counterparty, ownerName: owner.fullName }
  })
}

function changeRows(store: Store, user: User): ChangeRow[] {
  const contractIds = new Set(visibleContracts(store, user).map((item) => item.id))
  return store.changes
    .filter((event) => contractIds.has(event.contractId))
    .map((event) => {
      const contract = store.contracts.find((item) => item.id === event.contractId)
      const counterparty = store.counterparties.find((item) => item.id === event.counterpartyId)
      if (!contract || !counterparty) {
        throw new Error('Повреждённые демо-данные')
      }
      return {
        ...event,
        contractNumber: contract.number,
        contractTitle: contract.title,
        counterpartyName: counterparty.name,
        counterpartyInn: counterparty.inn,
      }
    })
    .sort((a, b) => b.detectedAt.localeCompare(a.detectedAt))
}

function visibleNotifications(store: Store, user: User): AppNotification[] {
  if (user.role === 'admin') return store.notifications
  return store.notifications.filter((item) => item.userId === user.id)
}

async function buildSummary(
  period: 'daily' | 'weekly',
  events: ChangeRow[],
  user: User,
): Promise<Summary> {
  const critical = events.filter((event) => event.severity === 'critical')
  const unread = events.filter((event) => !event.acknowledged)
  const horizon = period === 'daily' ? 'день' : 'неделю'
  const scopeLabel = user.role === 'admin' ? 'всем договорам' : 'вашим договорам'
  const top = critical[0] ?? unread[0] ?? events[0]
  const focus = top
    ? ` В первую очередь: ${top.counterpartyName}, ${top.fieldLabel}, договор ${top.contractNumber}.`
    : ' Новых отклонений нет.'
  const fallback = `За ${horizon} по ${scopeLabel}: событий ${events.length}, непрочитанных ${unread.length}, критичных ${critical.length}.${focus}`
  const summaryText = (await requestSummary(period, events, scopeLabel)) ?? fallback
  return {
    period,
    generatedAt: new Date().toISOString(),
    summaryText,
    eventIds: events.map((event) => event.id),
  }
}

export async function login(email: string, password: string): Promise<User> {
  await delay()
  const store = readStore()
  const user = store.users.find((item) => item.email === email.trim().toLowerCase())
  if (!user || !user.active || store.passwords[user.email] !== password) {
    throw new Error('Неверный логин или пароль')
  }
  return user
}

export async function getContracts(
  query: string | ContractQuery = '',
): Promise<ContractRow[] | PagedResult<ContractRow>> {
  await delay()
  const store = readStore()
  const user = currentUser()
  const options: ContractQuery = typeof query === 'string' ? { query } : query
  const needle = (options.query ?? '').trim().toLowerCase()
  let rows = contractRows(store, user).filter((row) => {
    if (needle) {
      const hay = [row.number, row.title, row.counterparty.inn, row.counterparty.name, row.ownerName]
        .join(' ')
        .toLowerCase()
      if (!hay.includes(needle)) return false
    }
    if (options.status && options.status !== 'all' && row.counterparty.syncStatus !== options.status) {
      return false
    }
    if (
      options.ownerUserId &&
      options.ownerUserId !== 'all' &&
      row.ownerUserId !== options.ownerUserId
    ) {
      return false
    }
    return true
  })

  const sortBy = options.sortBy ?? 'number'
  const dir = options.sortDir === 'desc' ? -1 : 1
  rows = [...rows].sort((a, b) => {
    const pick = (row: ContractRow) => {
      if (sortBy === 'name') return row.counterparty.name
      if (sortBy === 'inn') return row.counterparty.inn
      if (sortBy === 'status') return row.counterparty.syncStatus
      if (sortBy === 'lastSyncAt') return row.counterparty.lastSyncAt ?? ''
      if (sortBy === 'owner') return row.ownerName
      return row.number
    }
    return pick(a).localeCompare(pick(b), 'ru') * dir
  })

  if (typeof query === 'string' && options.page == null) {
    return rows
  }

  const pageSize = options.pageSize ?? 8
  const page = Math.max(1, options.page ?? 1)
  const start = (page - 1) * pageSize
  return {
    items: rows.slice(start, start + pageSize),
    total: rows.length,
    page,
    pageSize,
  }
}

export async function getUsersDirectory(): Promise<User[]> {
  await delay(80)
  currentUser()
  return readStore().users.filter((item) => item.active)
}

export async function getCounterparty(id: string): Promise<{
  counterparty: Counterparty
  contracts: ContractRow[]
  history: ChangeRow[]
}> {
  await delay()
  const store = readStore()
  const user = currentUser()
  const contracts = contractRows(store, user).filter((item) => item.counterpartyId === id)
  const counterparty = store.counterparties.find((item) => item.id === id)
  if (!counterparty || contracts.length === 0) {
    throw new Error('Карточка недоступна')
  }
  const allowedContracts = new Set(contracts.map((item) => item.id))
  return {
    counterparty,
    contracts,
    history: changeRows(store, user).filter(
      (event) => event.counterpartyId === id && allowedContracts.has(event.contractId),
    ),
  }
}

export async function getChanges(filters: ChangeFilters): Promise<ChangeRow[]> {
  await delay()
  const store = readStore()
  const user = currentUser()
  return changeRows(store, user).filter((event) => {
    if (filters.unreadOnly && event.acknowledged) return false
    if (filters.severity !== 'all' && event.severity !== filters.severity) return false
    if (filters.from && event.detectedAt.slice(0, 10) < filters.from) return false
    if (filters.to && event.detectedAt.slice(0, 10) > filters.to) return false
    return true
  })
}

export async function getChange(id: string): Promise<ChangeRow> {
  await delay(80)
  const store = readStore()
  const user = currentUser()
  const event = changeRows(store, user).find((item) => item.id === id)
  if (!event) throw new Error('Событие недоступно')
  return event
}

export async function getUnreadCount(): Promise<number> {
  const store = readStore()
  const user = currentUser()
  return visibleNotifications(store, user).filter((event) => !event.read).length
}

export async function getUnackedCount(): Promise<number> {
  const store = readStore()
  const user = currentUser()
  return changeRows(store, user).filter((event) => !event.acknowledged).length
}

export async function acknowledgeChange(id: string): Promise<void> {
  await delay(140)
  const store = readStore()
  const user = currentUser()
  const allowed = new Set(changeRows(store, user).map((event) => event.id))
  if (!allowed.has(id)) {
    throw new Error('Событие недоступно')
  }
  store.changes = store.changes.map((event) =>
    event.id === id ? { ...event, acknowledged: true } : event,
  )
  store.notifications = store.notifications.map((item) =>
    item.changeId === id ? { ...item, read: true } : item,
  )
  writeStore(store)
}

export async function getLiquidated(month: string): Promise<LiquidatedRow[]> {
  await delay()
  const store = readStore()
  const user = currentUser()
  const rows: LiquidatedRow[] = []

  for (const contract of visibleContracts(store, user)) {
    const counterparty = store.counterparties.find((item) => item.id === contract.counterpartyId)
    const owner = store.users.find((item) => item.id === contract.ownerUserId)
    if (!counterparty || !owner) continue
    if (!isLiquidatedStatus(counterparty.status)) continue
    if (!counterparty.statusDate.startsWith(month)) continue
    rows.push({
      company: counterparty.name,
      inn: counterparty.inn,
      contractNumber: contract.number,
      counterpartyId: counterparty.id,
      ownerName: owner.fullName,
      status: counterparty.status,
      statusDate: counterparty.statusDate,
      severity: 'critical',
    })
  }

  return rows
}

export async function getSummary(period: 'daily' | 'weekly'): Promise<Summary> {
  await delay()
  const store = readStore()
  const user = currentUser()
  return await buildSummary(period, changeRows(store, user), user)
}

export async function getDashboard(): Promise<DashboardData> {
  await delay()
  const store = readStore()
  const user = currentUser()
  const contracts = visibleContracts(store, user)
  const counterparties = visibleCounterparties(store, user)
  const events = changeRows(store, user)
  const liquidated = counterparties.filter(
    (item) => isLiquidatedStatus(item.status) && item.statusDate.startsWith(CURRENT_MONTH),
  )
  return {
    contractsTotal: contracts.length,
    counterpartiesTotal: counterparties.length,
    changesTotal: events.length,
    criticalTotal: events.filter((item) => item.severity === 'critical').length,
    liquidatedThisMonth: liquidated.length,
    unreadTotal: visibleNotifications(store, user).filter((item) => !item.read).length,
    latestEvents: events.slice(0, 5),
    tasks: store.tasks.filter((item) => item.userId === user.id && !item.done),
    summary: await buildSummary('daily', events, user),
  }
}

export async function getAnalytics(): Promise<AnalyticsData> {
  await delay()
  const store = readStore()
  const user = currentUser()
  const events = changeRows(store, user)
  const ids = visibleCounterpartyIds(store, user)
  const fieldMap = new Map<string, number>()
  for (const event of events) {
    fieldMap.set(event.fieldLabel, (fieldMap.get(event.fieldLabel) ?? 0) + 1)
  }
  const severity: Record<Severity, number> = { critical: 0, high: 0, low: 0 }
  for (const event of events) severity[event.severity] += 1
  return {
    severity,
    checks: store.checks.filter((item) => ids.has(item.counterpartyId)).slice(0, 20),
    contractsTotal: visibleContracts(store, user).length,
    changesTotal: events.length,
    acknowledgedTotal: events.filter((item) => item.acknowledged).length,
    unreadTotal: events.filter((item) => !item.acknowledged).length,
    fieldCounts: [...fieldMap.entries()].map(([fieldLabel, count]) => ({ fieldLabel, count })),
  }
}

export async function previewUpload(file: File): Promise<UploadPreview> {
  await delay(120)
  currentUser()
  return previewSpreadsheet(file)
}

export async function uploadContracts(
  file: File,
  mapping?: ColumnMapping,
): Promise<UploadResult> {
  await delay(280)
  const store = readStore()
  const user = currentUser()
  const parsed = await parseSpreadsheet(file)
  if (parsed.rows.length < 2) {
    throw new Error('В файле нет строк с договорами')
  }
  const headers = parsed.rows[0]
  const resolved =
    mapping ??
    ({
      number: headers.findIndex((cell) => cell.trim().toLowerCase() === 'number'),
      inn: headers.findIndex((cell) => cell.trim().toLowerCase() === 'inn'),
      ownerEmail: headers.findIndex((cell) => cell.trim().toLowerCase() === 'owner_email'),
      name: headers.findIndex((cell) => cell.trim().toLowerCase() === 'name'),
      title: headers.findIndex((cell) => cell.trim().toLowerCase() === 'title'),
    } satisfies ColumnMapping)

  const issues = mappingIssues(resolved)
  if (issues.length > 0) {
    throw new Error(issues.join('. '))
  }

  const errors: UploadRowError[] = []
  let rowsOk = 0

  parsed.rows.slice(1).forEach((cells, index) => {
    const rowNumber = index + 2
    const number = String(cells[resolved.number] ?? '').trim()
    const inn = String(cells[resolved.inn] ?? '').replace(/\s/g, '')
    const ownerEmail = String(cells[resolved.ownerEmail] ?? '')
      .trim()
      .toLowerCase()
    const name = resolved.name >= 0 ? String(cells[resolved.name] ?? '').trim() : ''
    const title = resolved.title >= 0 ? String(cells[resolved.title] ?? '').trim() : ''

    if (!number) {
      errors.push({ row: rowNumber, message: 'Нет номера договора' })
      return
    }
    if (!innIsValid(inn)) {
      errors.push({ row: rowNumber, message: `Битый ИНН: ${inn || 'пусто'}` })
      return
    }
    const owner = store.users.find((item) => item.email === ownerEmail)
    if (!owner) {
      errors.push({ row: rowNumber, message: 'Нет ответственного сотрудника' })
      return
    }
    if (user.role !== 'admin' && owner.id !== user.id) {
      errors.push({ row: rowNumber, message: 'Можно загружать только свои договоры' })
      return
    }

    let counterparty = store.counterparties.find((item) => item.inn === inn)
    if (!counterparty) {
      counterparty = {
        id: `cp-${Date.now()}-${index}`,
        inn,
        ogrn: '—',
        kpp: '—',
        name: name || `Контрагент ${inn}`,
        shortName: name || `Контрагент ${inn}`,
        legalAddress: '—',
        director: '—',
        status: 'Действующее',
        statusDate: '2026-12-01',
        lastSyncAt: null,
        lastReconciledAt: null,
        syncStatus: 'ok',
        llmHint: null,
      }
      store.counterparties.push(counterparty)
      store.official.push({
        inn,
        ogrn: '—',
        kpp: '—',
        name: counterparty.name,
        shortName: counterparty.shortName,
        legalAddress: '—',
        director: '—',
        status: 'Действующее',
        statusDate: '2026-12-01',
        available: true,
      })
    }

    const exists = store.contracts.some(
      (item) => item.number === number && item.counterpartyId === counterparty.id,
    )
    if (!exists) {
      store.contracts.push({
        id: `c-${Date.now()}-${index}`,
        number,
        title: title || `Договор ${number}`,
        counterpartyId: counterparty.id,
        ownerUserId: owner.id,
        uploadedAt: new Date().toISOString().slice(0, 10),
      })
    }
    rowsOk += 1
  })

  store.uploads.unshift({
    id: `up-${Date.now()}`,
    filename: file.name,
    uploadedBy: user.id,
    uploadedAt: new Date().toISOString(),
    rowsOk,
    rowsError: errors.length,
  })
  writeStore(store)

  return { filename: file.name, rowsOk, rowsError: errors.length, errors }
}

export async function getUploads(): Promise<Array<UploadBatch & { uploadedByName: string }>> {
  await delay()
  requireAdmin()
  const store = readStore()
  return store.uploads.map((batch) => ({
    ...batch,
    uploadedByName:
      store.users.find((item) => item.id === batch.uploadedBy)?.fullName ?? batch.uploadedBy,
  }))
}

export async function getSyncJobs(): Promise<SyncJob[]> {
  await delay()
  requireAdmin()
  return readStore().jobs
}

export async function getSystemErrors(): Promise<SystemError[]> {
  await delay()
  requireAdmin()
  return readStore().errors
}

export async function resolveSystemError(id: string): Promise<void> {
  await delay(120)
  requireAdmin()
  const store = readStore()
  store.errors = store.errors.map((item) => (item.id === id ? { ...item, resolved: true } : item))
  writeStore(store)
}

export async function getAdminUsers(): Promise<User[]> {
  await delay()
  requireAdmin()
  return readStore().users
}

export async function updateUserRole(userId: string, role: Role): Promise<User> {
  await delay()
  requireAdmin()
  const store = readStore()
  const target = store.users.find((item) => item.id === userId)
  if (!target) throw new Error('Пользователь не найден')
  const admins = store.users.filter((item) => item.role === 'admin' && item.active)
  if (target.role === 'admin' && role !== 'admin' && admins.length < 2) {
    throw new Error('Нельзя снять роль с последнего администратора')
  }
  target.role = role
  writeStore(store)
  return target
}

export async function setUserActive(userId: string, active: boolean): Promise<void> {
  await delay()
  const actor = requireAdmin()
  const store = readStore()
  const target = store.users.find((item) => item.id === userId)
  if (!target) throw new Error('Пользователь не найден')
  if (target.id === actor.id && !active) {
    throw new Error('Нельзя отключить собственную учётную запись')
  }
  target.active = active
  writeStore(store)
}

export async function assignContractOwner(contractId: string, ownerUserId: string): Promise<void> {
  await delay()
  requireAdmin()
  const store = readStore()
  const owner = store.users.find((item) => item.id === ownerUserId && item.active)
  if (!owner) throw new Error('Сотрудник недоступен')
  const contract = store.contracts.find((item) => item.id === contractId)
  if (!contract) throw new Error('Договор не найден')
  contract.ownerUserId = ownerUserId
  writeStore(store)
}

export async function runSync(): Promise<SyncJob> {
  await delay(500)
  requireAdmin()
  const store = readStore()
  const startedAt = new Date().toISOString()
  let changed = 0
  let failed = 0

  for (const counterparty of store.counterparties) {
    const official = store.official.find((item) => item.inn === counterparty.inn)
    const checkedAt = new Date().toISOString()
    if (!official || !official.available) {
      failed += 1
      counterparty.syncStatus = 'error'
      store.checks.unshift({
        id: `chk-${Date.now()}-${counterparty.id}`,
        counterpartyId: counterparty.id,
        inn: counterparty.inn,
        checkedAt,
        result: 'error',
        source: 'demo-egrul',
      })
      continue
    }

    const diffs = compareRequisites(counterparty, official)
    counterparty.lastSyncAt = checkedAt
    counterparty.lastReconciledAt = checkedAt

    if (diffs.length === 0) {
      counterparty.syncStatus = isLiquidatedStatus(counterparty.status) ? 'liquidated' : 'ok'
      store.checks.unshift({
        id: `chk-${Date.now()}-${counterparty.id}`,
        counterpartyId: counterparty.id,
        inn: counterparty.inn,
        checkedAt,
        result: counterparty.syncStatus,
        source: 'demo-egrul',
      })
      continue
    }

    const relatedContracts = store.contracts.filter((item) => item.counterpartyId === counterparty.id)
    for (const diff of diffs) {
      const severity = severityForDiff(diff)
      const remote = await requestExplain({
        field: diff.field,
        fieldLabel: diff.fieldLabel,
        oldValue: diff.oldValue,
        newValue: diff.newValue,
        counterpartyName: counterparty.name,
        contractNumber: relatedContracts[0]?.number,
        statusDate: diff.field === 'status' ? official.statusDate : undefined,
      })
      const explanation = remote ?? explainDiff(counterparty.name, diff)
      for (const contract of relatedContracts) {
        const eventId = `ch-${Date.now()}-${contract.id}-${diff.field}`
        store.changes.unshift({
          id: eventId,
          contractId: contract.id,
          counterpartyId: counterparty.id,
          field: diff.field,
          fieldLabel: diff.fieldLabel,
          oldValue: diff.oldValue,
          newValue: diff.newValue,
          severity,
          detectedAt: checkedAt,
          llmText: explanation.llmText,
          llmHint: explanation.llmHint,
          acknowledged: false,
        })
        store.notifications.unshift({
          id: `n-${eventId}`,
          userId: contract.ownerUserId,
          changeId: eventId,
          counterpartyId: counterparty.id,
          title: `${severity === 'critical' ? 'Критичное изменение' : 'Изменение реквизита'}: ${diff.fieldLabel}`,
          body: `${counterparty.name}: ${diff.oldValue} → ${diff.newValue}`,
          severity,
          createdAt: checkedAt,
          read: false,
          channel: 'in_app',
        })
      }
      if (diff.field === 'name') counterparty.name = diff.newValue
      if (diff.field === 'shortName') counterparty.shortName = diff.newValue
      if (diff.field === 'legal_address') counterparty.legalAddress = diff.newValue
      if (diff.field === 'director') counterparty.director = diff.newValue
      if (diff.field === 'status') {
        counterparty.status = official.status
        counterparty.statusDate = official.statusDate
      }
      if (diff.field === 'kpp') counterparty.kpp = diff.newValue
      if (diff.field === 'ogrn') counterparty.ogrn = diff.newValue
      changed += 1
    }

    counterparty.syncStatus = isLiquidatedStatus(counterparty.status) ? 'liquidated' : 'changed'
    if (counterparty.syncStatus === 'liquidated') {
      counterparty.llmHint =
        (await requestAdvice({
          status: counterparty.status,
          counterpartyName: counterparty.name,
          contractNumber: relatedContracts[0]?.number,
        })) ?? 'Остановите новые оплаты, сверьте акты и передайте договор юристу.'
    }
    store.checks.unshift({
      id: `chk-${Date.now()}-${counterparty.id}`,
      counterpartyId: counterparty.id,
      inn: counterparty.inn,
      checkedAt,
      result: counterparty.syncStatus,
      source: 'demo-egrul',
    })
  }

  const job: SyncJob = {
    id: `job-${Date.now()}`,
    startedAt,
    finishedAt: new Date().toISOString(),
    status: failed > 0 && changed === 0 ? 'error' : 'done',
    checked: store.counterparties.length,
    changed,
    failed,
  }
  store.jobs.unshift(job)
  writeStore(store)
  return job
}

export async function getNotifications(): Promise<AppNotification[]> {
  await delay()
  const store = readStore()
  const user = currentUser()
  return visibleNotifications(store, user).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function markNotificationRead(id: string): Promise<void> {
  await delay(80)
  const store = readStore()
  const user = currentUser()
  const allowed = new Set(visibleNotifications(store, user).map((item) => item.id))
  if (!allowed.has(id)) throw new Error('Уведомление недоступно')
  store.notifications = store.notifications.map((item) =>
    item.id === id ? { ...item, read: true } : item,
  )
  writeStore(store)
}

export async function markAllNotificationsRead(): Promise<void> {
  await delay(80)
  const store = readStore()
  const user = currentUser()
  const allowed = new Set(visibleNotifications(store, user).map((item) => item.id))
  store.notifications = store.notifications.map((item) =>
    allowed.has(item.id) ? { ...item, read: true } : item,
  )
  writeStore(store)
}

export async function getTasks(): Promise<TaskItem[]> {
  await delay(80)
  const user = currentUser()
  return readStore().tasks.filter((item) => item.userId === user.id)
}

export async function completeTask(id: string): Promise<void> {
  await delay(80)
  const user = currentUser()
  const store = readStore()
  const task = store.tasks.find((item) => item.id === id && item.userId === user.id)
  if (!task) throw new Error('Задача недоступна')
  task.done = true
  writeStore(store)
}

export async function searchWorkspace(query: string): Promise<SearchHit[]> {
  await delay(80)
  const store = readStore()
  const user = currentUser()
  const needle = query.trim().toLowerCase()
  if (needle.length < 2) return []
  const hits: SearchHit[] = []
  for (const row of contractRows(store, user)) {
    const hay = `${row.number} ${row.title} ${row.counterparty.name} ${row.counterparty.inn}`.toLowerCase()
    if (hay.includes(needle)) {
      hits.push({
        id: row.id,
        kind: 'contract',
        title: `${row.number} · ${row.counterparty.shortName}`,
        subtitle: row.counterparty.inn,
        path: `/counterparties/${row.counterparty.id}`,
      })
    }
  }
  for (const event of changeRows(store, user)) {
    const hay = `${event.counterpartyName} ${event.fieldLabel} ${event.contractNumber}`.toLowerCase()
    if (hay.includes(needle)) {
      hits.push({
        id: event.id,
        kind: 'change',
        title: `${event.counterpartyName}: ${event.fieldLabel}`,
        subtitle: event.contractNumber,
        path: `/changes?event=${event.id}`,
      })
    }
  }
  return hits.slice(0, 8)
}

export async function getCheckHistory(): Promise<CheckRecord[]> {
  await delay()
  const store = readStore()
  const user = currentUser()
  const ids = visibleCounterpartyIds(store, user)
  return store.checks.filter((item) => ids.has(item.counterpartyId))
}

export function resetDemoData() {
  resetStore()
}

export type { UploadPreview }
