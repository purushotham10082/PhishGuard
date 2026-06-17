import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        gutter={8}
        toastOptions={{
          duration: 4000,
          className: 'toast-dark',
          style: {
            background: '#1E293B',
            border: '1px solid rgba(56, 189, 248, 0.2)',
            color: '#F1F5F9',
            borderRadius: '12px',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          },
          success: {
            iconTheme: { primary: '#22C55E', secondary: '#1E293B' },
          },
          error: {
            iconTheme: { primary: '#EF4444', secondary: '#1E293B' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
