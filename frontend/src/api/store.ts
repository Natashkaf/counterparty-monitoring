import { createSeedStore, type Store } from './seed'
import type { Contract, Counterparty, User } from './types'

export const STORE_KEY = 'kontragent-monitor-store-v3'
export const USER_KEY = 'kontragent-monitor-user'

export function readStore(): Store {
  const raw = localStorage.getItem(STORE_KEY)
  if (!raw) {
    const seed = createSeedStore()
    localStorage.setItem(STORE_KEY, JSON.stringify(seed))
    return seed
  }
  return JSON.parse(raw) as Store
}

export function writeStore(store: Store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store))
}

export function delay(ms = 220) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

export function currentUser(): User {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) {
    throw new Error('Нужна авторизация')
  }
  const stored = JSON.parse(raw) as User
  const store = readStore()
  const fresh = store.users.find((item) => item.id === stored.id)
  if (!fresh || !fresh.active) {
    throw new Error('Нужна авторизация')
  }
  return fresh
}

export function requireAdmin(): User {
  const user = currentUser()
  if (user.role !== 'admin') {
    throw new Error('Раздел доступен администратору')
  }
  return user
}

export function visibleContracts(store: Store, user: User): Contract[] {
  if (user.role === 'admin') return store.contracts
  return store.contracts.filter((contract) => contract.ownerUserId === user.id)
}

export function visibleCounterpartyIds(store: Store, user: User): Set<string> {
  return new Set(visibleContracts(store, user).map((item) => item.counterpartyId))
}

export function visibleCounterparties(store: Store, user: User): Counterparty[] {
  const ids = visibleCounterpartyIds(store, user)
  return store.counterparties.filter((item) => ids.has(item.id))
}

export function innIsValid(inn: string): boolean {
  return /^\d{10}$/.test(inn) || /^\d{12}$/.test(inn)
}

export function resetDemoData() {
  localStorage.removeItem(STORE_KEY)
  localStorage.removeItem('kontragent-monitor-store')
}
