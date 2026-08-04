import { createSelector } from 'reselect'

import { PLATFORM_RULES } from './postsSlice'

const selectDraftsEntities = (state) => state.posts?.drafts?.entities ?? {}
const selectDraftsIds = (state) => state.posts?.drafts?.ids ?? []
const selectSelectedPlatforms = (state) => state.posts?.selectedPlatforms ?? []
const selectComposerContent = (state) => state.posts?.composer?.content ?? ''
const selectComposerHasMedia = (state) =>
  (state.posts?.composer?.mediaFiles?.length || 0) > 0 || state.posts?.composer?.hasMedia
const selectComposerMediaFiles = (state) => state.posts?.composer?.mediaFiles ?? []
const selectStatus = (state) => state.posts?.status ?? 'idle'
const selectCurrentUser = (state) => state.auth?.user ?? null
const selectCurrentRole = (state) => state.auth?.user?.role ?? 'viewer'
const selectAuthError = (state) => state.auth?.error ?? null

export const selectAllDrafts = createSelector(
  [selectDraftsIds, selectDraftsEntities],
  (ids, entities) => ids.map((id) => entities[id]).filter(Boolean),
)

export const selectMultiPlatformDrafts = createSelector([selectAllDrafts], (drafts) =>
  drafts.filter((draft) => draft.platforms?.length > 1),
)

export const selectValidationSnapshot = createSelector(
  [selectSelectedPlatforms, selectComposerContent, selectComposerHasMedia, selectComposerMediaFiles],
  (platforms, content, hasMedia, mediaFiles) => {
    const errors = []

    if (platforms.length === 0) {
      errors.push('Select at least one platform before saving your post.')
    }

    if (!content.trim()) {
      errors.push('Add a short caption or message to continue.')
    }

    platforms.forEach((platformKey) => {
      const rule = PLATFORM_RULES[platformKey]
      if (!rule) {
        return
      }

      if (content.length > rule.maxChar) {
        errors.push(
          `${rule.name} exceeded its limit (${content.length}/${rule.maxChar}).`,
        )
      }

      if (rule.mediaRequired && mediaFiles.length === 0) {
        errors.push(`${rule.name} requires at least one media item.`)
      }
    })

    return {
      errors,
      isValid: errors.length === 0,
      contentLength: content.length,
      activePlatformCount: platforms.length,
      mediaFileCount: mediaFiles.length,
    }
  },
)

export const selectCanWritePosts = createSelector([selectCurrentRole], (role) => role !== 'viewer')
export const selectCanDeleteDrafts = createSelector([selectCurrentRole], (role) => role === 'admin' || role === 'editor')

export {
  selectSelectedPlatforms,
  selectComposerContent,
  selectComposerHasMedia,
  selectComposerMediaFiles,
  selectStatus,
  selectCurrentUser,
  selectCurrentRole,
  selectAuthError,
}
