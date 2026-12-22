import 'react'

declare global {
  interface Window {
    mockup?: {
      isDesktop: true
      emulate(opts: { id: number; width: number; height: number; mobile: boolean }): Promise<boolean>
      capture(opts: { id: number; full: boolean }): Promise<string>
      clearSession(): Promise<boolean>
    }
  }
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      webview: DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string
        partition?: string
        useragent?: string
        allowpopups?: string
      }
    }
  }
}
