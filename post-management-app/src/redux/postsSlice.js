import { createAsyncThunk, createSlice, nanoid } from '@reduxjs/toolkit'

const PLATFORM_RULES = {
  twitter: { name: 'Twitter / X', maxChar: 280, mediaRequired: false },
  linkedin: { name: 'LinkedIn', maxChar: 3000, mediaRequired: false },
  instagram: { name: 'Instagram', maxChar: 2200, mediaRequired: true },
}

const defaultState = {
  drafts: {
    ids: [],
    entities: {},
  },
  selectedPlatforms: ['twitter'],
  composer: {
    content: '',
    hasMedia: false,
    mediaFiles: [],
  },
  status: 'idle',
  error: null,
}

const loadStateFromStorage = () => {
  if (typeof window === 'undefined') {
    return defaultState
  }

  try {
    const raw = window.localStorage.getItem('post-management-state')
    if (!raw) {
      return defaultState
    }

    const parsed = JSON.parse(raw)
    const persistedPosts = parsed?.posts ?? parsed

    return {
      ...defaultState,
      ...persistedPosts,
      drafts: {
        ids: persistedPosts?.drafts?.ids ?? [],
        entities: persistedPosts?.drafts?.entities ?? {},
      },
      composer: {
        ...defaultState.composer,
        ...(persistedPosts?.composer ?? {}),
        mediaFiles: persistedPosts?.composer?.mediaFiles ?? [],
      },
    }
  } catch (error) {
    console.warn('Unable to restore Redux state from localStorage:', error)
    return defaultState
  }
}

export const saveDraftToApi = createAsyncThunk(
  'posts/saveDraftToApi',
  async (draftData, { rejectWithValue }) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 450))

      const sanitized = {
        ...draftData,
        id: draftData.id ?? nanoid(),
        createdAt: draftData.createdAt ?? new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      return sanitized
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to save draft')
    }
  },
)

const postsSlice = createSlice({
  name: 'posts',
  initialState: loadStateFromStorage(),
  reducers: {
    setPlatforms(state, action) {
      state.selectedPlatforms = action.payload
    },
    updateComposer(state, action) {
      const { field, value } = action.payload
      state.composer[field] = value

      if (field === 'mediaFiles') {
        state.composer.hasMedia = Array.isArray(value) && value.length > 0
      }
    },
    resetComposer(state) {
      state.composer = { content: '', hasMedia: false, mediaFiles: [] }
    },
    addDraft(state, action) {
      const draft = action.payload
      if (!state.drafts.entities[draft.id]) {
        state.drafts.ids.push(draft.id)
      }
      state.drafts.entities[draft.id] = draft
    },
    deleteDraft(state, action) {
      const id = action.payload
      state.drafts.ids = state.drafts.ids.filter((draftId) => draftId !== id)
      delete state.drafts.entities[id]
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(saveDraftToApi.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(saveDraftToApi.fulfilled, (state, action) => {
        state.status = 'succeeded'
        const draft = action.payload
        if (!state.drafts.entities[draft.id]) {
          state.drafts.ids.push(draft.id)
        }
        state.drafts.entities[draft.id] = draft
      })
      .addCase(saveDraftToApi.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Unable to save draft'
      })
  },
})

export const { setPlatforms, updateComposer, resetComposer, addDraft, deleteDraft } =
  postsSlice.actions

export { PLATFORM_RULES }
export default postsSlice.reducer
