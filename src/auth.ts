import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import type { User } from "next-auth";
import { authConfig } from "./auth.config";
import { getUsersRaw, getEmployeesRaw } from "@/lib/data-access";
import type { SystemUser } from "@/lib/types";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: process.env.AUTH_SECRET,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email or Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials): Promise<User | null> {
        if (!credentials?.email || !credentials.password) {
          return null;
        }

        const users = await getUsersRaw();
        const credentialIdentifier = (credentials.email as string).toLowerCase();
        
        const user = users.find(
          (u: SystemUser) =>
            u.email.toLowerCase() === credentialIdentifier ||
            (u.email.split("@")[0].toLowerCase() === credentialIdentifier &&
              u.email === "admin")
        );

        if (!user || user.password !== credentials.password) {
          return null;
        }

        const employees = await getEmployeesRaw();
        const employeeProfile = employees.find(
          (e) => e.email.toLowerCase() === user.email.toLowerCase() && !e.isResigned
        );

        // Allow admin to log in regardless of being in employees list
        if (user.email.toLowerCase() === "admin") {
          return { id: user.email, name: "Admin", email: user.email };
        }

        // Allow other specific users if needed (e.g., for testing)
        if (user.email.toLowerCase() === 'tumtazmanian@gmail.com') {
             return { id: 'test-user', name: 'Test User', email: user.email };
        }

        // For regular users, they must be an active employee
        if (employeeProfile) {
          return {
            id: employeeProfile.id.toString(),
            name: employeeProfile.name,
            email: employeeProfile.email,
          };
        }

        return null; // Deny login if not an active employee or special user
      },
    }),
  ],
});
