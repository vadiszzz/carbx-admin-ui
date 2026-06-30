import { beforeEach, describe, expect, it } from 'vitest'
import { adminSession } from './adminSession'

describe('admin session storage', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('stores the CSRF token for the current browser tab', () => {
    adminSession.setCsrfToken('csrf-token')

    expect(adminSession.getCsrfToken()).toBe('csrf-token')
  })

  it('clears the CSRF token on logout', () => {
    adminSession.setCsrfToken('csrf-token')

    adminSession.clear()

    expect(adminSession.getCsrfToken()).toBeNull()
  })
})
