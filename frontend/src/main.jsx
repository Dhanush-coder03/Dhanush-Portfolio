import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { PortfolioDataProvider } from './context/PortfolioDataContext';
import { ProfileProvider } from './context/ProfileContext';
import './styles.css';

const root = ReactDOM.createRoot(document.getElementById('root'));

if (window.location.pathname.startsWith('/admin')) {
  // Admin panel: its own lazy chunk (router, forms, uploads). Visitors never download it.
  import('./admin').then(({ default: AdminRoot }) =>
    root.render(
      <React.StrictMode>
        <AdminRoot />
      </React.StrictMode>,
    ),
  );
} else {
  root.render(
    <React.StrictMode>
      <PortfolioDataProvider>
        <ProfileProvider>
          <App />
        </ProfileProvider>
      </PortfolioDataProvider>
    </React.StrictMode>,
  );
}
