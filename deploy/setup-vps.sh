#!/bin/bash
set -e

echo "=== Madar24 VPS Setup ==="
sudo apt update && sudo apt install -y nginx certbot python3-certbot-nginx

# Install Node.js 22 if missing
if ! command -v node &> /dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt install -y nodejs
fi

# Install PM2 globally
sudo npm install -g pm2

cd /var/www/madar24
npm ci
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run build

# Start app with PM2
pm2 start deploy/ecosystem.config.cjs
pm2 save

# Configure Nginx for madar24.com
sudo cp deploy/nginx-madar24.conf /etc/nginx/sites-available/madar24
sudo ln -sf /etc/nginx/sites-available/madar24 /etc/nginx/sites-enabled/madar24
sudo nginx -t && sudo systemctl reload nginx

echo "=== Now run SSL setup after DNS A-record points to this server ==="
echo "sudo certbot --nginx -d madar24.com -d www.madar24.com"
