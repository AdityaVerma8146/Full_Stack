import { useDispatch, useSelector } from 'react-redux'

import { deleteDraft } from '../redux/postsSlice'
import { selectAllDrafts, selectCanDeleteDrafts, selectMultiPlatformDrafts } from '../redux/selectors'

export function DraftList() {
  const dispatch = useDispatch()
  const drafts = useSelector(selectAllDrafts)
  const multiPlatformDrafts = useSelector(selectMultiPlatformDrafts)
  const canDeleteDrafts = useSelector(selectCanDeleteDrafts)

  const handleDelete = (draftId) => {
    dispatch(deleteDraft(draftId))
  }

  return (
    <section className="panel draft-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Draft Queue</p>
          <h2>Saved drafts</h2>
        </div>
        <span className="pill">{drafts.length} total</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <strong>{drafts.length}</strong>
          <span>Drafts</span>
        </div>
        <div className="stat-card">
          <strong>{multiPlatformDrafts.length}</strong>
          <span>Multi-platform</span>
        </div>
      </div>

      {drafts.length === 0 ? (
        <div className="empty-state">
          <p>No drafts yet. Compose a post and save it to preview the workflow.</p>
        </div>
      ) : (
        <div className="draft-list">
          {drafts.map((draft) => (
            <article key={draft.id} className="draft-card">
              <div className="draft-card-top">
                <span className="draft-platforms">
                  {draft.platforms.join(' • ')}
                </span>
                <button
                  type="button"
                  className="danger-button"
                  disabled={!canDeleteDrafts}
                  onClick={() => handleDelete(draft.id)}
                >
                  Delete
                </button>
              </div>

              <p>{draft.content}</p>

              <div className="draft-meta">
                <span>
                  Media: {draft.mediaFiles?.length ? `${draft.mediaFiles.length} asset(s)` : 'Not attached'}
                </span>
                <span>{new Date(draft.updatedAt || draft.createdAt).toLocaleString()}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
