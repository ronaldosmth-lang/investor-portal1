# Investor Portal Starter (Old Banking Style)

A tiny Express + EJS + SQLite app that lets investors enter a personal access code (e.g., `346791ace`) to view a private dashboard with deposits, current balance, and % gain — styled like an old banking site.

## Features
- Landing page + “Investor Private Area”
- Access-code form (no email/password)
- Codes stored as salted hashes in SQLite
- Signed cookie session
- Dashboard shows deposits, withdrawals, current balance, net % gain
- Simple admin CLI to add investors and accounts
- Old-school, sturdy table UI

## Quick Start
1. Ensure you have Node.js 18+ installed.
2. In a terminal:
   ```bash
   cd investor-portal-starter
   npm install
   npm run seed
   npm run dev
   ```
3. Visit http://localhost:3000
4. Click “Investor Private Area” and enter access code: `346791ace` (seeded).

### Admin
Create a new investor + account and get a fresh access code:
```bash
npm run create:investor
```
Follow the prompts, then share the code with the investor.

### Security Notes
- Access codes are hashed with bcrypt; only salted hashes are stored.
- Sessions use `cookie-session` (httpOnly). Set `SESSION_SECRET` in production.
- Basic rate limiting and Helmet enabled.
- Add HTTPS (reverse proxy) and CSRF protection in production.
- Legal: show your own disclaimers and meet any licensing/KYC/AML obligations for your jurisdiction.

## Project Structure
```
server.js             # Express app
db.js                 # SQLite schema + helpers
views/                # EJS templates
public/style.css      # Old banking vibe styling
admin/seed.js         # Seed DB with sample data (code 346791ace)
admin/create_investor.js # CLI to add investors/accounts
```
