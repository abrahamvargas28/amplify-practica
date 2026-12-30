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
 * ya hay sesión: observeQuery() siempre corre con un usuario autenticado.
 */
function TodoList({ signOut, user }: { signOut?: () => void; user?: AuthUser }) {
  const [todos, setTodos] = useState<Array<Schema['Todo']['type']>>([])

  // Dos errores SEPARADOS (recomendación de CodeRabbit):
  //  - loadError: problema al CARGAR la lista (la suscripción).
  //  - actionError: problema al CREAR o BORRAR (una mutación).
  // Un éxito al crear/borrar NO debe borrar el aviso de carga, porque
  // la lista podría seguir desactualizada.
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  // loaded: ¿ya llegó el PRIMER snapshot de la suscripción? Mientras es false,
  // todos=[] significa "cargando", no "no hay nada". Evita mostrar el mensaje
  // de lista vacía por un instante a un usuario que sí tiene Todos.
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const sub = client.models.Todo.observeQuery().subscribe({
      next: (data) => {
        setTodos([...data.items])
        setLoaded(true)
        // Solo se limpia el error de carga cuando la observación se recupera.
        setLoadError(null)
      },
      error: (err) => {
        console.error(err)
        setLoadError('No se pudieron cargar tus Todos. Revisa tu conexión o vuelve a iniciar sesión.')
      },
    })
    return () => sub.unsubscribe()
  }, [])

  async function createTodo() {
    const content = window.prompt('¿Qué quieres agregar?')
    if (!content) return
    try {
      // Amplify Data NO lanza excepción cuando AppSync rechaza la escritura:
      // devuelve los fallos en el campo `errors` del resultado. Hay que
      // revisarlo antes de dar la operación por exitosa.
      const { errors } = await client.models.Todo.create({ content })
      if (errors?.length) {
        console.error(errors)
        setActionError('No se pudo guardar el Todo. Intenta de nuevo.')
        return
      }
      setActionError(null) // limpia solo el error de acción, no el de carga
    } catch (err) {
      console.error(err)
      setActionError('No se pudo guardar el Todo. Intenta de nuevo.')
    }
  }

  async function deleteTodo(id: string) {
    try {
      const { errors } = await client.models.Todo.delete({ id })
      if (errors?.length) {
        console.error(errors)
        setActionError('No se pudo borrar el Todo. Intenta de nuevo.')
        return
      }
      setActionError(null) // limpia solo el error de acción, no el de carga
    } catch (err) {
      console.error(err)
      setActionError('No se pudo borrar el Todo. Intenta de nuevo.')
    }
  }

  const bannerStyle = {
    background: '#fef2f2',
    color: '#b91c1c',
    border: '1px solid #fecaca',
    borderRadius: 8,
    padding: '10px 14px',
    marginBottom: 8,
  } as const

  return (
    <main
      style={{
        maxWidth: 560,
        margin: '3rem auto',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <h1> 📝 Mis Pendientes </h1>
      <p style={{ color: '#555' }}>
        Hola, <strong>{user?.signInDetails?.loginId ?? 'usuario'}</strong> 👋
        <br />
               Listado de tareas que debo realizar
      </p>

      {loadError && <p style={bannerStyle}>⚠️ {loadError}</p>}
      {actionError && <p style={bannerStyle}>⚠️ {actionError}</p>}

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
        Agregar a la lista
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

      {loaded && todos.length === 0 && !loadError && (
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
        // key={user.userId}: al cambiar de cuenta, React reinicia TodoList
        // por completo (estado y suscripción nuevos). Evita ver Todos en
        // caché del usuario anterior.
        <TodoList key={user?.userId} signOut={signOut} user={user} />
      )}
    </Authenticator>
  )
}

export default App
