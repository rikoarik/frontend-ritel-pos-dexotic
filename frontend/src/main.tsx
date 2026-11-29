import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { DesignProvider } from './design';
import './design/styles.css';
import './design/motion.css';
import './design/navigation-motion.css';
import './features/interaction-feedback.css';

const root = document.getElementById('root');

if (!root) {
  throw new Error('Missing root element');
}

createRoot(root).render(
  <StrictMode>
    <DesignProvider>
      <App />
    </DesignProvider>
  </StrictMode>,
);
