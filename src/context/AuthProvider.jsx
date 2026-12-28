import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '@/api/authApi'
import { refreshSession, setSessionEndHandler } from '@/api/axiosClient'
import { tokenStore } from '@/api/tokenStore'
import { ADDRESS_INSTITUTE } from '@/lib/address'
import i18n from '@/lib/i18n'
import { rememberLogin } from '@/routes/navigation'
import { AuthContext } from './AuthContext'

// Holds no secret. It only avoids a pointless refresh for people who never logged in.
const HINT = 'classlink.loggedIn'

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => localStorage.getItem(HINT) === 'yes')

  const start = useCallback((data) => {
    tokenStore.set(data.accessToken)
    localStorage.setItem(HINT, 'yes')
    rememberLogin(data.user.instituteCode)
    // Platform admins have no saved language, so their choice in this browser is kept.
    if (data.user.instituteCode) i18n.changeLanguage(data.user.language.toLowerCase())
    setUser(data.user)
  }, [])

  const end = useCallback(() => {
    tokenStore.clear()
    localStorage.removeItem(HINT)
    // The next person on this computer must not see the last person's data.
    queryClient.clear()
    setUser(null)
  }, [queryClient])

  useEffect(() => {
    setSessionEndHandler(end)
    if (localStorage.getItem(HINT) !== 'yes') return
    refreshSession()
      .then((data) => {
        // Possible only when addresses share one login cookie. Never show one institute on another's address.
        if (ADDRESS_INSTITUTE && data.user.instituteCode !== ADDRESS_INSTITUTE) end()
        else start(data)
      })
      .catch((error) => {
        if (error.status === 401) end()
      })
      .finally(() => setLoading(false))
  }, [start, end])

  const value = useMemo(
    () => ({
      user,
      loading,
      login: async (values) => {
        const data = await authApi.login(values)
        queryClient.clear()
        start(data)
        return data.user
      },
      logout: async () => {
        await authApi.logout()
        end()
      },
      changeLanguage: async (language) => {
        await i18n.changeLanguage(language)
        if (user?.instituteCode) await authApi.saveLanguage(language)
      },
    }),
    [user, loading, start, end, queryClient],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
