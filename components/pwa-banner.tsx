'use client'
import { useEffect, useState } from 'react'

export default function PwaBanner() {
  const [showBanner, setShowBanner] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    // Mostrar solo en iOS Safari y si aún no está instalado como PWA
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent)
    const isInStandaloneMode = window.matchMedia('(display-mode: standalone)').matches
    const wasDismissed = localStorage.getItem('pwa-banner-dismissed') === 'true'

    if (isIos && !isInStandaloneMode && !wasDismissed) {
      setShowBanner(true)
    }
  }, [])

  function dismiss() {
    localStorage.setItem('pwa-banner-dismissed', 'true')
    setDismissed(true)
  }

  if (!showBanner || dismissed) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4"
      style={{ background: '#1a1a1a' }}>
      <div className="max-w-lg mx-auto flex items-start gap-3">
        {/* Icono */}
        <div className="w-12 h-12 flex-shrink-0 rounded-xl overflow-hidden border border-gray-600">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/apple-touch-icon.png" alt="El Agregador" className="w-full h-full" />
        </div>

        {/* Texto */}
        <div className="flex-1 text-white">
          <p className="font-bold text-sm leading-tight">Añade El Agregador a tu inicio</p>
          <p className="text-xs text-gray-300 mt-1 leading-snug">
            Toca{' '}
            <span className="inline-block align-middle text-base">⎙</span>
            {' '}y luego <strong>&ldquo;Añadir a pantalla de inicio&rdquo;</strong>
          </p>
        </div>

        {/* Cerrar */}
        <button onClick={dismiss}
          className="text-gray-400 hover:text-white text-xl leading-none flex-shrink-0 mt-0.5"
          aria-label="Cerrar">
          ×
        </button>
      </div>

      {/* Flecha apuntando abajo (al botón compartir de iOS) */}
      <div className="text-center mt-2">
        <span className="text-gray-500 text-xs">↓ El botón está abajo a la derecha</span>
      </div>
    </div>
  )
}
