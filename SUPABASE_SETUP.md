# Supabase Setup Instructions

1.  Go to [Supabase Dashboard](https://supabase.com/dashboard).
2.  Create a new project.
3.  Go to **Project Settings** -> **API**.
4.  Copy the `URL` and `anon` public key.
5.  Create a file named `.env.local` in this directory:
    ```
    NEXT_PUBLIC_SUPABASE_URL=your-project-url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
    ```
