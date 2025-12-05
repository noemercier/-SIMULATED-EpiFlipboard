import CredentialsProvider from "next-auth/providers/credentials"
import type { NextAuthOptions } from "next-auth"
import { prisma } from "./prisma"

const secret = process.env.NEXTAUTH_SECRET || "dev-secret-key-min-32-characters-long-flipboard-2025"

export const authOptions: NextAuthOptions = {
  secret,
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        name: { label: "Name", type: "text" },
      },
      async authorize(credentials) {
        // Development-only: accept any credentials and return a user object.
        // Replace with real verification (password hash, oauth, etc.) in production.
        if (!credentials?.email) return null
        
        const email = credentials.email as string
        const name = (credentials.name as string) || email.split('@')[0]

        // Find or create user in database
        let user = await prisma.user.findUnique({ where: { email } })
        if (!user) {
          user = await prisma.user.create({ data: { email, name } })
        }

        return { id: user.id, email: user.email, name: user.name }
      },
    }),
  ],
  session: { strategy: "jwt" },
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.email = user.email
        token.name = user.name
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.email = token.email as string
        session.user.name = token.name as string
        // @ts-ignore
        session.user.id = token.id as string
      }
      return session
    },
  },
  pages: {
    signIn: "/signin",
  },
}

export default authOptions
