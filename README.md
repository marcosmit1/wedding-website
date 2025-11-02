# Wedding Website - Next.js + Supabase

An elegant, minimalistic wedding website built with Next.js, Supabase, and Tailwind CSS. Features RSVP functionality, invite management, and an admin dashboard.

## Features

- ✨ **Elegant Landing Page** - Beautiful "Save the Date" page with smooth animations
- 📝 **RSVP Form** - Guest RSVP with attendance, dietary requirements, and messages
- 🎫 **Invite Management** - Unique tokenized invite links that auto-fill guest information
- 👥 **Admin Dashboard** - Secure dashboard to manage guests, filter responses, and export data
- 🎨 **Minimalistic Design** - Clean, white, elegant aesthetic with responsive mobile-first design
- 🔒 **Authentication** - Secure admin login using Supabase Auth

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS
- **Database & Auth**: Supabase
- **Animations**: Framer Motion
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project

### Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd wedding-website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to SQL Editor and run the following schema:

   ```sql
   -- Create guests table
   CREATE TABLE guests (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     full_name TEXT NOT NULL,
     email TEXT NOT NULL UNIQUE,
     attending BOOLEAN,
     dietary_requirements TEXT,
     message TEXT,
     invite_token TEXT UNIQUE,
     opened_at TIMESTAMPTZ,
     responded_at TIMESTAMPTZ,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );

   -- Create index for faster lookups
   CREATE INDEX idx_guests_invite_token ON guests(invite_token);
   CREATE INDEX idx_guests_email ON guests(email);

   -- Enable Row Level Security (optional, for additional security)
   ALTER TABLE guests ENABLE ROW LEVEL SECURITY;

   -- Create policy to allow public inserts (for RSVP form)
   CREATE POLICY "Allow public inserts" ON guests
     FOR INSERT
     WITH CHECK (true);

   -- Create policy to allow authenticated reads (for admin)
   CREATE POLICY "Allow authenticated reads" ON guests
     FOR SELECT
     USING (auth.role() = 'authenticated');
   ```

4. **Configure environment variables**
   - Copy `env.example` to `.env.local`:
     ```bash
     cp env.example .env.local
     ```
   - Add your Supabase credentials:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to see the website.

### Creating an Admin User

1. Go to your Supabase dashboard
2. Navigate to Authentication > Users
3. Create a new user or use email/password authentication
4. Use these credentials to log in at `/admin/login`

## Project Structure

```
wedding-website/
├── src/
│   ├── app/
│   │   ├── admin/          # Admin dashboard and login
│   │   ├── invite/[token]/ # Tokenized invite pages
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Landing page
│   ├── components/
│   │   ├── ui/             # Reusable UI components
│   │   └── rsvp-form.tsx   # RSVP form component
│   ├── lib/
│   │   ├── supabase/       # Supabase client utilities
│   │   └── utils.ts        # Utility functions
│   └── middleware.ts       # Auth middleware
├── public/                 # Static assets
└── env.example            # Environment variables template
```

## Customization

### Wedding Details

Edit `src/app/page.tsx` to customize:
- Couple names
- Wedding date
- Venue name and address
- Couple introduction text

### Styling

The design uses a minimalistic white theme. Customize colors in:
- `tailwind.config.js` - Theme colors and variables
- `src/app/globals.css` - Global styles

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project on [Vercel](https://vercel.com)
3. Add your environment variables in Vercel settings
4. Deploy!

Make sure to add these environment variables in Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Future Enhancements (Phase 2)

- WhatsApp bot integration
- Event timeline & itinerary page
- AI photo tagging
- Guest seating planner

## License

MIT

---

Built with ❤️ for special celebrations
