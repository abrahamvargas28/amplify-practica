import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// --- Conexión con AWS Amplify ---
import { Amplify } from 'aws-amplify'
import outputs from '../amplify_outputs.json'

// Esto lee el archivo que generó el sandbox (URLs e IDs de tu backend)
// y configura la app para hablar con Cognito, AppSync y DynamoDB.
Amplify.configure(outputs)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
