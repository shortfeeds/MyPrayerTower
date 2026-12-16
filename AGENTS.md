# Agent Instructions — MyPrayerTower

## Production Deployment Target: Oracle Cloud (NOT Vercel)

- **Always deploy production updates to Oracle Cloud** (`132.145.60.139`), **never** Vercel (`npx vercel --prod`), unless the user explicitly asks otherwise.
- `myprayertower.com` and `www.myprayertower.com` are routed via GoDaddy DNS to the Oracle Cloud VM (`132.145.60.139`), where Caddy reverse-proxies to the Next.js app on `127.0.0.1:3005`.
- **SSH access**:
  - Host: `ubuntu@132.145.60.139`
  - Key: `C:\Downloads\Oracle Hosting\ssh-key-2026-10-30.key`
  - App directory: `/var/www/myprayertower`
  - PM2 processes: `myprayertower` (cluster) and `mpt-cron`
- **Standard deploy flow on Oracle Cloud**:
  1. Push changes to `origin main`.
  2. SSH into `ubuntu@132.145.60.139` and run `/var/www/myprayertower/deploy.sh` (which pulls `origin main`, installs deps, runs `db:generate`, builds `@mpt/web`, copies `public` and `.next/static` into `.next/standalone/apps/web/`, and runs `pm2 reload myprayertower`).
