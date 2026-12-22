import { isLiquidatedStatus } from './labels'
import type {
  ChangeEvent,
  ChangeFilters,
  Contract,
  Counterparty,
  LiquidatedRow,
  Summary,
  SyncJob,
  UploadBatch,
  UploadResult,
  UploadRowError,
  User,
} from './types'

const STORE_KEY = 'kontragent-monitor-store'

interface Store {
  users: User[]
  passwords: Record<string, string>
  counterparties: Counterparty[]
  contracts: Contract[]
  changes: ChangeEvent[]
  uploads: UploadBatch[]
  jobs: SyncJob[]
}

const seedUsers: User[] = [
  {
    id: 'u-ivanov',
    fullName: 'Иванов Иван',
    email: 'ivanov@demo.local',
    role: 'employee',
  },
  {
    id: 'u-petrova',
    fullName: 'Петрова Анна',
    email: 'petrova@demo.local',
    role: 'employee',
  },
  {
    id: 'u-admin',
    fullName: 'Сидоров Пётр',
    email: 'admin@demo.local',
    role: 'admin',
  },
]

function createSeedStore(): Store {
  const counterparties: Counterparty[] = [
    {
      id: 'cp-1',
      inn: '7707083893',
      ogrn: '1027700132195',
      kpp: '773601001',
      name: 'ПАО Сбербанк',
      legalAddress: 'г. Москва, ул. Вавилова, д. 19',
      director: 'Греф Г. О.',
      status: 'Действующее',
      statusDate: '2024-01-15',
      lastSyncAt: '2026-12-22T08:10:00',
      syncStatus: 'changed',
      llmHint: null,
    },
    {
      id: 'cp-2',
      inn: '7736050003',
      ogrn: '1027700070518',
      kpp: '997250001',
      name: 'ПАО Газпром',
      legalAddress: 'г. Санкт-Петербург, пр. Лахтинский, д. 2',
      director: 'Миллер А. Б.',
      status: 'Действующее',
      statusDate: '2023-06-01',
      lastSyncAt: '2026-12-22T08:10:00',
      syncStatus: 'ok',
      llmHint: null,
    },
    {
      id: 'cp-3',
      inn: '7702070139',
      ogrn: '1027739609391',
      kpp: '770201001',
      name: 'Банк ВТБ (ПАО)',
      legalAddress: 'г. Санкт-Петербург, ул. Большая Морская, д. 29',
      director: 'Костин А. Л.',
      status: 'Действующее',
      statusDate: '2022-11-20',
      lastSyncAt: '2026-12-22T08:10:00',
      syncStatus: 'changed',
      llmHint: null,
    },
    {
      id: 'cp-4',
      inn: '7708503727',
      ogrn: '1047796116220',
      kpp: '770801001',
      name: 'ООО Ромашка-Трейд',
      legalAddress: 'г. Москва, ул. Лесная, д. 5',
      director: 'Смирнов И. П.',
      status: 'Ликвидировано',
      statusDate: '2026-12-12',
      lastSyncAt: '2026-12-22T08:10:00',
      syncStatus: 'liquidated',
      llmHint:
        'Проверьте незакрытые оплаты, акты и необходимость эскалации юристу.',
    },
    {
      id: 'cp-5',
      inn: '7710140679',
      ogrn: '1027739642281',
      kpp: '771001001',
      name: 'АО Северсталь-Дистрибуция',
      legalAddress: 'г. Москва, ул. Тверская, д. 7',
      director: 'Кузнецов Д. А.',
      status: 'Действующее',
      statusDate: '2021-03-11',
      lastSyncAt: '2026-12-22T08:11:00',
      syncStatus: 'ok',
      llmHint: null,
    },
    {
      id: 'cp-6',
      inn: '5024088380',
      ogrn: '1095024000123',
      kpp: '502401001',
      name: 'ООО Вектор-Поставка',
      legalAddress: 'г. Красногорск, ул. Заводская, д. 3',
      director: 'Орлова М. С.',
      status: 'Действующее',
      statusDate: '2020-08-19',
      lastSyncAt: null,
      syncStatus: 'error',
      llmHint: null,
    },
    {
      id: 'cp-7',
      inn: '7801234567',
      ogrn: '1027800000001',
      kpp: '780101001',
      name: 'ООО Нева-Сервис',
      legalAddress: 'г. Санкт-Петербург, Невский пр., д. 10',
      director: 'Белов К. Н.',
      status: 'Действующее',
      statusDate: '2019-04-02',
      lastSyncAt: '2026-12-22T08:11:00',
      syncStatus: 'ok',
      llmHint: null,
    },
    {
      id: 'cp-8',
      inn: '5401122334',
      ogrn: '1025400000002',
      kpp: '540101001',
      name: 'ООО Сибирь-Логистик',
      legalAddress: 'г. Новосибирск, ул. Ленина, д. 12',
      director: 'Павлов Е. В.',
      status: 'Действующее',
      statusDate: '2018-09-09',
      lastSyncAt: '2026-12-22T08:11:00',
      syncStatus: 'ok',
      llmHint: null,
    },
    {
      id: 'cp-9',
      inn: '1653001805',
      ogrn: '1021600000003',
      kpp: '165301001',
      name: 'ООО Казань-Снаб',
      legalAddress: 'г. Казань, ул. Баумана, д. 8',
      director: 'Хасанов Р. И.',
      status: 'Действующее',
      statusDate: '2017-02-14',
      lastSyncAt: '2026-12-22T08:11:00',
      syncStatus: 'ok',
      llmHint: null,
    },
    {
      id: 'cp-10',
      inn: '2309085638',
      ogrn: '1022300000004',
      kpp: '230901001',
      name: 'ООО Кубань-Агро',
      legalAddress: 'г. Краснодар, ул. Красная, д. 21',
      director: 'Морозов С. П.',
      status: 'Действующее',
      statusDate: '2016-07-07',
      lastSyncAt: '2026-12-22T08:11:00',
      syncStatus: 'ok',
      llmHint: null,
    },
    {
      id: 'cp-11',
      inn: '6312345678',
      ogrn: '1026300000005',
      kpp: '631201001',
      name: 'ООО Волга-Металл',
      legalAddress: 'г. Самара, ул. Молодогвардейская, д. 4',
      director: 'Егоров А. А.',
      status: 'Действующее',
      statusDate: '2015-12-01',
      lastSyncAt: '2026-12-22T08:11:00',
      syncStatus: 'ok',
      llmHint: null,
    },
    {
      id: 'cp-12',
      inn: '3664069397',
      ogrn: '1023600000006',
      kpp: '366401001',
      name: 'ООО Дон-Ресурс',
      legalAddress: 'г. Воронеж, пр. Революции, д. 15',
      director: 'Фёдоров Н. Н.',
      status: 'Действующее',
      statusDate: '2014-05-23',
      lastSyncAt: '2026-12-22T08:11:00',
      syncStatus: 'ok',
      llmHint: null,
    },
  ]

  const contracts: Contract[] = [
    { id: 'c-1', number: 'Д-1001', counterpartyId: 'cp-1', ownerUserId: 'u-ivanov', uploadedAt: '2026-12-01' },
    { id: 'c-2', number: 'Д-1002', counterpartyId: 'cp-2', ownerUserId: 'u-ivanov', uploadedAt: '2026-12-01' },
    { id: 'c-3', number: 'Д-1003', counterpartyId: 'cp-3', ownerUserId: 'u-ivanov', uploadedAt: '2026-12-01' },
    { id: 'c-4', number: 'Д-1004', counterpartyId: 'cp-4', ownerUserId: 'u-ivanov', uploadedAt: '2026-12-01' },
    { id: 'c-5', number: 'Д-1005', counterpartyId: 'cp-5', ownerUserId: 'u-ivanov', uploadedAt: '2026-12-01' },
    { id: 'c-6', number: 'Д-1006', counterpartyId: 'cp-6', ownerUserId: 'u-ivanov', uploadedAt: '2026-12-01' },
    { id: 'c-7', number: 'Д-1007', counterpartyId: 'cp-7', ownerUserId: 'u-petrova', uploadedAt: '2026-12-01' },
    { id: 'c-8', number: 'Д-1008', counterpartyId: 'cp-8', ownerUserId: 'u-petrova', uploadedAt: '2026-12-01' },
    { id: 'c-9', number: 'Д-1009', counterpartyId: 'cp-9', ownerUserId: 'u-petrova', uploadedAt: '2026-12-01' },
    { id: 'c-10', number: 'Д-1010', counterpartyId: 'cp-10', ownerUserId: 'u-admin', uploadedAt: '2026-12-01' },
    { id: 'c-11', number: 'Д-1011', counterpartyId: 'cp-11', ownerUserId: 'u-ivanov', uploadedAt: '2026-12-01' },
    { id: 'c-12', number: 'Д-1012', counterpartyId: 'cp-12', ownerUserId: 'u-petrova', uploadedAt: '2026-12-01' },
  ]

  const changes: ChangeEvent[] = [
    {
      id: 'ch-1',
      contractId: 'c-1',
      counterpartyId: 'cp-1',
      field: 'director',
      fieldLabel: 'руководитель',
      oldValue: 'Греф Г. О.',
      newValue: 'Греф Герман Оскарович',
      severity: 'high',
      detectedAt: '2026-12-21T09:15:00',
      llmText: 'Уточнено ФИО руководителя: было «Греф Г. О.», стало «Греф Герман Оскарович».',
      llmHint: null,
      acknowledged: false,
    },
    {
      id: 'ch-2',
      contractId: 'c-3',
      counterpartyId: 'cp-3',
      field: 'legal_address',
      fieldLabel: 'юридический адрес',
      oldValue: 'г. Москва, ул. Пятницкая, д. 1',
      newValue: 'г. Санкт-Петербург, ул. Большая Морская, д. 29',
      severity: 'high',
      detectedAt: '2026-12-20T14:40:00',
      llmText: 'Юридический адрес контрагента сменился с московского на санкт-петербургский.',
      llmHint: null,
      acknowledged: false,
    },
    {
      id: 'ch-3',
      contractId: 'c-4',
      counterpartyId: 'cp-4',
      field: 'status',
      fieldLabel: 'статус',
      oldValue: 'Действующее',
      newValue: 'Ликвидировано',
      severity: 'critical',
      detectedAt: '2026-12-12T11:05:00',
      llmText: 'Контрагент ООО Ромашка-Трейд ликвидирован 12.12.2026.',
      llmHint:
        'Остановите новые оплаты, сверьте акты и передайте договор юристу.',
      acknowledged: false,
    },
    {
      id: 'ch-4',
      contractId: 'c-2',
      counterpartyId: 'cp-2',
      field: 'name',
      fieldLabel: 'наименование',
      oldValue: 'ПАО "Газпром"',
      newValue: 'ПАО Газпром',
      severity: 'low',
      detectedAt: '2026-12-18T16:00:00',
      llmText: 'Изменилось только написание наименования, реквизиты те же.',
      llmHint: null,
      acknowledged: true,
    },
    {
      id: 'ch-5',
      contractId: 'c-7',
      counterpartyId: 'cp-7',
      field: 'kpp',
      fieldLabel: 'КПП',
      oldValue: '780101000',
      newValue: '780101001',
      severity: 'low',
      detectedAt: '2026-12-19T10:00:00',
      llmText: 'У контрагента Петровой изменился КПП.',
      llmHint: null,
      acknowledged: false,
    },
  ]

  return {
    users: seedUsers,
    passwords: {
      'ivanov@demo.local': 'demo',
      'petrova@demo.local': 'demo',
      'admin@demo.local': 'demo',
    },
    counterparties,
    contracts,
    changes,
    uploads: [
      {
        id: 'up-1',
        filename: 'dogovory-dekabr.csv',
        uploadedBy: 'u-admin',
        uploadedAt: '2026-12-01T10:00:00',
        rowsOk: 12,
        rowsError: 0,
      },
    ],
    jobs: [
      {
        id: 'job-1',
        startedAt: '2026-12-22T08:10:00',
        finishedAt: '2026-12-22T08:12:00',
        status: 'done',
        checked: 12,
        changed: 4,
        failed: 1,
      },
    ],
  }
}

function readStore(): Store {
  const raw = localStorage.getItem(STORE_KEY)
  if (!raw) {
    const seed = createSeedStore()
    localStorage.setItem(STORE_KEY, JSON.stringify(seed))
    return seed
  }
  return JSON.parse(raw) as Store
}

function writeStore(store: Store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store))
}

function delay(ms = 280) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

function currentUser(): User {
  const raw = localStorage.getItem('kontragent-monitor-user')
  if (!raw) {
    throw new Error('Нужна авторизация')
  }
  return JSON.parse(raw) as User
}

function visibleContracts(store: Store, user: User): Contract[] {
  if (user.role === 'admin') return store.contracts
  return store.contracts.filter((contract) => contract.ownerUserId === user.id)
}

function visibleChanges(store: Store, user: User): ChangeEvent[] {
  const contractIds = new Set(visibleContracts(store, user).map((item) => item.id))
  return store.changes.filter((event) => contractIds.has(event.contractId))
}

function innIsValid(inn: string): boolean {
  return /^\d{10}$/.test(inn) || /^\d{12}$/.test(inn)
}

function parseCsv(text: string): string[][] {
  return text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(',').map((cell) => cell.trim()))
}

export async function login(email: string, password: string): Promise<User> {
  await delay()
  const store = readStore()
  const user = store.users.find((item) => item.email === email.trim().toLowerCase())
  if (!user || store.passwords[user.email] !== password) {
    throw new Error('Неверный логин или пароль')
  }
  return user
}

export async function getContracts(query = ''): Promise<
  Array<Contract & { counterparty: Counterparty; ownerName: string }>
> {
  await delay()
  const store = readStore()
  const user = currentUser()
  const needle = query.trim().toLowerCase()

  return visibleContracts(store, user)
    .map((contract) => {
      const counterparty = store.counterparties.find((item) => item.id === contract.counterpartyId)
      const owner = store.users.find((item) => item.id === contract.ownerUserId)
      if (!counterparty || !owner) {
        throw new Error('Повреждённые демо-данные')
      }
      return { ...contract, counterparty, ownerName: owner.fullName }
    })
    .filter((row) => {
      if (!needle) return true
      return [row.number, row.counterparty.inn, row.counterparty.name]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })
}

export async function getCounterparty(id: string): Promise<{
  counterparty: Counterparty
  contracts: Contract[]
  history: ChangeEvent[]
}> {
  await delay()
  const store = readStore()
  const user = currentUser()
  const contracts = visibleContracts(store, user).filter((item) => item.counterpartyId === id)
  const counterparty = store.counterparties.find((item) => item.id === id)
  if (!counterparty || contracts.length === 0) {
    throw new Error('Карточка недоступна')
  }
  return {
    counterparty,
    contracts,
    history: store.changes.filter((event) => event.counterpartyId === id),
  }
}

export async function getChanges(filters: ChangeFilters): Promise<
  Array<
    ChangeEvent & {
      contractNumber: string
      counterpartyName: string
      counterpartyInn: string
    }
  >
> {
  await delay()
  const store = readStore()
  const user = currentUser()

  return visibleChanges(store, user)
    .map((event) => {
      const contract = store.contracts.find((item) => item.id === event.contractId)
      const counterparty = store.counterparties.find((item) => item.id === event.counterpartyId)
      if (!contract || !counterparty) {
        throw new Error('Повреждённые демо-данные')
      }
      return {
        ...event,
        contractNumber: contract.number,
        counterpartyName: counterparty.name,
        counterpartyInn: counterparty.inn,
      }
    })
    .filter((event) => {
      if (filters.unreadOnly && event.acknowledged) return false
      if (filters.severity !== 'all' && event.severity !== filters.severity) return false
      if (filters.from && event.detectedAt.slice(0, 10) < filters.from) return false
      if (filters.to && event.detectedAt.slice(0, 10) > filters.to) return false
      return true
    })
    .sort((a, b) => b.detectedAt.localeCompare(a.detectedAt))
}

export async function getUnreadCount(): Promise<number> {
  const store = readStore()
  const user = currentUser()
  return visibleChanges(store, user).filter((event) => !event.acknowledged).length
}

export async function acknowledgeChange(id: string): Promise<void> {
  await delay(180)
  const store = readStore()
  const user = currentUser()
  const allowed = new Set(visibleChanges(store, user).map((event) => event.id))
  if (!allowed.has(id)) {
    throw new Error('Событие недоступно')
  }
  store.changes = store.changes.map((event) =>
    event.id === id ? { ...event, acknowledged: true } : event,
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
      ownerName: owner.fullName,
      status: counterparty.status,
      statusDate: counterparty.statusDate,
    })
  }

  return rows
}

export async function getSummary(period: 'daily' | 'weekly'): Promise<Summary> {
  await delay()
  const store = readStore()
  const user = currentUser()
  const events = visibleChanges(store, user)
  const critical = events.filter((event) => event.severity === 'critical')
  const unread = events.filter((event) => !event.acknowledged)

  const summaryText =
    period === 'daily'
      ? `За день по вашим договорам: событий ${events.length}, непрочитанных ${unread.length}, критичных ${critical.length}. Сначала проверьте ликвидацию ООО Ромашка-Трейд по договору Д-1004.`
      : `За неделю зафиксированы смена адреса, уточнение руководителя и ликвидация. Критичное событие одно: статус ООО Ромашка-Трейд. Остальные изменения требуют сверки реквизитов в договорах.`

  return {
    period,
    generatedAt: new Date().toISOString(),
    summaryText,
    eventIds: events.map((event) => event.id),
  }
}

export async function uploadContracts(file: File): Promise<UploadResult> {
  await delay(400)
  const store = readStore()
  const user = currentUser()
  const filename = file.name
  const lower = filename.toLowerCase()

  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    return {
      filename,
      rowsOk: 0,
      rowsError: 1,
      errors: [
        {
          row: 0,
          message:
            'В демо-режиме разбирается CSV. Сохраните Excel как CSV или дождитесь серверного разбора.',
        },
      ],
    }
  }

  if (!lower.endsWith('.csv')) {
    throw new Error('Нужен файл CSV или Excel')
  }

  const rows = parseCsv(await file.text())
  if (rows.length < 2) {
    throw new Error('В файле нет строк с договорами')
  }

  const header = rows[0].map((cell) => cell.toLowerCase())
  const numberIdx = header.indexOf('number')
  const innIdx = header.indexOf('inn')
  const ownerIdx = header.indexOf('owner_email')
  const nameIdx = header.indexOf('name')

  if (numberIdx < 0 || innIdx < 0 || ownerIdx < 0) {
    throw new Error('В шаблоне нужны колонки number, inn, owner_email')
  }

  const errors: UploadRowError[] = []
  let rowsOk = 0

  rows.slice(1).forEach((cells, index) => {
    const rowNumber = index + 2
    const number = cells[numberIdx] ?? ''
    const inn = cells[innIdx] ?? ''
    const ownerEmail = (cells[ownerIdx] ?? '').toLowerCase()
    const name = nameIdx >= 0 ? (cells[nameIdx] ?? '') : ''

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
        legalAddress: '—',
        director: '—',
        status: 'Действующее',
        statusDate: '2026-12-01',
        lastSyncAt: null,
        syncStatus: 'ok',
        llmHint: null,
      }
      store.counterparties.push(counterparty)
    }

    const exists = store.contracts.some(
      (item) => item.number === number && item.counterpartyId === counterparty.id,
    )
    if (!exists) {
      store.contracts.push({
        id: `c-${Date.now()}-${index}`,
        number,
        counterpartyId: counterparty.id,
        ownerUserId: owner.id,
        uploadedAt: new Date().toISOString().slice(0, 10),
      })
    }
    rowsOk += 1
  })

  store.uploads.unshift({
    id: `up-${Date.now()}`,
    filename,
    uploadedBy: user.id,
    uploadedAt: new Date().toISOString(),
    rowsOk,
    rowsError: errors.length,
  })
  writeStore(store)

  return { filename, rowsOk, rowsError: errors.length, errors }
}

export async function getUploads(): Promise<Array<UploadBatch & { uploadedByName: string }>> {
  await delay()
  const store = readStore()
  const user = currentUser()
  if (user.role !== 'admin') {
    throw new Error('Раздел доступен администратору')
  }
  return store.uploads.map((batch) => ({
    ...batch,
    uploadedByName:
      store.users.find((item) => item.id === batch.uploadedBy)?.fullName ?? batch.uploadedBy,
  }))
}

export async function getSyncJobs(): Promise<SyncJob[]> {
  await delay()
  const user = currentUser()
  if (user.role !== 'admin') {
    throw new Error('Раздел доступен администратору')
  }
  return readStore().jobs
}

export async function runSync(): Promise<SyncJob> {
  await delay(700)
  const store = readStore()
  const user = currentUser()
  if (user.role !== 'admin') {
    throw new Error('Запуск сверки доступен администратору')
  }

  const failed = store.counterparties.filter((item) => item.syncStatus === 'error').length
  const job: SyncJob = {
    id: `job-${Date.now()}`,
    startedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    status: 'done',
    checked: store.counterparties.length,
    changed: store.changes.length,
    failed,
  }
  store.jobs.unshift(job)
  store.counterparties = store.counterparties.map((item) =>
    item.syncStatus === 'error' ? item : { ...item, lastSyncAt: job.finishedAt },
  )
  writeStore(store)
  return job
}

export function resetDemoData() {
  localStorage.removeItem(STORE_KEY)
}
