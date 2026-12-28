import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react'

interface LazyBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  errorFallback?: ReactNode
}

interface LazyBoundaryState {
  hasError: boolean
}

/**
 * Combines React Suspense with an ErrorBoundary for lazy-loaded modules and 3D scenes.
 */
export class LazyBoundary extends Component<LazyBoundaryProps, LazyBoundaryState> {
  state: LazyBoundaryState = { hasError: false }

  static getDerivedStateFromError(): LazyBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('[LazyBoundary]', error, info)
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.errorFallback ?? null
    }

    return <Suspense fallback={this.props.fallback ?? null}>{this.props.children}</Suspense>
  }
}
