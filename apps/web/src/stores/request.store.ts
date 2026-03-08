import { create } from 'zustand';
import type { RequestConfig, KeyValuePair, AuthConfig, RequestBody } from '@apiviz/shared';
import type { HttpMethod } from '@apiviz/shared';

interface RequestState {
  method: HttpMethod;
  url: string;
  headers: KeyValuePair[];
  queryParams: KeyValuePair[];
  body: RequestBody;
  auth: AuthConfig;
  activeTab: 'params' | 'headers' | 'body' | 'auth';
  isLoading: boolean;

  setMethod: (method: HttpMethod) => void;
  setUrl: (url: string) => void;
  setHeaders: (headers: KeyValuePair[]) => void;
  setQueryParams: (params: KeyValuePair[]) => void;
  setBody: (body: RequestBody) => void;
  setAuth: (auth: AuthConfig) => void;
  setActiveTab: (tab: RequestState['activeTab']) => void;
  setLoading: (loading: boolean) => void;
  getConfig: () => RequestConfig;
  reset: () => void;
}

const initialState = {
  method: 'GET' as HttpMethod,
  url: '',
  headers: [{ key: '', value: '', enabled: true }],
  queryParams: [{ key: '', value: '', enabled: true }],
  body: { type: 'none' as const },
  auth: { type: 'none' as const },
  activeTab: 'params' as const,
  isLoading: false,
};

export const useRequestStore = create<RequestState>((set, get) => ({
  ...initialState,

  setMethod: (method) => set({ method }),
  setUrl: (url) => set({ url }),
  setHeaders: (headers) => set({ headers }),
  setQueryParams: (queryParams) => set({ queryParams }),
  setBody: (body) => set({ body }),
  setAuth: (auth) => set({ auth }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setLoading: (isLoading) => set({ isLoading }),

  getConfig: () => {
    const state = get();
    return {
      method: state.method,
      url: state.url,
      headers: state.headers.filter((h) => h.key),
      queryParams: state.queryParams.filter((p) => p.key),
      body: state.body,
      auth: state.auth,
      timeout: 30000,
    };
  },

  reset: () => set(initialState),
}));
