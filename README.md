# 🏥 MedSky Store

**A production-ready e-commerce platform for Medical Equipment & Medical Devices**

Built with React + Vite + Supabase + Stripe, designed for GitHub Pages deployment.

---

## ✨ Features

- 🛍️ Full e-commerce store with cart, wishlist, checkout
- 🔐 Supabase Auth (email/password, password reset)
- 💳 Stripe payments via Supabase Edge Functions (keys never exposed)
- 🌙 Dark mode support
- 📱 Mobile-first responsive design
- 🔍 Product search, filtering, sorting
- ⚙️ Full admin dashboard (products, categories, orders, inventory, reviews)
- 🚀 GitHub Actions CI/CD → GitHub Pages

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/medsky-store.git
cd medsky-store
npm install
```

### 2. Configure Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Open the **SQL Editor** and run the contents of `supabase/schema.sql`
   - This creates all tables, RLS policies, and seed data
3. In **Project Settings → API**, copy your:
   - Project URL
   - `anon` public key

### 3. Configure Stripe (optional)

1. Create a [Stripe](https://stripe.com) account
2. Get your Publishable Key and Secret Key
3. Deploy the Edge Function:

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref YOUR_PROJECT_REF

# Set Stripe secret (never goes to frontend)
supabase secrets set STRIPE_SECRET_KEY=sk_live_...

# Deploy function
supabase functions deploy create-payment-intent
```

### 4. Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your-publishable-key
```

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:5173/medsky-store/](http://localhost:5173/medsky-store/)

---

## 🚢 Deploy to GitHub Pages

### Automatic (recommended)

1. Push your code to GitHub
2. Go to **Settings → Pages** → Source: **GitHub Actions**
3. Add repository secrets (**Settings → Secrets → Actions**):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_STRIPE_PUBLISHABLE_KEY`
4. Push to `main` — GitHub Actions builds and deploys automatically

### Manual

```bash
npm run build
# Upload the /dist folder to GitHub Pages manually
```

---

## 🔑 Admin Access

To grant admin access to a user:

1. Sign up with the desired admin email via the store
2. In **Supabase → Table Editor → admin_users**, insert the user's UUID:
```sql
INSERT INTO public.admin_users (id) VALUES ('paste-user-uuid-here');
```
3. Sign in again — the Admin Panel link will appear in the user menu

---

## 📁 Project Structure

```
medsky-store/
├── src/
│   ├── components/
│   │   ├── layout/        # Navbar, Footer, AdminLayout
│   │   ├── shop/          # ProductCard
│   │   └── ui/            # Modal, Skeleton, LoadingSpinner
│   ├── lib/
│   │   ├── supabase.js    # Supabase client + auth helpers
│   │   └── api.js         # All data-fetching functions
│   ├── pages/
│   │   ├── admin/         # Dashboard, Products, Orders...
│   │   ├── Home.jsx
│   │   ├── Shop.jsx
│   │   ├── ProductDetail.jsx
│   │   └── ...
│   ├── store/
│   │   └── index.js       # Zustand stores (cart, auth, wishlist, theme)
│   └── styles/
│       └── globals.css
├── supabase/
│   ├── schema.sql         # Full DB schema + seed data
│   └── functions/
│       └── create-payment-intent/
│           └── index.ts   # Stripe Edge Function
├── .github/
│   └── workflows/
│       └── deploy.yml     # GitHub Actions CI/CD
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── vite.config.js
├── tailwind.config.js
└── .env.example
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router v6 |
| Styling | Tailwind CSS v3, Dark mode |
| State | Zustand (cart, auth, wishlist, theme) |
| Data Fetching | TanStack React Query v5 |
| Icons | Lucide React |
| Backend | Supabase (PostgreSQL + Auth + Storage) |
| Payments | Stripe via Supabase Edge Functions |
| Notifications | react-hot-toast |
| Deployment | GitHub Pages + GitHub Actions |

---

## 🔒 Security

- **Stripe secret keys** are only in Supabase Edge Functions — never in the frontend
- **Row Level Security** on all database tables
- **Protected routes** for checkout, profile, admin
- **Admin routes** require `admin_users` table entry
- Input validation throughout

---

## 📝 Supabase Storage (optional)

To enable image uploads, create storage buckets in Supabase:

```sql
-- In Supabase Storage → New Bucket
-- Name: product-images, Public: true
-- Name: category-images, Public: true
```

---

## 🐛 Troubleshooting

**Blank page on GitHub Pages?**
- Ensure `base` in `vite.config.js` matches your repo name: `/medsky-store/`
- Check that `404.html` was created in the build (the workflow does this automatically)

**Supabase connection errors?**
- Verify `.env.local` has the correct URL and anon key
- Ensure RLS policies are enabled and the schema was applied

**Admin panel not showing?**
- Insert your user UUID into `admin_users` table in Supabase
- Sign out and sign back in

---

## 📄 License

MIT — free to use and modify for personal and commercial projects.
