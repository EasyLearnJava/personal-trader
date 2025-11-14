import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import TestPage from './TestPage'
import './index.css'

// Toggle between test page and main app
const USE_TEST_PAGE = false; // Set to false to use main app

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {USE_TEST_PAGE ? <TestPage /> : <App />}
  </React.StrictMode>,
)

