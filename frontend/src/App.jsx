
import { useState } from 'react'
import './App.css'

const API = 'https://todo-mern-app-1-aaox.onrender.com/api'

function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [todos, setTodos] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchTodos = async (authToken) => {
    try {
      const response = await fetch(`${API}/todos`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load tasks')
      }

      setTodos(data)
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('Logging in...')

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Login failed')
        return
      }

      localStorage.setItem('token', data.token)
      setToken(data.token)
      setMessage('Login successful!')
      await fetchTodos(data.token)
    } catch (error) {
      setMessage('Could not connect to backend')
    } finally {
      setLoading(false)
    }
  }

  const handleAddTodo = async (e) => {
    e.preventDefault()

    if (!title.trim()) return

    try {
      const response = await fetch(`${API}/todos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description }),
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Could not add task')
        return
      }

      setTodos((prev) => [data, ...prev])
      setTitle('')
      setDescription('')
      setMessage('Task added successfully!')
    } catch (error) {
      setMessage('Could not add task')
    }
  }

  const handleToggle = async (todo) => {
    try {
      const response = await fetch(`${API}/todos/${todo._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ completed: !todo.completed }),
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Update failed')
        return
      }

      setTodos((prev) =>
        prev.map((item) => item._id === todo._id ? data : item)
      )
    } catch (error) {
      setMessage('Could not update task')
    }
  }

  const handleEdit = async (todo) => {
    const newTitle = window.prompt('Enter updated task title:', todo.title)

    if (newTitle === null || !newTitle.trim()) return

    const newDescription = window.prompt(
      'Enter updated description:',
      todo.description || ''
    )

    if (newDescription === null) return

    try {
      const response = await fetch(`${API}/todos/${todo._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newTitle.trim(),
          description: newDescription,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Edit failed')
        return
      }

      setTodos((prev) =>
        prev.map((item) => item._id === todo._id ? data : item)
      )

      setMessage('Task updated successfully!')
    } catch (error) {
      setMessage('Could not edit task')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return

    try {
      const response = await fetch(`${API}/todos/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Delete failed')
        return
      }

      setTodos((prev) => prev.filter((todo) => todo._id !== id))
      setMessage('Task deleted successfully!')
    } catch (error) {
      setMessage('Could not delete task')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken('')
    setTodos([])
    setEmail('')
    setPassword('')
    setMessage('Logged out successfully')
  }

  if (token) {
    return (
      <div className="dashboard">
        <header className="dashboard-header">
          <div>
            <h1>My Todo App</h1>
            <p>Organize your day, one task at a time.</p>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </header>

        <section className="todo-form">
          <h2>Add New Task</h2>

          <form onSubmit={handleAddTodo}>
            <input
              type="text"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Add a description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <button type="submit">+ Add Task</button>
          </form>
        </section>

        <section className="todo-list">
          <h2>My Tasks ({todos.length})</h2>

          {todos.length === 0 ? (
            <p className="empty-message">No tasks yet. Add your first task!</p>
          ) : (
            todos.map((todo) => (
              <div className="todo-card" key={todo._id}>
                <div className="todo-info">
                  <h3 className={todo.completed ? 'completed' : ''}>
                    {todo.title}
                  </h3>
                  <p>{todo.description}</p>
                  <span className={todo.completed ? 'status done' : 'status'}>
                    {todo.completed ? 'Completed' : 'Pending'}
                  </span>
                </div>

                <div className="todo-actions">
                  <button onClick={() => handleToggle(todo)}>
                    {todo.completed ? 'Undo' : 'Complete'}
                  </button>

                  <button onClick={() => handleEdit(todo)}>
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(todo._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        {message && <p className="app-message">{message}</p>}
      </div>
    )
  }

  return (
    <div className="login-container">
      <h1>Todo App</h1>
      <h2>Welcome Back!</h2>

      <form onSubmit={handleLogin}>
        <div>
          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  )
}

export default App
