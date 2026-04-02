export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface UIState {
  loading: LoadingState;
  error: string | null;
}

export type BreakPoint = 'mobile' | 'tablet' | 'desktop';
