# JohnTailor EC2 Deployment Guide

## Overview

This guide covers deploying the JohnTailor application to AWS EC2 with:
- **Backend**: Node.js/Express running on port 4000
- **Frontend**: React (built static files) served via Nginx
- **Database**: PostgreSQL on EC2 or RDS
- **Process Management**: PM2 for Node.js process management
- **Reverse Proxy**: Nginx for frontend and API routing

---

## Prerequisites

- AWS account with EC2 access
- SSH key pair (.pem file) created and downloaded
- Domain name (optional, for custom domain)
- Basic familiarity with Linux/Ubuntu

---

## Step 1: Launch EC2 Instance

### Instance Configuration
1. **AMI**: Ubuntu 22.04 LTS (ami-0c55b159cbfafe1f0 or latest)
2. **Instance Type**: t3.small or t3.medium (minimum for this app)
3. **Storage**: 30GB SSD
4. **Security Group** (inbound rules):
   - Port 22 (SSH) — from your IP
   - Port 80 (HTTP) — from 0.0.0.0/0
   - Port 443 (HTTPS) — from 0.0.0.0/0
   - Port 5432 (PostgreSQL) — optional, if running DB on EC2

### Elastic IP
Assign an Elastic IP for static access.

---

## Step 2: Connect to EC2 Instance

```bash
# Replace your-instance-ip and your-key.pem
ssh -i /path/to/your-key.pem ubuntu@your-instance-ip

# Example:
# ssh -i ~/.ssh/johntailor-key.pem ubuntu@54.123.45.67
```

---

## Step 3: Update System & Install Dependencies

```bash
# Update package manager
sudo apt update
sudo apt upgrade -y

# Install Node.js 18 LTS
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install npm dependencies globally
sudo npm install -g pm2

# Verify installations
node --version   # v18.x.x
npm --version    # 9.x.x
pm2 --version
```

---

## Step 4: Install & Configure PostgreSQL

### Option A: PostgreSQL on EC2

```bash
# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Start and enable PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql <<EOF
CREATE DATABASE johntailor;
CREATE USER johntailor_user WITH PASSWORD 'strong_password_here';
ALTER ROLE johntailor_user SET client_encoding TO 'utf8';
ALTER ROLE johntailor_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE johntailor_user SET default_transaction_deferrable TO on;
ALTER ROLE johntailor_user SET default_transaction_readonly TO off;
ALTER ROLE johntailor_user SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE johntailor TO johntailor_user;
\q
EOF

# Verify
sudo -u postgres psql -l
```

### Option B: AWS RDS PostgreSQL

If using RDS, create an instance and note the endpoint. Update your DATABASE_URL accordingly.

---

## Step 5: Install Nginx

```bash
# Install Nginx
sudo apt install -y nginx

# Start and enable Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Verify
sudo systemctl status nginx
```

---

## Step 6: Clone Repository

```bash
# Install Git (if not already installed)
sudo apt install -y git

# Create app directory
sudo mkdir -p /var/www/johntailor
sudo chown -R ubuntu:ubuntu /var/www/johntailor
cd /var/www/johntailor

# Clone repository
git clone https://github.com/YOUR_USERNAME/johncatalogue.git .

# Verify structure
ls -la  # Should show client, server, README.md, etc.
```

---

## Step 7: Build Backend

```bash
cd /var/www/johntailor/server

# Install dependencies
npm install

# Create .env file with production settings
cat > .env << 'EOF'
DATABASE_URL=postgresql://johntailor_user:strong_password_here@localhost:5432/johntailor
JWT_SECRET=$(openssl rand -base64 32)
CLIENT_URL=https://your-domain.com
PORT=4000
NODE_ENV=production
EOF

# Generate a secure JWT secret
# Example: generate with: openssl rand -base64 32

# Run database migrations
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed

# Build
npm run build

# Verify build
ls -la dist/
```

---

## Step 8: Build Frontend

```bash
cd /var/www/johntailor/client

# Install dependencies
npm install

# Create .env file
cat > .env << 'EOF'
VITE_API_URL=https://your-domain.com/api
EOF

# Build for production
npm run build

# Verify build
ls -la dist/
```

---

## Step 9: Configure Nginx

```bash
# Create Nginx config
sudo tee /etc/nginx/sites-available/johntailor > /dev/null << 'EOF'
upstream backend {
    server 127.0.0.1:4000;
}

server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    client_max_body_size 20M;

    # Frontend static files
    location / {
        root /var/www/johntailor/client/dist;
        try_files $uri $uri/ /index.html;
        expires 1d;
        add_header Cache-Control "public, immutable";
    }

    # API proxy
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Uploads directory
    location /uploads/ {
        alias /var/www/johntailor/server/uploads/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
EOF

# Enable the site
sudo ln -sf /etc/nginx/sites-available/johntailor /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Test Nginx config
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

---

## Step 10: Start Backend with PM2

```bash
cd /var/www/johntailor/server

# Start the backend process
pm2 start dist/index.js --name "johntailor-api"

# Save PM2 state so it auto-restarts on reboot
pm2 startup systemd -u ubuntu --hp /home/ubuntu
pm2 save

# Verify
pm2 status
pm2 logs johntailor-api
```

---

## Step 11: Set Up SSL/TLS (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --nginx -d your-domain.com -d www.your-domain.com

# Certbot will auto-configure Nginx if using --nginx method
# Or manually update Nginx config with certificate paths

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

---

## Step 12: Verify Deployment

```bash
# Check backend is running
pm2 status

# Check Nginx
sudo systemctl status nginx

# Check database connection
cd /var/www/johntailor/server
npx prisma db execute --file - <<< "SELECT NOW();"

# Test API endpoint
curl https://your-domain.com/api/health

# Test frontend
curl -I https://your-domain.com/
```

---

## Monitoring & Maintenance

### PM2 Monitoring

```bash
# Real-time monitoring
pm2 monit

# View logs
pm2 logs johntailor-api

# Restart backend
pm2 restart johntailor-api

# Stop backend
pm2 stop johntailor-api

# List all processes
pm2 list
```

### View Application Logs

```bash
# PM2 logs (last 100 lines)
pm2 logs johntailor-api --lines 100

# Nginx access logs
sudo tail -f /var/log/nginx/access.log

# Nginx error logs
sudo tail -f /var/log/nginx/error.log

# System journal
sudo journalctl -u nginx -f
```

### Database Backup

```bash
# Backup PostgreSQL
pg_dump -U johntailor_user johntailor > /home/ubuntu/johntailor_backup.sql

# Backup uploads directory
tar -czf /home/ubuntu/johntailor_uploads_backup.tar.gz /var/www/johntailor/server/uploads/
```

---

## Updating the Application

```bash
cd /var/www/johntailor

# Pull latest changes
git pull origin main

# Backend update
cd server
npm install
npm run build
pm2 restart johntailor-api

# Frontend update
cd ../client
npm install
npm run build

# Restart Nginx
sudo systemctl restart nginx
```

---

## Troubleshooting

### Backend won't start
```bash
pm2 logs johntailor-api
# Check .env file and database connection
```

### Database connection errors
```bash
# Test PostgreSQL connection
psql -h localhost -U johntailor_user -d johntailor

# Check environment variables
pm2 show johntailor-api
```

### Frontend not loading
```bash
# Check Nginx config
sudo nginx -t

# Verify build output exists
ls -la /var/www/johntailor/client/dist/

# Check Nginx logs
sudo tail -f /var/log/nginx/error.log
```

### SSL certificate issues
```bash
# Check certificate status
sudo certbot certificates

# Renew if needed
sudo certbot renew --dry-run
```

---

## Security Hardening

1. **Firewall**: Only open necessary ports
   ```bash
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```

2. **SSH**: Disable password authentication
   ```bash
   # Edit /etc/ssh/sshd_config
   # Set: PasswordAuthentication no
   sudo systemctl restart sshd
   ```

3. **Environment**: Never commit .env to repo
   ```bash
   # Verify in .gitignore
   cat .gitignore | grep .env
   ```

4. **Permissions**: Lock down uploads directory
   ```bash
   sudo chown -R nobody:nogroup /var/www/johntailor/server/uploads/
   sudo chmod -R 755 /var/www/johntailor/server/uploads/
   ```

---

## Production Environment Variables

Update your `.env` files with production values:

```bash
# Backend (server/.env)
DATABASE_URL=postgresql://johntailor_user:SECURE_PASSWORD@localhost:5432/johntailor
JWT_SECRET=SECURE_32_CHARACTER_RANDOM_STRING
CLIENT_URL=https://your-domain.com
PORT=4000
NODE_ENV=production

# Frontend (client/.env)
VITE_API_URL=https://your-domain.com/api
```

---

## Performance Optimization

### Nginx Caching
The configuration includes:
- Static files cached for 1 day
- Uploads cached for 30 days
- Compression enabled for frontend

### Database Indexing
Ensure indexes exist on frequently queried fields (already in schema).

### CDN (Optional)
For global distribution, consider:
- CloudFront (AWS CDN)
- Cloudflare
- BunnyCDN

---

## Scaling to Production

For high-traffic scenarios:

1. **Load Balancer**: Use AWS Application Load Balancer
2. **Auto Scaling**: Use AWS Auto Scaling Groups
3. **Database**: Migrate to AWS RDS for managed PostgreSQL
4. **Storage**: Use S3 for uploaded images instead of local filesystem
5. **Monitoring**: Install CloudWatch, DataDog, or New Relic

---

## Support & Documentation

- AWS EC2 Documentation: https://docs.aws.amazon.com/ec2/
- PM2 Documentation: https://pm2.keymetrics.io/
- Nginx Documentation: https://nginx.org/en/docs/
- PostgreSQL Documentation: https://www.postgresql.org/docs/

---

**Version**: 1.0  
**Last Updated**: April 2026
