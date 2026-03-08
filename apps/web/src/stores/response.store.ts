import { create } from 'zustand';
import type { ExecutionResponse } from '@apiviz/shared';

interface ResponseState {
  response: ExecutionResponse | null;
  error: string | null;
  activeTab: 'body' | 'headers' | 'timing';

  setResponse: (response: ExecutionResponse) => void;
  setError: (error: string) => void;
  setActiveTab: (tab: ResponseState['activeTab']) => void;
  clear: () => void;
}

export const useResponseStore = create<ResponseState>((set) => ({
  response: null,
  error: null,
  activeTab: 'body',

  setResponse: (response) => set({ response, error: null }),
  setError: (error) => set({ error, response: null }),
  setActiveTab: (activeTab) => set({ activeTab }),
  clear: () => set({ response: null, error: null }),
}));
