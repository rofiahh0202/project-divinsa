# Supabase setup

The app uses Supabase Auth for sign-in and reads/writes requests, inventory, and
login activity through the Supabase JavaScript client. Browser code uses only
the public publishable key (or legacy anon key); never put a service-role,
secret, or database password in a `NEXT_PUBLIC_` variable.

1. Set these values in `.env.local`:

   ```dotenv
   NEXT_PUBLIC_DIVINSASUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_DIVINSASUPABASE_PUBLISHABLE_KEY=<publishable-key>
   ```

   `NEXT_PUBLIC_DIVINSASUPABASE_ANON_KEY` is accepted as a legacy alternative.
   Restart the Vite dev server after changing environment variables.

2. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
   It creates the tables, profile trigger, and role-based Row Level Security
   policies. Existing Auth users receive a default `pengurus` profile if they
   do not already have one.

3. Create users in Supabase Authentication. Update each user's profile role
   from the SQL Editor; for example:

   ```sql
   update public.profiles
   set role = 'admin', full_name = 'Administrator'
   where id = (
     select id from auth.users where email = 'admin@example.com'
   );
   ```

   Valid roles are `admin`, `pengurus`, `osis`, and `asatidzah`. Disable public
   sign-ups in Supabase Auth so only provisioned users can access the app.

4. Start the app with `npm run dev`.
