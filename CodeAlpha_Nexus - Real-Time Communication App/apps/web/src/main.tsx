import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        expand={false}
        richColors
        theme="dark"
        toastOptions={{
          style: {
            background: 'hsl(222 40% 10%)',
            border: '1px solid hsl(220 20% 18%)',
            color: 'hsl(210 20% 95%)',
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
