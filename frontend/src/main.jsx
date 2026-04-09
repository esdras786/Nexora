import React from 'react'
import ReactDOM from 'react-dom/client'
import AppRouter from './router/AppRouter'
import { AuthProvider } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import { NotificationProvider } from './context/NotificationContext'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <SocketProvider>
         <NotificationProvider>
            <AppRouter />
            <ToastContainer 
               theme="dark" 
               position="top-right" 
               autoClose={4000} 
               hideProgressBar={false}
            />
         </NotificationProvider>
      </SocketProvider>
    </AuthProvider>
  </React.StrictMode>,
)
