import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/sora/latin-400.css';
import '@fontsource/sora/latin-600.css';
import '@fontsource/sora/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/ui.css';
import './styles/app.css';
import './styles/pages.css';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { installGuards } from './lib/guard';
import { registerSW } from './lib/pwa';

installGuards();
registerSW();

createRoot(document.getElementById('root')).render(
  <ErrorBoundary root>
    <BrowserRouter><App /></BrowserRouter>
  </ErrorBoundary>
);
