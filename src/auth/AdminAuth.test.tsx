import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { PropsWithChildren } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../api/client'
import { AdminAuthProvider } from './AdminAuth'
import { useAdminAuth } from './useAdminAuth'

vi.mock('../api/client', () => ({
  api: {
    getSession: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
  },
}))

const AuthState = () => {
  const auth = useAdminAuth()

  return (
    <div>
      <span>{auth.status}</span>
      <button onClick={() => auth.login({ username: 'admin', password: 'secret' })}>Log in</button>
      <button onClick={auth.logout}>Log out</button>
    </div>
  )
}

const Wrapper = ({ children }: PropsWithChildren) => (
  <QueryClientProvider client={new QueryClient()}>
    <AdminAuthProvider>{children}</AdminAuthProvider>
  </QueryClientProvider>
)

describe('admin authentication state', () => {
  afterEach(cleanup)

  beforeEach(() => {
    vi.mocked(api.getSession).mockReset()
    vi.mocked(api.login).mockReset()
    vi.mocked(api.logout).mockReset()
  })

  it('restores an authenticated backend session on startup', async () => {
    vi.mocked(api.getSession).mockResolvedValue({ authenticated: true, expiresAt: 1782834942826 })

    render(<AuthState />, { wrapper: Wrapper })

    expect(screen.getByText('checking')).toBeInTheDocument()
    expect(await screen.findByText('authenticated')).toBeInTheDocument()
  })

  it('shows an unauthenticated state when no backend session exists', async () => {
    vi.mocked(api.getSession).mockResolvedValue({ authenticated: false })

    render(<AuthState />, { wrapper: Wrapper })

    expect(await screen.findByText('unauthenticated')).toBeInTheDocument()
  })

  it('updates the state after login and logout', async () => {
    const user = userEvent.setup()
    vi.mocked(api.getSession).mockResolvedValue({ authenticated: false })
    vi.mocked(api.login).mockResolvedValue({
      csrfToken: 'csrf-token',
      expiresAt: 1782834942826,
    })
    vi.mocked(api.logout).mockResolvedValue(undefined)

    render(<AuthState />, { wrapper: Wrapper })
    await screen.findByText('unauthenticated')

    await user.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByText('authenticated')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Log out' }))
    await waitFor(() => expect(screen.getByText('unauthenticated')).toBeInTheDocument())
  })
})
