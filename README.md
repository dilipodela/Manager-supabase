# Role-Based ToDo App

## Setup Instructions

1.  **Supabase Setup**
    - Create a project on [Supabase](https://supabase.com/).
    - Go to the **SQL Editor** in Supabase.
    - Copy the contents of `src/lib/schema.sql` and run it. This creates the tables and security policies.

2.  **Environment Variables**
    - Rename `.env.example` to `.env.local` (or create it).
    - Add your Supabase URL and Anon Key:
      ```
      NEXT_PUBLIC_SUPABASE_URL=your_url_here
      NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key_here
      ```

3.  **Run the App**
    ```bash
    npm run dev
    ```

## Features
- **Manager (`/manager`)**: Create, Delete, and Assign tasks to employees.
- **Employee (`/employee`)**: View assigned tasks and update status.
- **Auth**: Sign up and Login. (First user is Employee by default. Manually change `role` to `manager` in Supabase `profiles` table to test Manager view).
