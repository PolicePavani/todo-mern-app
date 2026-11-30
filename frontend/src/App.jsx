
import { useState, useEffect } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import './App.css'

const API = 'http://localhost:5000/api'

function App() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [todos, setTodos] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  // Fetch Todos from MongoDB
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

  // Automatically fetch tasks whenever the user is logged in
  useEffect(() => {
    if (token) {
      fetchTodos(token)
    }
  }, [token])

  // Register User
  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('Registering...')

    try {
      const response = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Registration failed')
        return
      }

      setMessage('Registration successful! Please login.')
      setIsRegister(false)
      setName('')
      setPassword('')
    } catch (error) {
      setMessage('Could not connect to backend')
    } finally {
      setLoading(false)
    }
  }

  // Email and Password Login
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
    } catch (error) {
      setMessage('Could not connect to backend')
    } finally {
      setLoading(false)
    }
  }

  // Google Login
  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true)
    setMessage('Signing in with Google...')

    try {
      const response = await fetch(`${API}/auth/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          credential: credentialResponse.credential,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Google login failed')
        return
      }

      localStorage.setItem('token', data.token)
      setToken(data.token)
      setMessage('Google login successful!')
    } catch (error) {
      setMessage('Could not connect to backend')
    } finally {
      setLoading(false)
    }
  }

  // Add Todo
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

  // Complete or Undo Todo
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
        prev.map((item) =>
          item._id === todo._id ? data : item
        )
      )
    } catch (error) {
      setMessage('Could not update task')
    }
  }

  // Edit Todo
  const handleEdit = async (todo) => {
    const newTitle = window.prompt(
      'Enter updated task title:',
      todo.title
    )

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
        prev.map((item) =>
          item._id === todo._id ? data : item
        )
      )

      setMessage('Task updated successfully!')
    } catch (error) {
      setMessage('Could not edit task')
    }
  }

  // Delete Todo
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

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken('')
    setTodos([])
    setEmail('')
    setPassword('')
    setName('')
    setMessage('Logged out successfully')
  }

  // Dashboard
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
            <p className="empty-message">
              No tasks yet. Add your first task!
            </p>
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

  // Login and Registration Page
  return (
    <div className="login-container">
      <h1>Todo App</h1>

      <h2>{isRegister ? 'Create Account' : 'Welcome Back!'}</h2>

      <form onSubmit={isRegister ? handleRegister : handleLogin}>
        {isRegister && (
          <div>
            <label>Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        )}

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
          {loading
            ? 'Please wait...'
            : isRegister
              ? 'Register'
              : 'Login'}
        </button>
      </form>

      {!isRegister && (
        <div style={{ marginTop: '20px' }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setMessage('Google login failed')}
          />
        </div>
      )}

      <p>
        {isRegister ? 'Already have an account?' : "Don't have an account?"}
        {' '}

        <button
          type="button"
          onClick={() => {
            setIsRegister(!isRegister)
            setMessage('')
          }}
        >
          {isRegister ? 'Login' : 'Register'}
        </button>
      </p>

      {message && <p>{message}</p>}
    </div>
  )
}

export default App
