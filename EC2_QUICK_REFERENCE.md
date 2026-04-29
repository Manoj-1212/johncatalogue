# EC2 Deployment Quick Reference

## One-Line Automated Deployment

```bash
# SSH into EC2 instance
ssh -i your-key.pem ubuntu@your-instance-ip

# Clone repo and run deployment script
git clone https://github.com/YOUR_USERNAME/johncatalogue.git /tmp/johntailor
cd /tmp/johntailor

# Edit deploy.sh with your domain and repo URL
nano deploy.sh

# Run deployment (requires sudo)
sudo bash deploy.sh
```

---

## Manual Step-by-Step (for more control)

### 1. System Setup (5 minutes)
```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs postgresql postgresql-contrib nginx git
sudo npm install -g pm2
```

### 2. Database Setup (2 minutes)
```bash
sudo -u postgres psql
CREATE DATABASE johntailor;
CREATE USER johntailor_user WITH PASSWORD 'your_strong_password';
GRANT ALL PRIVILEGES ON DATABASE johntailor TO johntailor_user;
\q
```

### 3. Clone & Build (10 minutes)
```bash
cd /var/www
sudo mkdir -p johntailor
sudo chown -R ubuntu:ubuntu johntailor
cd johntailor

git clone https://github.com/YOUR_USERNAME/johncatalogue.git .

# Backend
cd server
npm install
# Create .env with DATABASE_URL, JWT_SECRET, etc.
npm run prisma:migrate
npm run prisma:seed
npm run build

# Frontend
cd ../client
npm install
npm run build
```

### 4. Start Services (2 minutes)
```bash
# Backend
cd /var/www/johntailor/server
pm2 start dist/index.js --name "johntailor-api"
pm2 startup
pm2 save

# Nginx config + restart
sudo cp /var/www/johntailor/nginx.conf /etc/nginx/sites-available/johntailor
sudo ln -sf /etc/nginx/sites-available/johntailor /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# SSL
sudo certbot certonly --nginx -d your-domain.com
```

---

## Common Commands

### Monitor Application
```bash
# View real-time logs
pm2 logs johntailor-api

# Monitor resources
pm2 monit

# List processes
pm2 status
```

### Restart After Code Changes
```bash
cd /var/www/johntailor
git pull
cd server && npm run build && pm2 restart johntailor-api
cd ../client && npm run build
sudo systemctl reload nginx
```

### Database Operations
```bash
# Backup
pg_dump -U johntailor_user johntailor > backup.sql

# Restore
psql -U johntailor_user johntailor < backup.sql

# Connect to database
psql -h localhost -U johntailor_user -d johntailor
```

### View Logs
```bash
# Backend logs
pm2 logs johntailor-api

# Nginx access logs
sudo tail -f /var/log/nginx/access.log

# Nginx errors
sudo tail -f /var/log/nginx/error.log

# System journal
sudo journalctl -u nginx -f
```

### File Management
```bash
# Backup uploads
tar -czf uploads_backup.tar.gz /var/www/johntailor/server/uploads/

# Fix permissions
sudo chown -R nobody:nogroup /var/www/johntailor/server/uploads/
sudo chmod -R 755 /var/www/johntailor/server/uploads/
```

---

## Troubleshooting Quick Fixes

### Backend won't start
```bash
pm2 logs johntailor-api        # Check logs
echo $DATABASE_URL             # Verify .env
pm2 restart johntailor-api     # Try restart
```

### Database connection error
```bash
psql -U johntailor_user -d johntailor -c "SELECT NOW();"
# Check DB credentials in .env
```

### Frontend not loading
```bash
sudo nginx -t                           # Test config
ls /var/www/johntailor/client/dist/    # Check build exists
sudo systemctl reload nginx             # Reload
```

### Port 4000 in use
```bash
sudo lsof -i :4000         # Find process
pm2 kill && pm2 start ...  # Restart PM2
```

### SSL certificate issues
```bash
sudo certbot certificates              # Check status
sudo certbot renew --dry-run           # Test renewal
sudo systemctl restart nginx           # Reload after renewal
```

---

## Important Notes

⚠️ **Security**:
- Change default admin credentials immediately
- Keep JWT_SECRET secure and unique
- Use strong database password
- Enable firewall: `sudo ufw enable`

⚠️ **Backups**:
- Regularly backup database and uploads
- Keep `.env` file backed up securely
- Document custom Nginx configurations

⚠️ **Updates**:
- Keep Node.js, PostgreSQL, and system packages updated
- Test updates in development first
- Keep SSL certificates auto-renewed (certbot handles this)

---

## Scaling Checklist

For production environments with high traffic:

- [ ] Use AWS RDS for managed PostgreSQL
- [ ] Use S3 for image storage instead of local filesystem
- [ ] Set up CloudFront CDN for static files
- [ ] Install monitoring (DataDog, New Relic, CloudWatch)
- [ ] Set up automated backups
- [ ] Configure load balancers for multiple instances
- [ ] Use environment-specific configurations
- [ ] Set up CI/CD pipeline (GitHub Actions, GitLab CI)
- [ ] Regular security audits

---

## Support

For detailed deployment guide, see `EC2_DEPLOYMENT.md`
For application context, see `JohnTailor_Copilot_Context.md`
