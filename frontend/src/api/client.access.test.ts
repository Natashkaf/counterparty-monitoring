import { beforeEach, describe, expect, it } from 'vitest'
import {
  getAdminUsers,
  getContracts,
  getDashboard,
  login,
  resetDemoData,
  uploadContracts,
} from './client'
import { USER_KEY } from './store'

async function asUser(email: string) {
  const user = await login(email, 'demo')
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  return user
}

describe('role scoping', () => {
  beforeEach(() => {
    localStorage.clear()
    resetDemoData()
  })

  it('shows employees only their contracts', async () => {
    await asUser('ivanov@demo.local')
    const rows = await getContracts('')
    expect(Array.isArray(rows)).toBe(true)
    if (Array.isArray(rows)) {
      expect(rows.every((row) => row.ownerUserId === 'u-ivanov')).toBe(true)
      expect(rows.length).toBeGreaterThan(0)
    }
  })

  it('blocks employees from admin user list', async () => {
    await asUser('ivanov@demo.local')
    await expect(getAdminUsers()).rejects.toThrow('Раздел доступен администратору')
  })

  it('lets admin see all contracts and dashboard totals', async () => {
    await asUser('admin@demo.local')
    const dash = await getDashboard()
    expect(dash.contractsTotal).toBeGreaterThan(7)
    const users = await getAdminUsers()
    expect(users.length).toBe(3)
  })

  it('rejects employee upload for another owner', async () => {
    await asUser('ivanov@demo.local')
    const csv = 'number,inn,owner_email,name\nД-9001,7707083893,petrova@demo.local,ПАО Сбербанк\n'
    const file = new File([csv], 'bad.csv', { type: 'text/csv' })
    const result = await uploadContracts(file)
    expect(result.rowsOk).toBe(0)
    expect(result.rowsError).toBe(1)
  })
})
