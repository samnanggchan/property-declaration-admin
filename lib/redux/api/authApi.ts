import { apiSlice } from './apiSlice';
import type { AuthenticatedUser } from '../slices/authSlice';
import { setCredentials, logoutUser } from '../slices/authSlice';
import {
  clearStorageUserId,
  setStorageUserId,
} from '../../user-scoped-storage';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: AuthenticatedUser;
}

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<AuthResponse, void>({
      query: () => '/auth/me',
      providesTags: ['User'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          setStorageUserId(data.user.id);
          dispatch(setCredentials({ user: data.user }));
        } catch {
          clearStorageUserId();
          dispatch(logoutUser());
        }
      },
    }),
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['User'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          setStorageUserId(data.user.id);
          dispatch(setCredentials({ user: data.user }));
        } catch {
          // handled in component
        }
      },
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['User'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          clearStorageUserId();
          dispatch(logoutUser());
          dispatch(apiSlice.util.resetApiState());
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
      },
    }),
  }),
});

export const {
  useGetMeQuery,
  useLoginMutation,
  useLogoutMutation,
} = authApi;
