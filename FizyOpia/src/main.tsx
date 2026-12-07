/**
 * @file main.tsx
 * @description FizyOpia Web Arayüzü Başlangıç Noktası (React 19 Root).
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App.js';
import './ui/styles.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root DOM elementi (#root) bulunamadı.');
}

createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
