import { beforeEach, describe, expect, it, vi } from 'vitest'
import { adminSession } from '../auth/adminSession'
import { api } from './client'

describe('API client with admin session authentication', () => {
  beforeEach(() => {
    sessionStorage.clear()
    localStorage.clear()
    vi.restoreAllMocks()
    adminSession.setCsrfToken('test-csrf-token')
  })

  it('loads sell deals with cookies and the CSRF header', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    await expect(api.getSellDeals()).resolves.toEqual([])
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/sell-deals', {
      credentials: 'include',
      headers: { 'x-admin-csrf-token': 'test-csrf-token' },
    })
  })

  it('sends Content-Type, cookies, and CSRF for JSON writes', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          sellDealId: 'SELL-1',
          puroAccountNumber: '10001',
        }),
        {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    )

    await api.createSellDeal({
      supplierName: 'Nordic Carbon',
      pricePerCredit: 20,
    })

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/sell-deals',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-csrf-token': 'test-csrf-token',
        },
      }),
    )
  })

  it('sends requested credit amount and buyer email when creating a purchase buy deal', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ buyDealId: 'BUY-1' }), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    await api.createBuyDeal({
      name: 'Buyer desk',
      pricePerCredit: 30,
      requestedCreditAmount: 25,
      purchaseType: 'PURCHASE',
      destinationAccountNumber: 'PURO-DEST',
      buyersEmail: 'buyer@example.com',
    })

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/buy-deals',
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'x-admin-csrf-token': 'test-csrf-token' },
        body: JSON.stringify({
          name: 'Buyer desk',
          pricePerCredit: 30,
          requestedCreditAmount: 25,
          purchaseType: 'PURCHASE',
          destinationAccountNumber: 'PURO-DEST',
          buyersEmail: 'buyer@example.com',
        }),
      }),
    )
  })

  it('uses PATCH endpoints for editing active deals', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify({}), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    await api.updateSellDeal('SELL-1', { name: 'Updated sell' })
    await api.updateBuyDeal('BUY-1', {
      name: 'Updated buy',
      purchaseType: 'PURCHASE',
      destinationAccountNumber: 'PURO-DEST',
      buyersEmail: 'buyer@example.com',
    })

    expect(fetchMock.mock.calls.map(([url, init]) => [url, init?.method])).toEqual([
      ['http://localhost:3000/sell-deals/SELL-1', 'PATCH'],
      ['http://localhost:3000/buy-deals/BUY-1', 'PATCH'],
    ])
  })

  it('uses match endpoints for match notifications, settlement, and cancellation', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    await api.getMatches()
    await api.getReadyToSettleMatches()
    await api.getMatch('MATCH-1')
    await api.settleMatch('MATCH-1')
    await api.cancelMatch('MATCH-1')

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'http://localhost:3000/matches',
      'http://localhost:3000/matches?status=READY_TO_SETTLE',
      'http://localhost:3000/matches/MATCH-1',
      'http://localhost:3000/matches/MATCH-1/settle',
      'http://localhost:3000/matches/MATCH-1/cancel',
    ])
    expect(fetchMock.mock.calls[3][1]).toEqual({
      method: 'POST',
      credentials: 'include',
      headers: { 'x-admin-csrf-token': 'test-csrf-token' },
    })
    expect(fetchMock.mock.calls[4][1]).toEqual({
      method: 'POST',
      credentials: 'include',
      headers: { 'x-admin-csrf-token': 'test-csrf-token' },
    })
  })

  it('logs in without a CSRF header and stores the returned token', async () => {
    adminSession.clear()
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ csrfToken: 'new-csrf-token', expiresAt: 1782834942826 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    await expect(api.login({ username: 'admin', password: 'secret' })).resolves.toEqual({
      csrfToken: 'new-csrf-token',
      expiresAt: 1782834942826,
    })
    expect(adminSession.getCsrfToken()).toBe('new-csrf-token')
    expect(fetchMock).toHaveBeenCalledWith('http://localhost:3000/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'secret' }),
    })
  })

  it('checks and closes the cookie session through auth endpoints', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) =>
      new Response(
        JSON.stringify(
          String(url).endsWith('/auth/session')
            ? { authenticated: true, expiresAt: 1782834942826 }
            : {},
        ),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )

    await api.getSession()
    await api.logout()

    expect(adminSession.getCsrfToken()).toBeNull()
    expect(fetchMock.mock.calls).toEqual([
      [
        'http://localhost:3000/auth/session',
        { credentials: 'include', headers: { 'x-admin-csrf-token': 'test-csrf-token' } },
      ],
      [
        'http://localhost:3000/auth/logout',
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'x-admin-csrf-token': 'test-csrf-token' },
        },
      ],
    ])
  })
})
