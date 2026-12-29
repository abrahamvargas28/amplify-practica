import { useEffect, useState } from 'react'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../amplify/data/resource'
import { Authenticator } from '@aws-amplify/ui-react'
import type { AuthUser } from 'aws-amplify/auth'
import './App.css'

// Cliente tipado para hablar con la tabla "Todo".
const client = generateClient<Schema>()

/**
 * TodoList vive DENTRO de <Authenticator>, así que solo se monta cuando
 * YA hay una sesión iniciada. Eso arregla el problema que detectó CodeRabbit:
 * observeQuery() ahora corre siempre con un usuario autenticado.
 */
function TodoList({ signOut, user }: { signOut?: () => void; user?: AuthUser }) {
  const [todos, setTodos] = useState<Array<Schema['Todo']['type']>>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Nos suscribimos a los Todos del usuario logueado. Si algo falla
    // (sesión caída, red), lo mostramos en pantalla en vez de callarlo.
    const sub = client.models.Todo.observeQuery().subscribe({
      next: (data) => setTodos([...data.items]),
      error: (err) => {
        console.error(err)
        setError('No se pudieron cargar tus Todos. Revisa tu conexión o vuelve a iniciar sesión.')
      },
    })
    return () => sub.unsubscribe()
  }, [])

  async function createTodo() {
    const content = window.prompt('¿Qué quieres agregar?')
    if (!content) return
    try {
      await client.models.Todo.create({ content })
      setError(null)
    } catch (err) {
      console.error(err)
      setError('No se pudo guardar el Todo. Intenta de nuevo.')
    }
  }

  async function deleteTodo(id: string) {
    try {
      await client.models.Todo.delete({ id })
      setError(null)
    } catch (err) {
      console.error(err)
      setError('No se pudo borrar el Todo. Intenta de nuevo.')
    }
  }

  return (
    <main
      style={{
        maxWidth: 560,
        margin: '3rem auto',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <h1>📝 Mis Todos</h1>
      <p style={{ color: '#555' }}>
        Hola, <strong>{user?.signInDetails?.loginId ?? 'usuario'}</strong> 👋
        <br />
        Estos Todos son <strong>solo tuyos</strong> (guardados con tu dueño en DynamoDB).
      </p>

      {error && (
        <p
          style={{
            background: '#fef2f2',
            color: '#b91c1c',
            border: '1px solid #fecaca',
            borderRadius: 8,
            padding: '10px 14px',
          }}
        >
          ⚠️ {error}
        </p>
      )}

      <button
        onClick={createTodo}
        style={{
          padding: '8px 16px',
          fontSize: 16,
          cursor: 'pointer',
          borderRadius: 8,
          border: '1px solid #4f46e5',
          background: '#4f46e5',
          color: 'white',
        }}
      >
        + Nuevo Todo
      </button>

      <ul style={{ listStyle: 'none', padding: 0, marginTop: 24 }}>
        {todos.map((todo) => (
          <li
            key={todo.id}
            onClick={() => deleteTodo(todo.id)}
            title="Clic para borrar"
            style={{
              padding: '12px 16px',
              marginBottom: 8,
              borderRadius: 8,
              background: '#f3f4f6',
              cursor: 'pointer',
            }}
          >
            {todo.content}
          </li>
        ))}
      </ul>

      {todos.length === 0 && !error && (
        <p style={{ color: '#999' }}>Aún no hay todos. Crea el primero 👆</p>
      )}

      <button
        onClick={signOut}
        style={{
          marginTop: 24,
          padding: '6px 14px',
          cursor: 'pointer',
          borderRadius: 8,
          border: '1px solid #ccc',
          background: 'white',
          color: '#333',
        }}
      >
        Cerrar sesión
      </button>
    </main>
  )
}

function App() {
  return (
    <Authenticator>
      {({ signOut, user }) => (
        // key={user.userId}: si cambia la cuenta, React reinicia TodoList
        // por completo (estado nuevo, suscripción nueva). Así NUNCA se ven
        // los Todos en caché del usuario anterior. (Fix de CodeRabbit)
        <TodoList key={user?.userId} signOut={signOut} user={user} />
      )}
    </Authenticator>
  )
}

export default App
