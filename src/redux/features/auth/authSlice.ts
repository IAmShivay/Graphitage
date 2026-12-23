import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  role: string;
  roleName?: string;
  permissions?: string[];
  isActive: boolean;
  mustChangePassword?: boolean;
  createdAt?: string;
}

export type AuthStatus = 'checking' | 'authenticated' | 'anonymous';

interface AuthState {
  user: User | null;
  token: string | null;
  status: AuthStatus;
}

const initialState: AuthState = {
  user: null,
  token: null,
  status: 'checking',
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ user: User; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.status = 'authenticated';
    },
    setToken: (state, action: PayloadAction<string>) => {
      state.token = action.payload;
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.status = 'authenticated';
    },
    passwordChanged: (state) => {
      if (state.user) state.user.mustChangePassword = false;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.status = 'anonymous';
    },
  },
});

export const { setCredentials, setToken, setUser, passwordChanged, logout } = authSlice.actions;
export default authSlice.reducer;
