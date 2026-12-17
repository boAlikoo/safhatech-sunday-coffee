import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { themeConfig } from './config/theme.js';

const { colors, typography } = themeConfig;
for (const [name, value] of Object.entries(colors)) {
  document.documentElement.style.setProperty(`--menu-color-${name}`, value);
}

for (const [name, value] of Object.entries(typography)) {
  document.documentElement.style.setProperty(`--menu-font-${name}`, value);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
