import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { PLATFORM_RULES, resetComposer, saveDraftToApi, setPlatforms, updateComposer } from '../redux/postsSlice'
import {
  selectCanWritePosts,
  selectComposerContent,
  selectComposerHasMedia,
  selectComposerMediaFiles,
  selectCurrentRole,
  selectSelectedPlatforms,
  selectValidationSnapshot,
} from '../redux/selectors'

const platformButtons = Object.entries(PLATFORM_RULES)

export function PostComposer() {
  const dispatch = useDispatch()
  const selectedPlatforms = useSelector(selectSelectedPlatforms)
  const content = useSelector(selectComposerContent)
  const hasMedia = useSelector(selectComposerHasMedia)
  const mediaFiles = useSelector(selectComposerMediaFiles)
  const validation = useSelector(selectValidationSnapshot)
  const canWritePosts = useSelector(selectCanWritePosts)
  const currentRole = useSelector(selectCurrentRole)
  const [isDragActive, setIsDragActive] = useState(false)

  const selectedPlatformLabels = useMemo(
    () => selectedPlatforms.map((key) => PLATFORM_RULES[key]?.name).filter(Boolean),
    [selectedPlatforms],
  )

  const handlePlatformToggle = (platformKey) => {
    const alreadySelected = selectedPlatforms.includes(platformKey)
    const updatedPlatforms = alreadySelected
      ? selectedPlatforms.filter((platform) => platform !== platformKey)
      : [...selectedPlatforms, platformKey]

    dispatch(setPlatforms(updatedPlatforms))
  }

  const convertFilesToMediaModels = (fileList) =>
    Promise.all(
      Array.from(fileList).map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader()
            reader.onload = () => {
              resolve({
                id: `${file.name}-${file.lastModified}-${file.size}`,
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified,
                previewUrl: file.type.startsWith('image/') ? reader.result : null,
              })
            }
            reader.readAsDataURL(file)
          }),
      ),
    )

  const handleFiles = async (fileList) => {
    const nextFiles = await convertFilesToMediaModels(fileList)
    dispatch(updateComposer({ field: 'mediaFiles', value: [...mediaFiles, ...nextFiles] }))
  }

  const handleMediaUpload = async (event) => {
    await handleFiles(event.target.files)
    event.target.value = ''
  }

  const handleDrop = async (event) => {
    event.preventDefault()
    setIsDragActive(false)
    await handleFiles(event.dataTransfer.files)
  }

  const handleRemoveFile = (idToRemove) => {
    const nextFiles = mediaFiles.filter((file) => file.id !== idToRemove)
    dispatch(updateComposer({ field: 'mediaFiles', value: nextFiles }))
  }

  const handleSaveDraft = () => {
    if (!validation.isValid) {
      return
    }

    dispatch(
      saveDraftToApi({
        content,
        platforms: selectedPlatforms,
        hasMedia,
        mediaFiles,
      }),
    )
    dispatch(resetComposer())
  }

  const totalLimit = useMemo(
    () => selectedPlatforms.reduce((max, key) => Math.max(max, PLATFORM_RULES[key]?.maxChar || 0), 0),
    [selectedPlatforms],
  )

  const progressRatio = Math.min((content.length / totalLimit) * 100 || 0, 100)

  return (
    <section className="panel composer-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Composer</p>
          <h2>Multi-platform post designer</h2>
        </div>
        <span className="pill">Live validation</span>
      </div>

      <div className="platform-selector">
        {platformButtons.map(([platformKey, rule]) => {
          const isSelected = selectedPlatforms.includes(platformKey)
          return (
            <button
              key={platformKey}
              type="button"
              className={`platform-button ${isSelected ? 'selected' : ''}`}
              onClick={() => handlePlatformToggle(platformKey)}
              disabled={!canWritePosts}
            >
              <span className="platform-name">{rule.name}</span>
              <span className="platform-limit">{rule.maxChar} chars</span>
            </button>
          )
        })}
      </div>

      <label className="field-label" htmlFor="post-content">
        Caption / Post content
      </label>
      <textarea
        id="post-content"
        value={content}
        onChange={(event) =>
          dispatch(updateComposer({ field: 'content', value: event.target.value }))
        }
        placeholder="Share your next update across platforms..."
        className="composer-input"
        rows={6}
        disabled={!canWritePosts}
      />

      <div className="composer-toolbar">
        <label
          className={`media-upload-wrapper ${isDragActive ? 'drag-active' : ''}`}
          onDragOver={(event) => {
            if (!canWritePosts) {
              return
            }
            event.preventDefault()
            setIsDragActive(true)
          }}
          onDragLeave={() => setIsDragActive(false)}
          onDrop={canWritePosts ? handleDrop : undefined}
        >
          <span>Attach media assets</span>
          <small>Drag and drop or browse files</small>
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={canWritePosts ? handleMediaUpload : undefined}
            disabled={!canWritePosts}
          />
        </label>

        <div className="counter-box">
          <span>{validation.contentLength}</span>
          <small>chars</small>
        </div>
      </div>

      {mediaFiles.length > 0 && (
        <div className="asset-preview-list">
          {mediaFiles.map((file) => (
            <div key={file.id} className="asset-card">
              {file.previewUrl ? (
                <img src={file.previewUrl} alt={file.name} className="asset-thumb" />
              ) : (
                <div className="asset-fallback">Media</div>
              )}
              <div className="asset-info">
                <span>{file.name}</span>
                <button type="button" className="remove-asset-button" onClick={() => handleRemoveFile(file.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="validation-meter" aria-hidden="true">
        <div className="validation-bar" style={{ width: `${progressRatio}%` }} />
      </div>

      <div className="criteria-list">
        <span>Active targets: {selectedPlatformLabels.join(' • ') || 'None selected'}</span>
        <span>Media rule: {hasMedia ? `${validation.mediaFileCount} attached` : 'Not attached'}</span>
      </div>

      <div className={`feedback ${validation.isValid ? 'success' : 'error'}`}>
        {validation.errors.length > 0 ? (
          <ul>
            {validation.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        ) : (
          <p>All active platform constraints are met.</p>
        )}
      </div>

      {!canWritePosts ? (
        <div className="feedback error">
          <p>
            <strong>{currentRole}</strong> role is read-only. Only <strong>admin</strong> and{' '}
            <strong>editor</strong> accounts can compose or save drafts.
          </p>
        </div>
      ) : null}

      <button
        type="button"
        className="primary-button"
        disabled={!canWritePosts || !validation.isValid || !content.trim()}
        onClick={handleSaveDraft}
      >
        Save draft
      </button>
    </section>
  )
}
