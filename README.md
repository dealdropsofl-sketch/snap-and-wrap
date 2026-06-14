# 🖼️ Snap & Wrap — Video Photo Frames Website

A clean, production-ready website for **Snap & Wrap**, a physical photo frame business where each frame includes a QR code that plays a personal video when scanned.

## 📁 Project Structure

```
snap-and-wrap/
├── index.html          ← Customer landing page + order form
├── css/
│   └── style.css       ← All landing page styles
├── js/
│   ├── config.js       ← API keys & configuration (edit this first!)
│   └── main.js         ← Form handling, uploads, order logic
└── admin/
    ├── index.html      ← Admin dashboard (password protected)
    ├── admin.css       ← Admin styles
    └── admin.js        ← Admin logic (orders, stats, export)
```

---

## ⚙️ Setup Guide

### Step 1 — Fill in your API keys

Open `js/config.js` and replace the placeholders:

| Field | Where to get it |
|-------|----------------|
| `CLOUDINARY.CLOUD_NAME` | [cloudinary.com/console](https://cloudinary.com/console) |
| `CLOUDINARY.UPLOAD_PRESET` | Cloudinary → Settings → Upload → Add unsigned preset |
| `IMGBB.API_KEY` | [api.imgbb.com](https://api.imgbb.com/) |
| `CASHFREE.APP_ID` | [merchant.cashfree.com](https://merchant.cashfree.com/) |
| `ADMIN_PASSWORD` | Choose a strong password |
| `BUSINESS.WHATSAPP` | Your number with country code, no `+` (e.g. `919876543210`) |

### Step 2 — Deploy to GitHub Pages

1. Push this folder to a GitHub repo
2. Go to **Settings → Pages → Source → Deploy from branch → main**
3. Your site will be live at `https://yourusername.github.io/snap-and-wrap/`

### Step 3 — Connect Cashfree (later)

When ready, replace the payment notice section in `index.html` with the Cashfree JS SDK and update `config.js` with your credentials. Use a serverless function (Vercel / Netlify Function) for the secret key — never expose it in frontend code.

---

## 🔐 Admin Panel

Visit `/admin/` on your deployed site. Default password is set in `config.js` → `ADMIN_PASSWORD`.

**Features:**
- View all customer orders with their details
- See uploaded photo & video links
- Update order status (New → In Progress → Dispatched → Delivered)
- WhatsApp customers directly from order view
- Export all orders as CSV
- Overview stats with occasion breakdown

---

## 📦 Features

**Landing Page**
- Responsive hero with animated frame mockup
- How It Works section
- Frame occasions gallery (Wedding, Birthday, Baby, Custom)
- Full order form with photo + video upload
- Drag & drop file upload with preview
- WhatsApp notification on order submission
- Orders saved to browser localStorage

**Admin**
- Password protected
- Search & filter orders
- Status management
- Direct WhatsApp to customer
- CSV export

---

## 🔧 Tech Stack

- Plain HTML + CSS + Vanilla JS (no frameworks, no build step)
- Google Fonts (Cormorant Garamond + DM Sans)
- Cloudinary for video hosting
- ImgBB for photo hosting
- Cashfree for payments (placeholder)
- localStorage for order storage

---

## 📞 Contact

**Snap & Wrap** — Kanchipuram, Tamil Nadu  
WhatsApp: +91 98765 43210  
Email: hello@snapandwrap.in

---

> Built for GitHub Pages deployment. No backend required — just fill your API keys and go live!
