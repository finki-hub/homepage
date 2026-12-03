import { createRoot } from 'react-dom/client';

import App from './App.tsx';
import './index.css';
import { initPostHog } from './lib/posthog.ts';

const rootElement = document.querySelector('#root');
if (rootElement) {
  createRoot(rootElement).render(<App />);
}

// The SDK loads from a separate chunk once the browser is idle.
void initPostHog();
