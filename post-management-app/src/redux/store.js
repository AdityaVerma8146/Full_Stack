import { configureStore } from '@reduxjs/toolkit'

import authReducer from './authSlice'
import postsReducer from './postsSlice'

const buildPreloadedState = () => {
  if (typeof window === 'undefined') {
    return undefined
  }

  try {
    const raw = window.localStorage.getItem('post-management-state')
    if (!raw) {
      return undefined
    }

    const parsed = JSON.parse(raw)
    return {
      posts: parsed.posts ?? parsed,
      auth: parsed.auth ?? undefined,
    }
  } catch (error) {
    console.warn('Unable to read persisted state:', error)
    return undefined
  }
}

export const store = configureStore({
  reducer: {
    posts: postsReducer,
    auth: authReducer,
  },
  preloadedState: buildPreloadedState(),
})

store.subscribe(() => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(
      'post-management-state',
      JSON.stringify(store.getState()),
    )
  }
})
