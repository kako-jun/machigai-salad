'use client'

import { useI18n } from '@/lib/i18n'
import ImageProcessor from '@/components/ImageProcessor'
import LangToggle from '@/components/LangToggle'
import PwaInstallPrompt from '@/components/PwaInstallPrompt'
import VisitorCounter from '@/components/VisitorCounter'
import ShareButtons from '@/components/ShareButtons'
import AffiliateGrid from '@/components/AffiliateGrid'

// Shared app body, rendered by both root routes: `/` (ja) and `/en` (en).
export default function HomePage() {
  const { t, lang } = useI18n()

  return (
    <main className="relative z-10 flex min-h-screen flex-col">
      {/* Header — grounded to the top and both edges (not a floating island).
          A wide picture-book salad illustration spans the full width; its
          pale empty centre is where the title lives (the content block is
          pulled up over it). The title is real text, not a generated image:
          generated lettering deforms kanji and reads as AI-made. No bowl
          mascot — the header art already carries the salad world. */}
      <header
        className="relative w-full"
        style={{ background: '#fdf7e7', borderBottom: '3px solid var(--border)' }}
      >
        {/* Art + title share one box: the title is centred on the art
            itself, so it always sits in the illustration's empty middle
            at any screen width (a negative-margin pull-up drifted). */}
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/static/header-art.webp"
            alt=""
            aria-hidden="true"
            className="block h-auto max-h-[430px] w-full object-cover"
          />
          <div
            className="absolute right-3 top-3 rounded-full px-2 py-1"
            style={{ background: 'rgba(255, 255, 255, 0.88)' }}
          >
            <LangToggle />
          </div>
          <h1
            className="absolute left-1/2 top-1/2 w-full -translate-x-1/2 -translate-y-1/2 px-6 text-center text-[30px] font-black leading-[1.15] sm:text-4xl lg:text-5xl"
            style={{ textShadow: '0 2px 0 #ffffff, 0 0 14px rgba(255,255,255,0.9)' }}
          >
            <span style={{ color: '#237a35' }}>{t('appTitleA')}</span>
            {lang === 'ja' ? <br /> : ' '}
            <span style={{ color: '#c92a1e' }}>{t('appTitleB')}</span>
          </h1>
        </div>
        <div className="mx-auto flex max-w-lg flex-col items-center gap-2 px-4 pb-6 pt-3 text-center">
          <p className="text-base font-bold" style={{ color: 'var(--muted)' }}>
            {t('appSubtitle')}
          </p>

          {/* 3 steps, readable at a glance: とる → あわせる → くらべる */}
          <div className="mt-2 flex items-center gap-2" aria-hidden="true">
            {[
              { label: t('step1'), bg: '#d93a2b', fg: '#ffffff' },
              { label: t('step2'), bg: 'var(--golden)', fg: 'var(--foreground)' },
              { label: t('step3'), bg: 'var(--olive)', fg: '#ffffff' },
            ].map((chip, i) => (
              <span key={chip.label} className="flex items-center gap-2">
                <span
                  className="whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-black max-[360px]:px-2 max-[360px]:text-xs"
                  style={{ background: chip.bg, color: chip.fg }}
                >
                  {i + 1}. {chip.label}
                </span>
                {i < 2 && (
                  <span className="text-lg font-black" style={{ color: 'var(--muted)' }}>
                    ›
                  </span>
                )}
              </span>
            ))}
          </div>

          <a
            href={t('howToUseUrl')}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost mt-3 inline-flex items-center justify-center px-5 py-2 text-sm"
          >
            {t('howToUse')} →
          </a>
        </div>
      </header>

      {/* overflow-x-clip: warp handles in the comparison view sit just outside the
          image (HANDLE_HIT_RADIUS) and can be dragged out by MAX_CORNER_OFFSET, which
          on full-width images pushes them past the viewport edge. Clip the column so
          that overhang never widens the layout viewport (which right-shifts popups —
          same symptom class as the #39 modal fix). clip (not hidden) keeps overflow-y
          visible so the upward-rendered handles aren't cut off. */}
      <div className="mx-auto w-full max-w-lg flex-1 overflow-x-clip px-4 py-6">
        <ImageProcessor />
      </div>

      {/* Footer — grounded to the bottom and both edges (not a floating island) */}
      <footer
        className="w-full px-5 py-5"
        style={{ background: 'var(--surface)', borderTop: '3px solid var(--border)' }}
      >
        <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-4">
          {/* Amazon affiliate × 3 商品グリッド */}
          <AffiliateGrid />

          {/* その他の Amazon リンク（上記以外の商品でも応援になる） */}
          <a
            href="https://amzn.to/4vcZqRx"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost flex w-full flex-col items-center gap-1 px-5 py-3 text-center"
          >
            <span
              className="flex items-center gap-1.5 text-sm font-medium"
              style={{ color: 'var(--espresso-light)' }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--error)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {/* Cracker cone */}
                <path d="M2 22 8.5 11.5 12.5 15.5Z" />
                {/* Burst lines */}
                <line x1="12" y1="10" x2="15" y2="4" />
                <line x1="14" y1="13" x2="20" y2="10" />
                <line x1="10" y1="8" x2="8" y2="3" />
                {/* Confetti dots */}
                <circle cx="18" cy="5" r="1" fill="var(--error)" stroke="none" />
                <circle cx="21" cy="12" r="1" fill="var(--error)" stroke="none" />
                <circle cx="16" cy="16" r="1" fill="var(--error)" stroke="none" />
                <circle cx="6" cy="5" r="0.8" fill="var(--error)" stroke="none" />
                <circle cx="20" cy="18" r="0.8" fill="var(--error)" stroke="none" />
              </svg>
              {t('amazonSupport')}
            </span>
          </a>

          {/* QR Code + Share buttons */}
          <div className="flex flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/static/qr.webp"
              alt={t('qrAlt')}
              width={120}
              height={120}
              className="rounded-2xl"
              style={{ border: '3px solid var(--border-light)' }}
            />
            <ShareButtons />
          </div>

          <div
            className="flex flex-wrap items-center justify-center gap-3 text-xs"
            style={{ color: 'var(--muted)' }}
          >
            <a
              href="https://llll-ll.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              {t('authorSite')}
            </a>
            <span>·</span>
            <a
              href="https://github.com/sponsors/kako-jun"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              GitHub Sponsors
            </a>
            <span>·</span>
            <span>© kako-jun</span>
          </div>
        </div>
        <VisitorCounter />
      </footer>
      <PwaInstallPrompt />
    </main>
  )
}
