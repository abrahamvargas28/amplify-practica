import { useEffect, useState } from 'react'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../amplify/data/resource'
import { Authenticator } from '@aws-amplify/ui-react'
import './App.css'

// Cliente tipado para hablar con la tabla "Todo".
const client = generateClient<Schema>()

function App() {
  const [todos, setTodos] = useState<Array<Schema['Todo']['type']>>([])

  useEffect(() => {
    // Ahora los Todos requieren sesión: observeQuery usa automáticamente
    // la identidad del usuario logueado (userPool) y solo trae SUS Todos.
    const sub = client.models.Todo.observeQuery().subscribe({
      next: (data) => setTodos([...data.items]),
    })
    return () => sub.unsubscribe()
  }, [])

  function createTodo() {
    const content = window.prompt('¿Qué quieres agregar?')
    if (content) {
      client.models.Todo.create({ content })
    }
  }

  function deleteTodo(id: string) {
    client.models.Todo.delete({ id })
  }

  // <Authenticator> envuelve toda la app: si no hay sesión, muestra la
  // pantalla de registro/inicio de Cognito. Si hay sesión, nos da
  // "user" (quién es) y "signOut" (cerrar sesión).
  return (
    <Authenticator>
      {({ signOut, user }) => (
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

          {todos.length === 0 && (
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
      )}
    </Authenticator>
  )
}

export default App
