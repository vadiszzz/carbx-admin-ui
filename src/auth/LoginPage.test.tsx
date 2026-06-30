import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAdminAuth } from './useAdminAuth'
import { LoginPage } from './LoginPage'

vi.mock('./useAdminAuth', () => ({
  useAdminAuth: vi.fn(),
}))

describe('admin login page', () => {
  afterEach(cleanup)

  it('submits the entered username and password', async () => {
    const user = userEvent.setup()
    const login = vi.fn().mockResolvedValue(undefined)
    vi.mocked(useAdminAuth).mockReturnValue({
      status: 'unauthenticated',
      login,
      logout: vi.fn(),
    })

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText('Username'), 'operations-admin')
    await user.type(screen.getByLabelText('Password'), 'secret')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(login).toHaveBeenCalledWith({
      username: 'operations-admin',
      password: 'secret',
    })
  })

  it('shows the backend error when login fails', async () => {
    const user = userEvent.setup()
    vi.mocked(useAdminAuth).mockReturnValue({
      status: 'unauthenticated',
      login: vi.fn().mockRejectedValue(new Error('Invalid username or password')),
      logout: vi.fn(),
    })

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText('Username'), 'admin')
    await user.type(screen.getByLabelText('Password'), 'wrong')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password')
  })
})
