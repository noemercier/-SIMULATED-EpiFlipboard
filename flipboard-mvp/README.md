# Flipboard MVP - Magazine & Post Sharing Platform

A Next.js full-stack application that allows users to create magazines, publish posts with rich media (links, images, videos), and interact through likes, saves, and comments.

## Features

✅ **User Authentication** - NextAuth with Credentials provider  
✅ **Magazine Management** - Create and manage magazines  
✅ **Post Creation** - Publish posts with title, description, and multiple media types  
✅ **Rich Media Support** - Links, Images, Videos with metadata  
✅ **Interactions** - Like, Save, and Comment on posts  
✅ **Public Sharing** - Posts visible to all authenticated users  
✅ **Pagination** - Posts list with configurable page sizes  
✅ **User Session** - Track user-specific likes and saves  

## Tech Stack

- Next.js 16 (App Router)
- PostgreSQL (Neon)
- Prisma 5 ORM
- NextAuth.js 4
- Tailwind CSS
- TypeScript

## Quick Start

### 1. Install & Setup
```bash
npm install
```

### 2. Configure Environment
Create `.env`:
```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="min-32-chars-secret"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Database Setup
```bash
npx prisma generate
npx prisma db push
node prisma/seed.js
```

### 4. Run
```bash
npm run dev
```

Visit http://localhost:3000

## Sample Credentials
- Email: `alice@example.com`
- Password: any (dev mode)

## API Endpoints

**Posts**
- `GET /api/posts?page=1&limit=10&magazineId=xxx` - List posts
- `POST /api/posts` - Create post (auth required)

**Comments**
- `GET /api/posts/[id]/comments` - List comments
- `POST /api/posts/[id]/comments` - Add comment (auth required)

**Likes**
- `POST /api/posts/[id]/likes` - Toggle like (auth required)

**Saves**
- `POST /api/posts/[id]/saves` - Toggle save (auth required)

## Project Structure

```
app/
  api/posts/              # API endpoints
  layout.tsx              # Root layout
  page.tsx                # Homepage
  magazines/[id]/         # Magazine detail
components/
  Navbar.tsx
  PostCard.tsx
lib/
  auth.ts
  prisma.ts
prisma/
  schema.prisma
  seed.js
```

## Database Schema

- **User** - Users
- **Magazine** - Collections of posts
- **Post** - Posts with media
- **Media** - Links, images, videos
- **Comment** - Comments on posts
- **Like** - Post likes
- **Save** - Saved posts

## Production Notes

- Switch to OAuth providers (GitHub, Google)
- Add NextAuth database adapter
- Implement input sanitization
- Add rate limiting
- Use S3/CDN for media uploads
- Add error logging and monitoring

## License

MIT
