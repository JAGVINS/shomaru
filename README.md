# SHOMARU storefront

Vue 3 + Vite storefront backed by Supabase. Phases 1–5 of `WEBSITE_REQUIREMENTS.txt`
are in place: UI, database schema with RLS, live products, cart, and Cash on Delivery checkout.
Online payments and admin are later phases.

## Run locally

```sh
npm install
npm run dev
```

Without a `.env` file the dev server shows a small demo catalogue under a "Demo catalogue"
banner. Production builds never use demo data; without credentials they show an error.

## Connect Supabase

1. Create a Supabase project, then apply the migrations:
   ```sh
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push
   npx supabase functions deploy create-cod-order --use-api
   ```
2. For a development project only, load the sample products by running `supabase/seed.sql`
   in the SQL Editor. Never seed production.
3. Copy `.env.example` to `.env` and fill in the project URL and the anon (publishable) key.
   Never put the service-role/secret key here: every `VITE_` value ships to the browser.
4. Restart `npm run dev`. The demo banner disappears once both values are set.

## Deploy to Netlify

1. Push to GitHub and import the repository in Netlify. `netlify.toml` sets the build
   command, publish folder and page-refresh rule.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables, then deploy.
3. Before launch: add contact details in `src/data/store.js`, replace the sample products,
   review `/shipping-returns` and `/privacy`, and place one test order.

## Product data

- `price` and `compare_at_price` are whole rupees.
- `images` is a JSON array of strings: absolute URLs, or object paths inside the public
  `product-images` bucket (for example `"classic-oxford/front.webp"`). The first is the main photo.
- `is_active` must be true for a product to appear. `is_featured` puts it in Best Sellers.
- `category` must match one of the names in `src/data/catalog.js`.
- `stock_quantity` is per product, not per size.
