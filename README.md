# VFAR + Stephanie workflow demos

One Next.js scaffold, configured as two fictional, browser-only demos:

- `/vfar` — candidate questionnaire → assignment → recommendation → admin decision → voter guide
- `/stephanie` — inquiry → slot selected → confirmation → upcoming booking

No Supabase client, live database, email sender, calendar integration, or real person data is included. Changes persist in `localStorage`; use **Reset** to restore the seed data.

```bash
npm install
npm run dev
```

Then open `http://localhost:3000/vfar` or `http://localhost:3000/stephanie`.
