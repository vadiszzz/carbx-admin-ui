import type {
  BuyDeal,
  CreateBuyDealInput,
  CreateSellDealInput,
  DealMatch,
  SellDeal,
  SyncIncomingCreditsResponse,
  UpdateBuyDealInput,
  UpdateSellDealInput,
} from '../domain/types'
import { adminSession } from '../auth/adminSession'

export type LoginInput = {
  username: string
  password: string
}

export type LoginResponse = {
  csrfToken: string
  expiresAt: number
}

export type SessionResponse = {
  authenticated: boolean
  expiresAt?: number
}

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(
  /\/$/,
  '',
)

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown,
  ) {
    super(message)
  }
}

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const csrfToken = adminSession.getCsrfToken()
  const headers: Record<string, string> = {
    ...(csrfToken ? { 'x-admin-csrf-token': csrfToken } : {}),
    ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
    ...(init?.headers as Record<string, string> | undefined),
  }
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    credentials: 'include',
    ...(Object.keys(headers).length ? { headers } : {}),
  })

  if (!response.ok) {
    const details = await response.json().catch(() => undefined)
    const backendMessage =
      details && typeof details === 'object' && 'message' in details
        ? (details as { message?: string | string[] }).message
        : undefined
    const message = Array.isArray(backendMessage)
      ? backendMessage.join('. ')
      : backendMessage || `Request failed with status ${response.status}`
    throw new ApiError(message, response.status, details)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

const post = <T>(path: string, input?: unknown) =>
  request<T>(path, {
    method: 'POST',
    ...(input === undefined ? {} : { body: JSON.stringify(input) }),
  })

const patch = <T>(path: string, input: unknown) =>
  request<T>(path, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })

export const api = {
  login: async (input: LoginInput) => {
    const session = await post<LoginResponse>('/auth/login', input)
    adminSession.setCsrfToken(session.csrfToken)
    return session
  },
  getSession: () => request<SessionResponse>('/auth/session'),
  logout: async () => {
    await post<void>('/auth/logout')
    adminSession.clear()
  },
  getSellDeals: () => request<SellDeal[]>('/sell-deals'),
  getSellDeal: (id: string) => request<SellDeal>(`/sell-deals/${id}`),
  createSellDeal: (input: CreateSellDealInput) => post<SellDeal>('/sell-deals', input),
  updateSellDeal: (id: string, input: UpdateSellDealInput) =>
    patch<SellDeal>(`/sell-deals/${id}`, input),
  syncIncomingCredits: (id: string) =>
    post<SyncIncomingCreditsResponse>(`/sell-deals/${id}/sync-incoming-credits`),
  getBuyDeals: () => request<BuyDeal[]>('/buy-deals'),
  getBuyDeal: (id: string) => request<BuyDeal>(`/buy-deals/${id}`),
  createBuyDeal: (input: CreateBuyDealInput) => post<BuyDeal>('/buy-deals', input),
  updateBuyDeal: (id: string, input: UpdateBuyDealInput) =>
    patch<BuyDeal>(`/buy-deals/${id}`, input),
  getMatches: () => request<DealMatch[]>('/matches'),
  getReadyToSettleMatches: () => request<DealMatch[]>('/matches?status=READY_TO_SETTLE'),
  getMatch: (id: string) => request<DealMatch>(`/matches/${id}`),
  settleMatch: (id: string) => post<DealMatch>(`/matches/${id}/settle`),
  cancelMatch: (id: string) => post<DealMatch>(`/matches/${id}/cancel`),
}
