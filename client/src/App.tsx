import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router'

function App() {
  const [health, setHealth] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setHealth(data.status))
      .catch(() => setHealth('unreachable'))
  }, [])

  return (
    <>
      <div className="p-4 text-sm text-gray-500">
        API status: <span className="font-medium text-gray-800">{health ?? 'checking...'}</span>
      </div>
      <Routes>
      <Route path="/login" element={<div>Login</div>} />
      <Route path="/" element={<div>Dashboard</div>} />
      <Route path="/tickets" element={<div>Tickets</div>} />
      <Route path="/tickets/:id" element={<div>Ticket Detail</div>} />
      <Route path="/admin/users" element={<div>Users</div>} />
      <Route path="/admin/knowledge" element={<div>Knowledge Base</div>} />
    </Routes>
    </>
  )
}

export default App
