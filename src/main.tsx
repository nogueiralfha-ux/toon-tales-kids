import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { captureAttributionFromUrl } from './services/metaTracking';
import { captureAffiliateRefFromUrl } from './services/affiliateTracking';
import './index.css';

captureAttributionFromUrl();
captureAffiliateRefFromUrl();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </AuthProvider>
  </StrictMode>,
);

