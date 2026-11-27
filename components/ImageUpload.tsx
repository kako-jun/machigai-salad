'use client'

import { useRef, useState, useEffect } from 'react'
import { useI18n } from '@/lib/i18n'
import { detectLineInApp, type LineEnv } from '@/lib/detectLineInApp'
import { showToast } from './Toast'
import { SaveIcon } from './icons'

type LoadState = 'loading' | 'ready' | 'error'

interface ImageUploadProps {
  onImageUpload: (imageDataUrl: string) => void
  onTwoImageUpload: (left: string, right: string) => void
  cvLoaded: boolean
  loadState: LoadState
  loadError: string | null
  onRetry: () => void
  saveCount?: number
  onOpenSaves?: () => void
}

export default function ImageUpload({
  onImageUpload,
  onTwoImageUpload,
  cvLoaded,
  loadState,
  loadError,
  onRetry,
  saveCount,
  onOpenSaves,
}: ImageUploadProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)
  const firstImageInputRef = useRef<HTMLInputElement>(null)
  const secondImageInputRef = useRef<HTMLInputElement>(null)
  const { t } = useI18n()

  const [albumPopupOpen, setAlbumPopupOpen] = useState(false)
  const [firstImageData, setFirstImageData] = useState<string | null>(null)
  const [lineEnv, setLineEnv] = useState<LineEnv>(null)
  const [iosHelpOpen, setIosHelpOpen] = useState(false)
  const [urlJustCopied, setUrlJustCopied] = useState(false)

  useEffect(() => {
    setLineEnv(detectLineInApp(navigator.userAgent))
  }, [])

  // iOS help modal: Escape key + body scroll lock + initial focus on close button
  const iosCloseBtnRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!iosHelpOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIosHelpOpen(false)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    // Defer focus to after the modal is painted
    const focusTimer = setTimeout(() => iosCloseBtnRef.current?.focus(), 0)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      clearTimeout(focusTimer)
    }
  }, [iosHelpOpen])

  const handleOpenExternal = () => {
    if (lineEnv === 'android') {
      const url = new URL(window.location.href)
      url.searchParams.set('openExternalBrowser', '1')
      window.location.href = url.toString()
    } else if (lineEnv === 'ios') {
      setIosHelpOpen(true)
    }
  }

  const copyTextFallback = (text: string): boolean => {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } finally {
      document.body.removeChild(ta)
    }
    return ok
  }

  const handleCopyUrl = async () => {
    const url = window.location.href
    let copied = false
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url)
        copied = true
      } catch {
        // fall through to execCommand fallback
      }
    }
    if (!copied) copied = copyTextFallback(url)
    if (copied) {
      setUrlJustCopied(true)
      setTimeout(() => setUrlJustCopied(false), 2000)
    } else {
      showToast(t('copyFailed'), 'error')
    }
  }

  const MAX_FILE_SIZE = 20 * 1024 * 1024 // 20MB

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > MAX_FILE_SIZE) {
      showToast(t('imageTooBig'), 'error')
      e.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const imageDataUrl = event.target?.result as string
      onImageUpload(imageDataUrl)
    }
    reader.onerror = () => {
      showToast(t('loadFailed'), 'error')
    }
    reader.readAsDataURL(file)
  }

  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        resolve(event.target?.result as string)
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsDataURL(file)
    })
  }

  const handleFirstImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''

    if (file.size > MAX_FILE_SIZE) {
      showToast(t('imageTooBig'), 'error')
      return
    }

    try {
      const dataUrl = await readFileAsDataUrl(file)
      setFirstImageData(dataUrl)
    } catch {
      showToast(t('loadFailed'), 'error')
    }
  }

  const handleSecondImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''

    if (file.size > MAX_FILE_SIZE) {
      showToast(t('imageTooBig'), 'error')
      setFirstImageData(null)
      return
    }

    try {
      const dataUrl = await readFileAsDataUrl(file)
      if (firstImageData) {
        onTwoImageUpload(firstImageData, dataUrl)
        setFirstImageData(null)
      }
    } catch {
      showToast(t('loadFailed'), 'error')
      setFirstImageData(null)
    }
  }

  const handleCameraClick = () => {
    cameraInputRef.current?.click()
  }

  const handleGalleryClick = () => {
    setAlbumPopupOpen(true)
  }

  const handleOneImageMode = () => {
    setAlbumPopupOpen(false)
    setFirstImageData(null)
    setTimeout(() => {
      galleryInputRef.current?.click()
    }, 50)
  }

  const handleTwoImageMode = () => {
    setAlbumPopupOpen(false)
    setTimeout(() => {
      firstImageInputRef.current?.click()
    }, 50)
  }

  return (
    <div className="animate-fade-in flex flex-col items-center py-10">
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
        disabled={!cvLoaded}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        disabled={!cvLoaded}
      />
      <input
        ref={firstImageInputRef}
        type="file"
        accept="image/*"
        onChange={handleFirstImageChange}
        className="hidden"
        disabled={!cvLoaded}
      />
      <input
        ref={secondImageInputRef}
        type="file"
        accept="image/*"
        onChange={handleSecondImageChange}
        className="hidden"
        disabled={!cvLoaded}
      />

      {/* Main panel — plain white sticker card, no gradients */}
      <div className="menu-card flex w-full flex-col items-center gap-5 px-5 py-6">
        {loadState === 'error' ? (
          /* Error state with retry */
          <div className="flex flex-col items-center gap-4 px-4 py-4">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full"
              style={{
                background: 'var(--error-bg)',
                border: '3px solid var(--error-border)',
                boxShadow: 'none',
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--error)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>

            <div className="text-center">
              <p className="text-sm font-bold" style={{ color: 'var(--error)' }}>
                {t('loadFailed')}
              </p>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                {t('checkNetwork')}
              </p>
            </div>

            <button onClick={onRetry} className="btn-action px-8 py-3 text-sm">
              {t('retryLoad')}
            </button>
          </div>
        ) : (
          /* Normal state: loading or ready */
          <>
            {/* LINE in-app browser warning */}
            {lineEnv !== null && (
              <div
                className="flex flex-col items-center gap-2 rounded-2xl px-4 py-3 text-center"
                style={{
                  background: 'rgba(255,201,31,0.18)',
                  border: '2px solid rgba(240,140,0,0.4)',
                }}
              >
                <p className="text-sm" style={{ color: 'var(--espresso)' }}>
                  {lineEnv === 'ios' ? t('lineInAppWarningIos') : t('lineInAppWarning')}
                </p>
                <button onClick={handleOpenExternal} className="btn-action px-4 py-2 text-sm">
                  {t('lineInAppOpenExternal')}
                </button>
              </div>
            )}

            {/* Camera shutter button */}
            <button
              onClick={handleCameraClick}
              disabled={!cvLoaded}
              className="btn-shutter animate-bounce-soft flex w-full flex-col items-center gap-3 px-10 py-8"
            >
              {cvLoaded ? (
                <CameraIcon />
              ) : (
                <div
                  className="animate-spin-smooth h-12 w-12 rounded-full"
                  style={{
                    border: '3px solid rgba(51,48,43,0.12)',
                    borderTopColor: 'var(--accent)',
                    borderRightColor: 'var(--golden)',
                  }}
                />
              )}

              <span className="text-2xl font-black" style={{ color: 'var(--foreground)' }}>
                {cvLoaded ? t('takePhoto') : t('preparing')}
              </span>
            </button>

            {/* Gallery + Saves — same chunky-button family as the camera,
                not tiny muted text links a kid would never find */}
            <div className="flex flex-col items-center gap-3">
              <button
                onClick={handleGalleryClick}
                disabled={!cvLoaded}
                className="btn-ghost flex items-center gap-2 px-6 py-3"
              >
                <GalleryIcon />
                <span className="text-base">{t('pickFromAlbum')}</span>
              </button>

              {saveCount != null && saveCount > 0 && onOpenSaves && (
                <button
                  onClick={onOpenSaves}
                  className="btn-ghost flex items-center gap-2 px-6 py-3"
                >
                  <SaveIcon />
                  <span className="text-base">
                    {t('savedList')} ({saveCount})
                  </span>
                </button>
              )}
            </div>

            {/* Instruction — big, on a lemon plate */}
            <div
              className="w-full rounded-3xl px-4 py-3 text-center"
              style={{ background: 'var(--surface-hover)' }}
            >
              <p
                className="whitespace-pre-line text-base font-bold leading-relaxed"
                style={{ color: 'var(--foreground)' }}
              >
                {t('shootStraight')}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Pick second image prompt */}
      {firstImageData && (
        <div
          className="fixed inset-0 z-50 flex justify-center overflow-y-auto p-4"
          style={{ background: 'rgba(51,48,43,0.45)' }}
          onClick={() => setFirstImageData(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="my-auto w-full max-w-xs overflow-hidden rounded-[28px]"
            style={{
              background: 'var(--surface)',
              border: '3px solid var(--border)',
              boxShadow: '0 6px 0 rgba(240,140,0,0.2)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-4 py-3 text-center"
              style={{ borderBottom: '1px solid var(--border-light)' }}
            >
              <span className="text-base font-black" style={{ color: 'var(--espresso)' }}>
                {t('pickSecondImage')}
              </span>
            </div>
            <div className="flex flex-col gap-2 p-4">
              <button
                onClick={() => secondImageInputRef.current?.click()}
                className="btn-action flex w-full items-center justify-center gap-2 py-3 text-sm"
              >
                <TwoImageIcon />
                {t('pickSecondImageBtn')}
              </button>
              <button
                onClick={() => setFirstImageData(null)}
                className="btn-ghost flex w-full items-center justify-center py-3 text-sm"
              >
                {t('cancelTwoImage')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* iOS LINE help modal */}
      {iosHelpOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-center overflow-y-auto p-4"
          style={{ background: 'rgba(51,48,43,0.45)' }}
          onClick={() => setIosHelpOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="my-auto w-full max-w-xs overflow-hidden rounded-[28px]"
            style={{
              background: 'var(--surface)',
              border: '3px solid var(--border)',
              boxShadow: '0 6px 0 rgba(240,140,0,0.2)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-4 py-3 text-center"
              style={{ borderBottom: '1px solid var(--border-light)' }}
            >
              <span className="text-base font-black" style={{ color: 'var(--espresso)' }}>
                {t('iosLineModalTitle')}
              </span>
            </div>
            <div className="flex flex-col gap-3 p-4">
              <p
                className="whitespace-pre-line text-xs leading-relaxed"
                style={{ color: 'var(--muted)' }}
              >
                {t('iosLineModalDesc')}
              </p>
              <ol
                className="flex list-decimal flex-col gap-2 pl-5 text-sm"
                style={{ color: 'var(--espresso)' }}
              >
                <li>{t('iosLineModalStep1')}</li>
                <li>{t('iosLineModalStep2')}</li>
              </ol>
              <button
                onClick={handleCopyUrl}
                className="btn-ghost flex w-full items-center justify-center py-2.5 text-sm"
              >
                {urlJustCopied ? t('urlCopied') : t('copyUrl')}
              </button>
              <button
                ref={iosCloseBtnRef}
                onClick={() => setIosHelpOpen(false)}
                className="btn-action flex w-full items-center justify-center py-2.5 text-sm"
              >
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Album mode popup */}
      {albumPopupOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-center overflow-y-auto p-4"
          style={{ background: 'rgba(51,48,43,0.45)' }}
          onClick={() => setAlbumPopupOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="my-auto w-full max-w-xs overflow-hidden rounded-[28px]"
            style={{
              background: 'var(--surface)',
              border: '3px solid var(--border)',
              boxShadow: '0 6px 0 rgba(240,140,0,0.2)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-4 py-3 text-center"
              style={{ borderBottom: '1px solid var(--border-light)' }}
            >
              <span className="text-base font-black" style={{ color: 'var(--espresso)' }}>
                {t('albumModeTitle')}
              </span>
            </div>
            <div className="flex flex-col gap-2 p-4">
              <button
                onClick={handleOneImageMode}
                className="btn-action flex w-full items-center justify-center gap-2 py-3 text-sm"
              >
                <OneImageIcon />
                {t('albumModeOne')}
              </button>
              <button
                onClick={handleTwoImageMode}
                className="btn-ghost flex w-full items-center justify-center gap-2 py-3 text-sm"
              >
                <TwoImageIcon />
                {t('albumModeTwo')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function GalleryIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  )
}

function OneImageIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  )
}

function TwoImageIcon() {
  return (
    <svg
      width="28"
      height="20"
      viewBox="0 0 36 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="1" y="3" width="16" height="18" rx="2" ry="2" />
      <circle cx="6.5" cy="8.5" r="1.5" />
      <polyline points="17 15 13 11 4 21" />
      <rect x="19" y="3" width="16" height="18" rx="2" ry="2" />
      <circle cx="24.5" cy="8.5" r="1.5" />
      <polyline points="35 15 31 11 22 21" />
    </svg>
  )
}

function CameraIcon() {
  return (
    <div
      className="flex items-center justify-center rounded-full bg-white"
      style={{ width: 76, height: 76 }}
    >
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: 0.85 }}
        aria-hidden="true"
      >
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
        <circle cx="12" cy="13" r="4" />
      </svg>
    </div>
  )
}
