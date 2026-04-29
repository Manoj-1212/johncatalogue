# EC2 Deployment Troubleshooting Guide

## Connectivity Issues

### Can't SSH into Instance
**Problem**: `Permission denied (publickey)` or connection timeout

**Solutions**:
```bash
# Verify key permissions (not too open)
chmod 400 your-key.pem

# Verify security group allows SSH (port 22)
# Check AWS console Security Groups

# Try with verbose output for debugging
ssh -i your-key.pem ubuntu@your-ip -vvv

# If using a bastion host, tunnel through it first
ssh -i bastion-key.pem ubuntu@bastion-ip
# Then from bastion:
ssh -i private-key.pem ubuntu@instance-ip
```

### Connection Timeout
```bash
# Check if instance is running in AWS console
# Verify Elastic IP is correctly associated
# Check security group allows outbound
# Verify instance has public IP
```

---

## Installation Issues

### Node.js Installation Failed
```bash
# Try manual installation
curl -sL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node --version
npm --version

# If conflicts occur, remove old Node first
sudo apt remove nodejs npm
# Then retry above commands
```

### PostgreSQL Won't Start
```bash
# Check status
sudo systemctl status postgresql

# View logs
sudo -u postgres psql -l

# Restart service
sudo systemctl restart postgresql

# Check if port 5432 is in use
sudo lsof -i :5432

# If corrupted, remove and reinstall
sudo apt remove postgresql postgresql-contrib
sudo apt install postgresql postgresql-contrib
```

### Nginx Config Error
```bash
# Test syntax
sudo nginx -t

# Common error: Port already in use
sudo lsof -i :80
sudo lsof -i :443

# View actual error
sudo systemctl status nginx

# Check access to directories
ls -la /var/www/johntailor/client/dist/
```

---

## Database Issues

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solutions**:
```bash
# 1. Check PostgreSQL is running
sudo systemctl status postgresql

# 2. Verify credentials in .env
cat /var/www/johntailor/server/.env | grep DATABASE_URL

# 3. Test connection manually
psql -h localhost -U johntailor_user -d johntailor -c "SELECT NOW();"

# 4. Check pg_hba.conf allows local connections
sudo nano /etc/postgresql/*/main/pg_hba.conf
# Should have: local   all             all                                     trust or md5

# 5. Restart PostgreSQL
sudo systemctl restart postgresql
```

### Database Migrations Failed
```bash
# Check migration status
cd /var/www/johntailor/server
npm run prisma:migrate status

# View migration logs
npx prisma migrate resolve --rolled-back MIGRATION_NAME

# Manually reset (DANGEROUS - deletes data!)
npx prisma migrate reset --force

# Seed again
npm run prisma:seed
```

### Incorrect Credentials Error
```bash
# Update .env with correct password
sudo nano /var/www/johntailor/server/.env

# Restart backend
pm2 restart johntailor-api

# Check logs
pm2 logs johntailor-api
```

---

## Backend Issues

### Backend Won't Start
```bash
# Check logs for specific error
pm2 logs johntailor-api --lines 50

# Common issues:
# 1. Port 4000 already in use
lsof -i :4000
# Kill the process
sudo kill -9 <PID>

# 2. Build failed, rebuild
cd /var/www/johntailor/server
npm run build

# 3. Missing dependencies
npm install
pm2 start dist/index.js --name "johntailor-api"
```

### Process Keeps Crashing
```
Error: FATAL_EXCEPTION_HANDLER (process exits)
```

**Solutions**:
```bash
# Check available memory
free -h

# Increase Node.js memory limit
pm2 start dist/index.js --node-args="--max-old-space-size=512"

# Check disk space
df -h

# Monitor live
pm2 monit

# View recent logs
pm2 logs johntailor-api --lines 100
```

### API Returns 500 Error
```bash
# Check backend logs
pm2 logs johntailor-api

# Common causes:
# 1. JWT secret mismatch
grep JWT_SECRET /var/www/johntailor/server/.env

# 2. Database connection issue
# (see database section above)

# 3. File upload permissions
ls -la /var/www/johntailor/server/uploads/
sudo chown -R nobody:nogroup /var/www/johntailor/server/uploads/
sudo chmod -R 755 /var/www/johntailor/server/uploads/
```

---

## Frontend Issues

### Frontend Shows Blank Page
```bash
# 1. Check browser console for errors (F12)
# 2. Verify build completed
ls -la /var/www/johntailor/client/dist/
ls /var/www/johntailor/client/dist/index.html

# 3. Check Nginx is serving frontend
curl http://localhost/
```

### 404 on Page Refresh
```bash
# React Router issue - Nginx not configured for SPA
# Verify Nginx config has:
# try_files $uri $uri/ /index.html;

sudo nginx -t
sudo systemctl reload nginx
```

### CSS/JS Not Loading
```bash
# 1. Check Nginx cache headers
curl -I https://your-domain.com/assets/main.js

# 2. Clear browser cache (Ctrl+Shift+R)
# 3. Check file permissions
ls -la /var/www/johntailor/client/dist/

# 4. Check Nginx compression settings
sudo nginx -t
```

### API Calls Returning 401 (Unauthorized)
```bash
# Check if JWT token is being sent
# (Open browser DevTools, check Authorization header)

# 1. Verify endpoint is not requiring admin
# (GET endpoints should be public)

# 2. Check CORS configuration in Nginx
# Should allow cross-origin requests for /api

# 3. Test API directly
curl https://your-domain.com/api/collars
```

---

## Nginx/Reverse Proxy Issues

### Nginx Won't Start
```bash
# Test config
sudo nginx -t

# Fix common errors
# 1. Syntax error in config
sudo nano /etc/nginx/sites-available/johntailor

# 2. Port already in use
sudo lsof -i :80
sudo lsof -i :443

# 3. Certificate not found
# (for SSL issues, see SSL section below)
```

### Nginx Serving Wrong Content
```bash
# 1. Check site is enabled
ls -la /etc/nginx/sites-enabled/johntailor

# 2. Reload Nginx
sudo systemctl reload nginx

# 3. Clear browser cache
curl -H "Cache-Control: no-cache" https://your-domain.com/

# 4. Check config syntax includes correct paths
sudo nano /etc/nginx/sites-available/johntailor
```

### Uploads Return 404
```bash
# Check directory exists and is readable
ls -la /var/www/johntailor/server/uploads/

# Verify Nginx config has correct alias path
grep -n "alias.*uploads" /etc/nginx/sites-available/johntailor

# Check file permissions
sudo chown -R nobody:nogroup /var/www/johntailor/server/uploads/
sudo chmod -R 755 /var/www/johntailor/server/uploads/
```

### Slow API Responses
```bash
# 1. Check backend CPU usage
top | grep node

# 2. Check database query performance
# Enable slow query log in PostgreSQL
# (see PostgreSQL docs)

# 3. Check network latency
ping your-domain.com

# 4. Optimize Nginx timeouts if too strict
sudo nano /etc/nginx/sites-available/johntailor
# Increase proxy_read_timeout if needed
```

---

## SSL/TLS Issues

### Certificate Not Valid
```bash
# Check certificate status
sudo certbot certificates

# View certificate details
sudo openssl x509 -in /etc/letsencrypt/live/your-domain.com/fullchain.pem -text -noout

# Check expiration date
sudo certbot certificates | grep Expiration

# Manual renewal
sudo certbot renew --dry-run
sudo certbot renew
sudo systemctl reload nginx
```

### Mixed Content Warning
```
Error: This page contains insecure content
```

**Solution**:
```bash
# Ensure all URLs are HTTPS
# Check frontend code for http:// URLs
grep -r "http://" /var/www/johntailor/client/src/

# Check API_URL in .env
cat /var/www/johntailor/client/.env | grep VITE_API_URL

# Should be: https://your-domain.com/api
```

### Self-Signed Certificate Errors
```bash
# If testing without Let's Encrypt:
curl --insecure https://localhost:4000/

# For production, use Let's Encrypt:
sudo certbot certonly --nginx -d your-domain.com
```

---

## Performance Issues

### High CPU Usage
```bash
# Check which process is using CPU
top

# If it's Node.js backend
pm2 monit             # See real-time CPU/memory
pm2 logs johntailor-api      # Check for infinite loops

# Increase Node.js max threads
pm2 start dist/index.js --node-args="--max-http-header-size=16384"
```

### High Memory Usage
```bash
# Check memory
free -h

# Node.js memory limit
pm2 update  # Updates memory limit
pm2 start dist/index.js --max-memory-restart 500M

# Restart to clear memory
pm2 restart johntailor-api
```

### Disk Space Full
```bash
# Check usage
df -h

# Find large files
du -sh /var/www/johntailor/*
du -sh /var/log/*

# Clean up
sudo apt clean                    # Remove cache
sudo journalctl --vacuum=500M     # Clean old logs
rm -rf /var/www/johntailor/server/uploads/old/*  # Clean uploads
```

---

## File System Issues

### Permission Denied on Upload
```bash
# Check upload directory permissions
ls -ld /var/www/johntailor/server/uploads/

# Fix ownership
sudo chown -R nobody:nogroup /var/www/johntailor/server/uploads/

# Fix permissions
sudo chmod -R 755 /var/www/johntailor/server/uploads/

# Verify
sudo -u nobody touch /var/www/johntailor/server/uploads/test.txt
rm /var/www/johntailor/server/uploads/test.txt
```

### Cannot Write to Log File
```bash
# Check log directory
ls -ld /var/log/johntailor/ 2>/dev/null || echo "Directory not found"

# Create if missing
sudo mkdir -p /var/log/johntailor
sudo chown ubuntu:ubuntu /var/log/johntailor
sudo chmod 755 /var/log/johntailor
```

---

## Deployment Script Issues

### Deploy Script Fails Midway
```bash
# Resume from last successful step
# Review what completed in deployment logs

# Common issues:
# 1. Database migration failed - fix and re-run manually
# 2. Build failed - check logs and fix errors
# 3. Permission denied - ensure running as sudo

# Manual recovery steps documented in EC2_DEPLOYMENT.md
```

---

## Rollback Procedure

If deployment causes critical issues:

```bash
# 1. Stop current services
pm2 stop johntailor-api
sudo systemctl stop nginx

# 2. Restore from backup
cd /var/www/johntailor
git checkout last-known-good-commit

# 3. Rebuild and restart
cd server && npm run build && pm2 start dist/index.js
cd ../client && npm run build
sudo systemctl start nginx

# 4. Restore database if needed
psql -U johntailor_user -d johntailor < backup.sql
```

---

## Getting Help

1. **Check logs first**:
   ```bash
   pm2 logs johntailor-api
   sudo tail -f /var/log/nginx/error.log
   ```

2. **Search error message**: Copy exact error and search online

3. **Check documentation**:
   - EC2_DEPLOYMENT.md (detailed)
   - EC2_QUICK_REFERENCE.md (quick commands)
   - Service docs (Node.js, PostgreSQL, Nginx)

4. **Community resources**:
   - Stack Overflow (tag your platform)
   - GitHub Issues in original repo
   - AWS documentation

---

## Logging Best Practices

### Set Up Centralized Logging (Optional)
```bash
# Using journalctl for system logs
sudo journalctl -u pm2-ubuntu -f

# Aggregate logs from all sources
tail -f /var/log/johntailor/*.log /var/log/nginx/error.log
```

### Log Rotation
Ensure logs don't fill disk:
```bash
# Create logrotate config
sudo tee /etc/logrotate.d/johntailor > /dev/null << 'EOF'
/var/log/johntailor/*.log {
    daily
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 ubuntu ubuntu
    sharedscripts
    postrotate
        systemctl reload nginx > /dev/null 2>&1 || true
    endscript
}
EOF
```

---

This guide covers most common issues. For issues not covered here:
1. Check application logs for specific error messages
2. Consult official documentation for the relevant service
3. Search error message in Stack Overflow or GitHub
