import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from '@/app/store.js';
import App from './App.jsx';
import { Toaster } from '@/components/ui/sonner.jsx';
import { LanguageProvider } from '@/context/LanguageContext.jsx';
import 'leaflet/dist/leaflet.css';
import 'react-day-picker/dist/style.css';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <LanguageProvider>
        <BrowserRouter>
          <App />
          <Toaster />
        </BrowserRouter>
      </LanguageProvider>
    </Provider>
  </React.StrictMode>,
);
