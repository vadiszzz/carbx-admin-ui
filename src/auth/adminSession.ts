const csrfTokenKey = 'admin_csrf_token'

export const adminSession = {
  getCsrfToken: () => sessionStorage.getItem(csrfTokenKey),
  setCsrfToken: (token: string) => sessionStorage.setItem(csrfTokenKey, token),
  clear: () => sessionStorage.removeItem(csrfTokenKey),
}
