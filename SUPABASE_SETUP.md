# Supabase Setup Guide

## Environment Variables

Create a `.env.local` file in your project root with the following variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## Getting Your Supabase Credentials

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In your project dashboard, go to **Settings** → **API**
3. Copy the **Project URL** and **anon public** key
4. Replace the placeholder values in your `.env.local` file

## Example .env.local

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Usage

The Supabase client is now available in your project:

```typescript
import { supabase } from '../lib/supabase'

// Example: Get all users
const { data, error } = await supabase
  .from('users')
  .select('*')
```

## Security Note

- Never commit your `.env.local` file to version control
- The `NEXT_PUBLIC_` prefix makes these variables available in the browser
- Use Row Level Security (RLS) in Supabase for data protection
