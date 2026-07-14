import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'El Agregador',
    short_name: 'El Agregador',
    description: 'Dossier diario de prensa española. Cuatro cabeceras, una lectura.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#f4efe6',
    theme_color: '#1a1a1a',
    orientation: 'portrait',
    scope: '/',
    lang: 'es',
    categories: ['news', 'lifestyle'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Mi dossier',
        short_name: 'Dossier',
        description: 'Ver el dossier de hoy',
        url: '/dashboard',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
      {
        name: 'Archivo',
        short_name: 'Archivo',
        description: 'Ediciones anteriores',
        url: '/archivo',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
    ],
  }
}
