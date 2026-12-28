import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import SimpleMenu from './SimpleMenu.tsx';
import './index.css';
import './reference-menu.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SimpleMenu />
  </StrictMode>,
);
