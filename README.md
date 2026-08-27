# ASHEN — ready-to-wear store

Elevated basics: shirts and trousers, browse-and-buy (no customization step).
Customers pick a color/size and pay in full via Lonestar MoMo at checkout;
you manage products, photos, stock, and order status from the admin hub.

## 1. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com) — use a **separate project** from your other store, since this is a separate business.
2. **SQL Editor → New query** → paste all of `supabase/schema.sql` → **Run**.
3. **Project Settings → API** → copy the Project URL, anon public key, and service_role key.

### Make yourself an admin

Sign up in the running app, then in Supabase **Table Editor → profiles**, find your row, set `is_admin` to `true`.

## 2. Lonestar MoMo

Same as before — subscription key, API user, API key from the MTN MoMo developer portal. This store does a **single full payment** per order (no deposit split), so the flow is a bit simpler under the hood, but the credentials work the same way.

## 3. Run locally

```bash
npm install
cp .env.example .env   # fill in real values
npm run dev
```

## 4. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

## 5. Deploy on Vercel

Import the repo at [vercel.com/new](https://vercel.com/new), add all the env vars from `.env.example` with real values, deploy.

## Structure

```
src/pages/            storefront (home, shop, product detail, cart, checkout, orders)
src/pages/admin/       admin hub (products/photos/stock, orders)
api/momo/              Lonestar MoMo payment functions
supabase/schema.sql    database schema + row-level security
```

## Notes

- Products can have **multiple photos** (uploaded in the admin hub) — the product page shows a gallery, and the homepage's "Featured" grid uses the first photo.
- Mark a product **Featured** in the admin hub to have it appear on the homepage.
- Payment is the **full order total**, charged once at checkout — no deposit/balance split like the custom-order store.
