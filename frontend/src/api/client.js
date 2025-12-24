import axios from 'axios'

import { API_BASE_URL } from '../config'

const ACCESS_KEY = 'tm_access'
const REFRESH_KEY = 'tm_refresh'

export const tokenStore = {
  getAccess() {
    return localStorage.getItem(ACCESS_KEY)
  },
  getRefresh() {
    return localStorage.getItem(REFRESH_KEY)
  },
  setTokens({ access, refresh }) {
    if (access) localStorage.setItem(ACCESS_KEY, access)
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
  }
}

export const api = axios.create({
  baseURL: API_BASE_URL
})

api.interceptors.request.use((config) => {
  const access = tokenStore.getAccess()
  if (access) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${access}`
  }
  return config
})

let refreshingPromise = null

async function refreshAccessToken() {
  const refresh = tokenStore.getRefresh()
  if (!refresh) {
    throw new Error('No refresh token')
  }

  const res = await axios.post(`${API_BASE_URL}/api/auth/refresh/`, { refresh })
  tokenStore.setTokens({ access: res.data.access })
  return res.data.access
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    const status = error.response?.status

    if (!original || original._retry || status !== 401) {
      return Promise.reject(error)
    }

    original._retry = true

    try {
      if (!refreshingPromise) {
        refreshingPromise = refreshAccessToken().finally(() => {
          refreshingPromise = null
        })
      }

      const newAccess = await refreshingPromise
      original.headers = original.headers || {}
      original.headers.Authorization = `Bearer ${newAccess}`
      return api(original)
    } catch (e) {
      tokenStore.clear()
      return Promise.reject(error)
    }
  }
)
