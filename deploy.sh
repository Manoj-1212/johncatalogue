#!/bin/bash

#################################################################################
# JohnTailor EC2 Deployment Script
# 
# This script automates the deployment process for the JohnTailor application
# on AWS EC2 with Ubuntu 22.04 LTS.
#
# Usage: chmod +x deploy.sh && ./deploy.sh
#################################################################################

set -e  # Exit on error

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

#################################################################################
# Configuration - Edit these before running
#################################################################################

GITHUB_REPO="https://github.com/Manoj-1212/johncatalogue.git"
APP_DIRECTORY="/var/www/johntailor"
DOMAIN="your-public-ip-or-domain.com"  # Change to your public IP or domain
DB_PASSWORD=$(openssl rand -base64 24)
JWT_SECRET=$(openssl rand -base64 32)
NODE_ENV="production"

# Detect if DOMAIN is an IP address
if [[ $DOMAIN =~ ^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}$ ]]; then
    USE_HTTPS=false
    log_info "IP address detected - SSL will be skipped"
else
    USE_HTTPS=true
    log_info "Domain detected - SSL will be configured"
fi

#################################################################################
# Pre-flight checks
#################################################################################

log_info "Starting JohnTailor EC2 deployment..."
log_info "Domain: $DOMAIN"
log_info "App Directory: $APP_DIRECTORY"

if [ "$EUID" -ne 0 ]; then 
   log_error "This script must be run as root. Use: sudo ./deploy.sh"
fi

#################################################################################
# Step 1: Update System
#################################################################################

log_info "Step 1: Updating system packages..."
apt update
apt upgrade -y

#################################################################################
# Step 2: Install Node.js
#################################################################################

log_info "Step 2: Installing Node.js 18 LTS..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt install -y nodejs
npm install -g pm2

log_info "Node.js version: $(node --version)"
log_info "npm version: $(npm --version)"

#################################################################################
# Step 3: Install PostgreSQL
#################################################################################

log_info "Step 3: Installing PostgreSQL..."
apt install -y postgresql postgresql-contrib

systemctl start postgresql
systemctl enable postgresql

# Create database and user
sudo -u postgres psql <<EOF
CREATE DATABASE johntailor;
CREATE USER johntailor_user WITH PASSWORD '$DB_PASSWORD';
ALTER ROLE johntailor_user SET client_encoding TO 'utf8';
ALTER ROLE johntailor_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE johntailor_user SET default_transaction_deferrable TO on;
ALTER ROLE johntailor_user SET default_transaction_readonly TO off;
ALTER ROLE johntailor_user SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE johntailor TO johntailor_user;
\q
EOF

log_info "PostgreSQL setup complete"
log_warn "Database password: $DB_PASSWORD (save this securely!)"

#################################################################################
# Step 4: Install Nginx
#################################################################################

log_info "Step 4: Installing Nginx..."
apt install -y nginx

systemctl start nginx
systemctl enable nginx

log_info "Nginx installed and started"

#################################################################################
# Step 5: Install Git and Clone Repository
#################################################################################

log_info "Step 5: Cloning repository..."
apt install -y git

mkdir -p $APP_DIRECTORY
chown -R ubuntu:ubuntu $APP_DIRECTORY
cd $APP_DIRECTORY

sudo -u ubuntu git clone $GITHUB_REPO .

log_info "Repository cloned to $APP_DIRECTORY"

#################################################################################
# Step 6: Build Backend
#################################################################################

log_info "Step 6: Building backend..."
cd $APP_DIRECTORY/server

sudo -u ubuntu npm install

# Create .env file
cat > .env << EOF
DATABASE_URL=postgresql://johntailor_user:$DB_PASSWORD@localhost:5432/johntailor
JWT_SECRET=$JWT_SECRET
CLIENT_URL=https://$DOMAIN
PORT=4000
NODE_ENV=$NODE_ENV
EOF

log_info "Backend .env created"

# Run migrations and seed
sudo -u ubuntu npm run prisma:generate
sudo -u ubuntu npm run prisma:migrate
sudo -u ubuntu npm run prisma:seed

# Build backend
sudo -u ubuntu npm run build

log_info "Backend built successfully"

#################################################################################
# Step 7: Build Frontend
#################################################################################

log_info "Step 7: Building frontend..."
cd $APP_DIRECTORY/client

sudo -u ubuntu npm install

# Create .env file
cat > .env << EOF
VITE_API_URL=https://$DOMAIN/api
EOF

log_info "Frontend .env created"

# Build frontend
sudo -u ubuntu npm run build

log_info "Frontend built successfully"

#################################################################################
# Step 8: Configure Nginx
#################################################################################

log_info "Step 8: Configuring Nginx..."

if [ "$USE_HTTPS" = true ]; then
    # HTTPS configuration for domain
    tee /etc/nginx/sites-available/johntailor > /dev/null << EOF
upstream backend {
    server 127.0.0.1:4000;
    keepalive 32;
}

server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN www.$DOMAIN;
    client_max_body_size 20M;

    # Redirect HTTP to HTTPS
    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name $DOMAIN www.$DOMAIN;
    client_max_body_size 20M;

    # SSL certificates (will be generated by certbot)
    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss application/atom+xml image/svg+xml;
    gzip_vary on;
    gzip_disable "msie6";

    # Frontend static files
    location / {
        root $APP_DIRECTORY/client/dist;
        try_files \$uri \$uri/ /index.html;
        expires 1d;
        add_header Cache-Control "public, immutable";
    }

    # API proxy
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_buffering off;
        proxy_request_buffering off;
    }

    # Uploads directory
    location /uploads/ {
        alias $APP_DIRECTORY/server/uploads/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
EOF
else
    # HTTP configuration for IP address (testing only)
    tee /etc/nginx/sites-available/johntailor > /dev/null << EOF
upstream backend {
    server 127.0.0.1:4000;
    keepalive 32;
}

server {
    listen 80;
    listen [::]:80;
    server_name _;
    client_max_body_size 20M;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss application/atom+xml image/svg+xml;
    gzip_vary on;
    gzip_disable "msie6";

    # Frontend static files
    location / {
        root $APP_DIRECTORY/client/dist;
        try_files \$uri \$uri/ /index.html;
        expires 1d;
        add_header Cache-Control "public, immutable";
    }

    # API proxy
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_buffering off;
        proxy_request_buffering off;
    }

    # Uploads directory
    location /uploads/ {
        alias $APP_DIRECTORY/server/uploads/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
EOF
fi

ln -sf /etc/nginx/sites-available/johntailor /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

nginx -t
systemctl restart nginx

log_info "Nginx configured"

#################################################################################
# Step 9: Start Backend with PM2
#################################################################################

log_info "Step 9: Starting backend with PM2..."

cd $APP_DIRECTORY/server

sudo -u ubuntu pm2 start dist/index.js --name "johntailor-api"
sudo -u ubuntu pm2 startup systemd -u ubuntu --hp /home/ubuntu
sudo -u ubuntu pm2 save

log_info "Backend started with PM2"

#################################################################################
# Step 10: Set Up SSL with Let's Encrypt
#################################################################################

log_info "Step 10: Setting up SSL..."

if [ "$USE_HTTPS" = true ]; then
    apt install -y certbot python3-certbot-nginx

    log_warn "Running certbot non-interactively..."
    certbot certonly --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN || log_warn "Certbot setup - you may need to run manually: certbot certonly --nginx -d $DOMAIN"

    systemctl enable certbot.timer
    systemctl start certbot.timer

    log_info "SSL setup initiated"
else
    log_warn "IP address detected - skipping SSL setup (HTTP only)"
    log_warn "To enable HTTPS later, add a domain and run certbot manually"
fi

#################################################################################
# Final Steps
#################################################################################

log_info ""
log_info "================================"
log_info "  Deployment Complete!"
log_info "================================"
log_info ""

if [ "$USE_HTTPS" = true ]; then
    log_info "Application URL: https://$DOMAIN"
    log_info "Admin Login: https://$DOMAIN/admin"
else
    log_info "Application URL: http://$DOMAIN"
    log_info "Admin Login: http://$DOMAIN/admin"
    log_warn "Note: Running on HTTP (no SSL). For production, add a domain and re-run with HTTPS."
fi

log_info ""
log_info "Save these credentials securely:"
log_info "  Database Password: $DB_PASSWORD"
log_info "  JWT Secret: $JWT_SECRET"
log_info ""
log_info "Environment files created at:"
log_info "  Backend: $APP_DIRECTORY/server/.env"
log_info "  Frontend: $APP_DIRECTORY/client/.env"
log_info ""
log_info "Useful commands:"
log_info "  View logs:     pm2 logs johntailor-api"
log_info "  Restart app:   pm2 restart johntailor-api"
log_info "  Monitor:       pm2 monit"
log_info "  Nginx logs:    sudo tail -f /var/log/nginx/error.log"
log_info ""
log_info "Default admin credentials:"
log_info "  Username: admin"
log_info "  Password: johntailor2024"
log_info "  ⚠️  CHANGE THESE IMMEDIATELY!"
log_info ""
