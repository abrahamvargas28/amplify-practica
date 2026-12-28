import { useEffect, useState } from 'react'
import { generateClient } from 'aws-amplify/data'
import type { Schema } from '../amplify/data/resource'
import './App.css'

// Cliente para hablar con la base de datos (tu modelo "Todo").
// Está tipado con tu Schema, así que TypeScript te ayuda y autocompleta.
const client = generateClient<Schema>()

function App() {
  // Aquí guardamos en memoria la lista de todos que viene de DynamoDB.
  const [todos, setTodos] = useState<Array<Schema['Todo']['type']>>([])

  // Al cargar la pantalla, nos "suscribimos" a la tabla Todo:
  // observeQuery mantiene la lista actualizada en tiempo real.
  useEffect(() => {
    const sub = client.models.Todo.observeQuery().subscribe({
      next: (data) => setTodos([...data.items]),
    })
    // Al salir de la pantalla, cancelamos la suscripción.
    return () => sub.unsubscribe()
  }, [])

  // Crear un Todo nuevo (se guarda en DynamoDB al instante).
  function createTodo() {
    const content = window.prompt('¿Qué quieres agregar?')
    if (content) {
      client.models.Todo.create({ content })
    }
  }

  // Borrar un Todo por su id.
  function deleteTodo(id: string) {
    client.models.Todo.delete({ id })
  }

  return (
    <main style={{ maxWidth: 560, margin: '3rem auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>📝 Mis Todos</h1>
      <p style={{ color: '#555' }}>
        Guardados en DynamoDB a través de AppSync. ¡Pruébalo!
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

      <p style={{ color: '#999', fontSize: 13, marginTop: 24 }}>
        💡 Haz clic en un Todo para borrarlo.
      </p>
    </main>
  )
}

export default App
