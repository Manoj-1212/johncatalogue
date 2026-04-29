import { create } from 'zustand';

interface AdminState {
  token: string | null;
  setToken: (token: string | null) => void;
  isAuthenticated: () => boolean;
  logout: () => void;
}

const TOKEN_KEY = 'jt_admin_token';

export const useAdminStore = create<AdminState>((set, get) => ({
  token: localStorage.getItem(TOKEN_KEY),

  setToken: (token) => {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    set({ token });
  },

  isAuthenticated: () => {
    return !!get().token;
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    set({ token: null });
  },
}));
