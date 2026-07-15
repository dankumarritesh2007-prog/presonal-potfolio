# Nexus — Portfolio · Productivity · Shop

A single-page, premium dark-themed web application combining a personal
developer portfolio, a fully functional to-do/notes app with local storage
persistence, and a filterable/sortable product listing page — built with
pure HTML5, CSS3, and vanilla JavaScript.

Built for **ApexPlanet Software Pvt. Ltd. — Web Development Internship, Task 4**.

---

## 🌐 Live Preview

Open `index.html` directly in any modern browser, or serve it with a local
static server (see [How to Run](#how-to-run)).

---

## ✨ Overview

Rather than three disconnected demos, Nexus is designed as **one cohesive
personal site**: a portfolio that happens to house two working tools —
a productivity app and a shopping catalog — reachable from the same
navigation bar, styled with a single consistent design system.

**Design language:** dark background, glassmorphism cards, violet-to-cyan
gradients, Space Grotesk display type paired with Inter body type, and
motion used deliberately (typing effect, scroll reveals, hover lifts).

---

## 🚀 Features

### Portfolio
- Responsive navigation with mobile hamburger menu and scroll-spy active states
- Hero section with animated typing effect and ambient gradient glows
- About, Skills, Projects, Services, Education (timeline), and Contact sections
- Scroll-reveal animations via `IntersectionObserver`
- Client-side validated contact form with per-field error messaging
- Social links and footer with auto-updating copyright year
- Back-to-top button

### To-Do / Notes App
- Add, edit, delete, and mark tasks complete
- Live search across task text
- Filter by All / Active / Completed
- Task counter (active vs. total)
- Automatic persistence to `localStorage` — tasks survive page reloads
- Empty-state messaging
- Card-based layout with smooth insert/hover animations

### Product Listing Page
- 14 products across 6 categories (Audio, Accessories, Wearables, Storage,
  Home Office, Video)
- Each product displays image, name, price, star rating, category, and description
- Filter by category (dynamically populated from product data)
- Sort by Price (Low→High), Price (High→Low), or Rating
- Live text search across product name and description
- Responsive grid (4 → 3 → 2 → 1 columns depending on viewport)
- Empty-state messaging when no products match filters

### Cross-Cutting
- Fully responsive: desktop, laptop, tablet, and mobile breakpoints
- Accessible: semantic HTML5 landmarks, ARIA labels/roles, visible focus
  states, skip-to-content link, proper heading hierarchy
- Respects `prefers-reduced-motion`
- No external JS/CSS frameworks — 100% hand-written vanilla code

---

## 📁 Folder Structure

```
Task-4/
├── index.html      # All markup: portfolio, to-do app, shop, contact form
├── style.css       # CSS variables, layout, components, responsive rules
├── script.js       # Modular vanilla JS (Nav, Typing, Reveal, Todo, Shop, Contact)
├── images/         # Reserved for real product/project photography
└── README.md       # This file
```

---

## 🛠️ Technologies Used

| Layer      | Technology                          |
|------------|--------------------------------------|
| Structure  | HTML5 (semantic elements, ARIA)      |
| Styling    | CSS3 (custom properties, Grid, Flexbox, media queries) |
| Behavior   | Vanilla JavaScript (ES6+, modular IIFE pattern) |
| Storage    | Browser `localStorage` API           |
| Fonts      | Google Fonts — Space Grotesk & Inter |

No React, no Bootstrap, no Tailwind, no build tooling required.

---

## 📦 Installation

1. Download or clone this folder.
2. No dependencies to install — there is no package manager or build step.

```bash
git clone <your-repo-url>
cd Task-4
```

---

## ▶️ How to Run

**Option A — Open directly:**
Double-click `index.html`, or right-click → Open With → your browser.

**Option B — Local server (recommended for consistent module/CORS behavior):**

```bash
# Using Python 3
python -m http.server 5500

# Using Node (http-server package)
npx http-server -p 5500
```

Then visit `http://localhost:5500` in your browser.

---

## 🖼️ Screenshots

> Add screenshots of the Hero section, To-Do app, and Product grid here
> once captured, e.g.:
>
> `![Hero Section](images/screenshot-hero.png)`
> `![To-Do App](images/screenshot-todo.png)`
> `![Product Grid](images/screenshot-shop.png)`

---

## 🔮 Future Improvements

- Replace emoji product thumbnails with real photography once assets are available
- Wire the contact form to a real backend/email service (e.g., Formspree, EmailJS, or a custom API)
- Add drag-and-drop reordering to the to-do list
- Add task due-dates and priority levels
- Add pagination or infinite scroll for larger product catalogs
- Add a light/dark theme toggle
- Persist shop filter/sort preferences to `localStorage`

---

## 📄 License

This project is released under the MIT License. You are free to use,
modify, and distribute it for personal or educational purposes.

---

**Author:** Ritesh Kumar Dan — B.Tech CSE, Ramgarh Engineering College, JUT Ranchi
