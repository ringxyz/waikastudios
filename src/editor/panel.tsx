import React from 'react';
import { createRoot } from 'react-dom/client';
import { Keystatic } from '@keystatic/core/ui';
import local from '../../keystatic.config';

// La edición remota reutiliza los formularios, nunca el almacenamiento local de Astro.
const panel = {
  ...local,
  storage: { kind: 'cloud' as const },
  cloud: { project: 'waika-studios/waikastudios' },
};

createRoot(document.getElementById('panel')!).render(<Keystatic config={panel} />);
