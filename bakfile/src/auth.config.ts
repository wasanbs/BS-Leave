import type { NextAuthConfig } from "next-auth";
import { getEmployeesRaw } from "@/lib/data-access";

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnLoginPage = nextUrl.pathname.startsWith("/login");

      if (isOnLoginPage) {
        if (isLoggedIn) {
          return Response.redirect(new URL("/", nextUrl));
        }
        return true; // Allow access to the login page for non-logged-in users
      }

      // For all other pages, you must be logged in
      return isLoggedIn;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const employees = await getEmployeesRaw();
        const email = user.email?.toLowerCase();
        
        if (!email) return false;

        // Allow specific test users or admins
        const allowedUsers = ["wasan@busisoft.co.th", "ppaisan@busisoft.co.th", "tumtazmanian@gmail.com"];
        if (allowedUsers.includes(email)) return true;

        const employeeExists = employees.some(e => e.email.toLowerCase() === email && !e.isResigned);
        
        // Deny sign-in if the user is not an active employee (and not in the allow list)
        return employeeExists;
      }
      // For credentials provider, authorization is handled in the `authorize` callback.
      return true; 
    },
  },
  providers: [
    // Providers are defined in the main auth.ts file
    // to avoid trying to import Node.js modules in the middleware.
  ],
} satisfies NextAuthConfig;
