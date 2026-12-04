import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { IssueProvider } from './store.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <IssueProvider>
      <App />
    </IssueProvider>
  </StrictMode>,
)
