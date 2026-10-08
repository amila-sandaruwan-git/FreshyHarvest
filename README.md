# 🥬 FreshyHarvest

**A Farm-to-Consumer Online Vegetable Marketplace**

FreshyHarvest is a web-based platform that connects small-scale farmers directly with consumers, eliminating middlemen and ensuring fresh produce at fair prices. Built as part of the **EEY4189 Software Design in Group** course at **The Open University of Sri Lanka**.

---

## 📖 Table of Contents

- [About the Project](#-about-the-project)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Team](#-team)
- [License](#-license)

---

## 🌱 About the Project

In Sri Lanka's traditional agricultural supply chain, farmers depend heavily on middlemen, which reduces their profits and increases consumer prices. FreshyHarvest solves this by providing a **direct digital marketplace** where:

- **Farmers** can list their produce, manage inventory, and track orders.
- **Consumers** can browse, order, and pay for fresh vegetables online.
- **Admins** can verify users, moderate listings, and view analytics.

This project is developed in collaboration with a real small-scale farmer, **Mr. P. V. Pasindu Hansana**, from Yahalamulla, Galle.

---

## ✨ Features

### 👨‍🌾 Farmer
- Register and manage profile
- Add, edit, and delete produce listings (with photos, price, quantity)
- View and update order status (Confirmed → Packed → Out for Delivery → Delivered)

### 🛒 Consumer
- Browse and search produce
- Add to cart and checkout
- Pay via card or cash-on-delivery
- Track orders and rate/review farmers

### 🛡️ Admin
- Verify farmers and moderate listings
- Manage user accounts
- View sales and activity reports

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | Next.js 15 (React 19) with Tailwind CSS v4, responsive mobile-first UI; hosted on Vercel |
| Language | JavaScript |
| Backend | Next.js Server Actions + API Routes |
| Database | Supabase (PostgreSQL) |
| Storage | Supabase Storage (for produce images) |
| Auth | Supabase Auth — email/password + Google OAuth |
| Payments | PayHere (Sandbox) |
| Deployment | Vercel |
| UI/UX Design | Figma |
| Project Management | JIRA (Scrum) |
| Generative AI | Claude, Claude Code, GitHub Copilot |

---

## 🚀 Getting Started

Follow these steps to run FreshyHarvest on your local machine.

### 1. Prerequisites

Install the following on your PC:

- [Node.js (LTS)](https://nodejs.org/)
- [Git](https://git-scm.com/)
- [VS Code](https://code.visualstudio.com/)
- [GitHub Desktop (optional)](https://desktop.github.com/)

### 2. Clone the Repository

```bash
git clone https://github.com/amila-sandaruwan-git/FreshyHarvest.git
cd FreshyHarvest
npm install
Create a .env.local file

