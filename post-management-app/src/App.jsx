import { Provider, useDispatch, useSelector } from 'react-redux'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import { AdminPanel } from './components/AdminPanel'
import { DashboardPage } from './components/DashboardPage'
import { LoginPage } from './components/LoginPage'
import { ProtectedRoute, RoleProtectedRoute } from './components/ProtectedRoute'
import { logout } from './redux/authSlice'
import { selectCurrentRole, selectCurrentUser, selectStatus } from './redux/selectors'
import { store } from './redux/store'
import './App.css'

function AppContent() {
  const dispatch = useDispatch()
  const status = useSelector(selectStatus)
  const currentUser = useSelector(selectCurrentUser)
  const role = useSelector(selectCurrentRole)

  return (
    <div className="app-shell">
      <header className="hero-banner">
        <div>
          <p className="eyebrow">Social media operations</p>
          <h1>Post Management System</h1>
          <p className="subtitle">
            Compose, validate, and manage social publishing drafts with normalized Redux state,
            stateless JWT-style session handling, and role-aware route protection.
          </p>
        </div>

        <div className="hero-actions">
          <div className="status-badge">State: {status}</div>
          {currentUser ? (
            <div className="user-auth-strip">
              <span className="pill role-pill">{role}</span>
              <button type="button" className="ghost-button" onClick={() => dispatch(logout())}>
                Log out
              </button>
            </div>
          ) : (
            <a href="/login" className="ghost-button nav-anchor">
              Sign in
            </a>
          )}
        </div>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to={currentUser ? '/dashboard' : '/login'} replace />} />
        <Route path="/login" element={currentUser ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <RoleProtectedRoute allowedRoles={['admin']}>
              <AdminPanel />
            </RoleProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={currentUser ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </Provider>
  )
}
