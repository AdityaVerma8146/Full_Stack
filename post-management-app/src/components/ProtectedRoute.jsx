import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

import { selectCurrentRole, selectCurrentUser } from '../redux/selectors'

export function ProtectedRoute({ children }) {
  const user = useSelector(selectCurrentUser)

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

export function RoleProtectedRoute({ children, allowedRoles }) {
  const user = useSelector(selectCurrentUser)
  const role = useSelector(selectCurrentRole)

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(role)) {
    return (
      <section className="panel access-denied">
        <p className="eyebrow">Access denied</p>
        <h2>You do not have permission to open this route.</h2>
        <p>
          Your active role is <strong>{role}</strong>, but this area requires one of the following
          roles: {allowedRoles.join(', ')}.
        </p>
      </section>
    )
  }

  return children
}
