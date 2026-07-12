import type { NextAuthConfig } from 'next-auth';
import { type DefaultSession } from 'next-auth';

// Extend NextAuth types
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: string;
      avatar?: string | null;
    } & DefaultSession['user'];
  }
  interface User {
    role?: string;
    avatar?: string | null;
  }
}

export const authConfig = {
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = nextUrl;
      
      const isAuthPage = pathname.startsWith('/login') || 
                         pathname.startsWith('/signup') || 
                         pathname.startsWith('/forgot-password') || 
                         pathname.startsWith('/reset-password');

      if (isAuthPage) {
        if (isLoggedIn) {
          return Response.redirect(new URL('/dashboard', nextUrl));
        }
        return true;
      }

      if (!isLoggedIn) {
        return false;
      }

      // Admin protection
      if (pathname.startsWith('/admin')) {
        const role = auth?.user?.role;
        if (role !== 'admin') {
          return Response.redirect(new URL('/dashboard', nextUrl));
        }
      }

      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || 'user';
        token.avatar = user.avatar || null;
      }
      if (trigger === 'update' && session) {
        token.name = session.name || token.name;
        token.avatar = session.avatar !== undefined ? session.avatar : token.avatar;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.avatar = token.avatar as string | null;
      }
      return session;
    },
  },
  providers: [], // Configured in auth.ts
  secret: process.env.NEXTAUTH_SECRET,
} satisfies NextAuthConfig;
export default authConfig;
