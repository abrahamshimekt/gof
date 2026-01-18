# gof IT Solutions

A modern, professional website for gof IT Solutions - an IT services company based in Addis Ababa, Ethiopia.

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Animations**: Framer Motion & GSAP
- **Form Handling**: React Hook Form + Zod
- **Authentication**: Supabase Auth (Email & Google OAuth)
- **Database**: Supabase (PostgreSQL)
- **Icons**: Lucide React

## Features

### Core Features
- ✅ Modern, responsive design
- ✅ Dark/Light mode toggle
- ✅ Smooth page animations with Framer Motion
- ✅ GSAP-powered hero section animations
- ✅ SEO optimized
- ✅ Mobile-first approach
- ✅ WhatsApp/Telegram floating chat button
- ✅ Google Maps integration

### Authentication
- ✅ Email/Password signup & login
- ✅ Google OAuth integration
- ✅ Protected routes (Order page requires auth)
- ✅ Role-based access (admin/client)
- ✅ Session management with middleware

### User Dashboard
- ✅ View all orders with status tracking
- ✅ Submit project requests
- ✅ Leave reviews for completed orders
- ✅ Profile settings management

### Admin Dashboard
- ✅ Manage all project orders
- ✅ Update order statuses
- ✅ Create and publish blog posts
- ✅ Moderate customer reviews

## Pages

- **Home** (`/`) - Hero, Services, About, Why Choose Us, Testimonials, CTA
- **Services** (`/services`) - Detailed service offerings
- **Order Project** (`/order`) - Project request form (requires auth)
- **Blog** (`/blog`) - Articles and insights
- **Blog Post** (`/blog/[slug]`) - Individual blog articles
- **About** (`/about`) - Company story and team
- **Contact** (`/contact`) - Contact form and map
- **Login** (`/login`) - Sign in page
- **Signup** (`/signup`) - Create account page
- **Dashboard** (`/dashboard`) - User dashboard
- **Settings** (`/dashboard/settings`) - User profile settings
- **Admin** (`/admin`) - Admin dashboard (admin role only)
- **New Post** (`/admin/blog/new`) - Create blog posts (admin only)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Database Setup

1. Create a new Supabase project
2. Run the SQL schema in `supabase-schema.sql` in the SQL Editor
3. Enable Google OAuth in Authentication > Providers
4. Add your site URL to the redirect URLs

### Creating an Admin User

1. Sign up through the website
2. Run this SQL in Supabase:
```sql
UPDATE profiles SET role = 'admin' WHERE email = 'your-admin-email@example.com';
```

## Project Structure

```
src/
├── app/
│   ├── about/
│   ├── admin/
│   │   └── blog/
│   │       └── new/
│   ├── auth/
│   │   └── callback/
│   ├── blog/
│   │   └── [slug]/
│   ├── contact/
│   ├── dashboard/
│   │   └── settings/
│   ├── login/
│   ├── order/
│   ├── services/
│   ├── signup/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   └── FloatingChat.tsx
│   ├── sections/
│   │   ├── Hero.tsx
│   │   ├── Services.tsx
│   │   ├── About.tsx
│   │   ├── WhyChooseUs.tsx
│   │   ├── Testimonials.tsx
│   │   └── CTA.tsx
│   └── ui/
│       └── (shadcn components)
├── context/
│   └── AuthContext.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   └── utils.ts
├── types/
│   └── database.ts
└── middleware.ts
```

## Database Schema

### Tables

- **profiles** - User profiles (extends auth.users)
- **orders** - Project order requests
- **reviews** - Customer reviews (linked to completed orders)
- **blog_posts** - Blog articles

### Roles

- **client** - Default role, can order projects and leave reviews
- **admin** - Can manage orders, blog posts, and reviews

## Color Scheme

The website uses a professional tech-focused color palette:

- **Primary**: Deep Tech Blue
- **Accent**: Electric Cyan
- **Background**: Clean whites/dark slate
- **Text**: Dark gray tones

Both light and dark themes are supported.

## Security

- Row Level Security (RLS) enabled on all tables
- Protected routes via middleware
- Admin-only routes with role verification
- Secure session handling

## License

© 2024 gof IT Solutions. All rights reserved.
