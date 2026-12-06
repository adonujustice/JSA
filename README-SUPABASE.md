# JSA Supabase backend setup

This change connects the existing static HTML/CSS/JavaScript frontend to Supabase.

## 1. Create a Supabase project
Create a project at https://supabase.com/dashboard.

## 2. Run the SQL migration
Open Supabase **SQL Editor**, paste all of `supabase/schema.sql`, and run it.
It creates:
- `campus_news` and `student_businesses` public listing tables.
- `student_aid_requests` with private student/guarantor details and a database-generated installment total (textbook price + ₦1,000).
- `jsa_admins` and the `is_jsa_admin()` authorization function.
- RLS policies and two Storage buckets.

The migration seeds the existing two news entries and two businesses using their existing repository asset paths.

## 3. Configure browser credentials
In Supabase **Project Settings → API**, copy the Project URL and anon/publishable key. Edit `supabase-config.js`:

```js
window.JSA_SUPABASE_CONFIG = {
  url: "https://YOUR_PROJECT_REF.supabase.co",
  anonKey: "YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY",
};
```

Only the anon/publishable key belongs in frontend code. Never expose the `service_role` key.

## 4. Create an administrator
1. Create/invite the admin in **Authentication → Users**.
2. Copy the user's UUID.
3. Run this SQL with the actual UUID:

```sql
insert into public.jsa_admins(user_id)
values ('PASTE_AUTH_USER_UUID_HERE')
on conflict(user_id) do nothing;
```

Only users listed in `jsa_admins` can use admin operations. Sign in via the existing Admin Portal with the Supabase Auth email/password.

## 5. Deploy
Deploy as the same static site (Vercel, Netlify, etc.). Ensure `supabase-config.js` is deployed at the root.

## Security notes
- Public users can read active news and business listings.
- Public users can only submit pending aid requests; they cannot read them.
- Student identity documents are in the private `jsa-aid-documents` bucket. Only admins can read them via short-lived signed URLs.
- Public media is stored in `jsa-public-media`.
- Legacy browser localStorage records cannot be migrated automatically because they were isolated to individual visitors' browsers.
- Serve the site over HTTPS in production.

## Manual smoke test
After configuration, check public listings, submit a test aid request with both files, sign in as admin, open private attachments, publish media, change expiry timers, pin news, approve/reject/delete a test request, and sign out.
