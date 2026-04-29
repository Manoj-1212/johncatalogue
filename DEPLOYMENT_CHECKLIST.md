# EC2 Production Deployment Checklist

## Pre-Deployment (Planning Phase)

### Infrastructure Planning
- [ ] AWS EC2 instance type selected (t3.small minimum, t3.medium recommended)
- [ ] Storage size determined (30GB+ recommended)
- [ ] Database choice made (EC2 PostgreSQL or AWS RDS)
- [ ] Region selected based on user location
- [ ] Backup strategy planned

### Domain & DNS
- [ ] Domain registered
- [ ] DNS provider selected
- [ ] A records pointing to Elastic IP
- [ ] MX records configured (if email needed)
- [ ] TTL values set appropriately

### Security Planning
- [ ] SSL certificate strategy (Let's Encrypt, ACM)
- [ ] Firewall rules defined
- [ ] SSH key pair generated and secured
- [ ] Backup credentials location determined
- [ ] AWS IAM roles reviewed

### Code Preparation
- [ ] GitHub repository set up and public/private access configured
- [ ] `.env.example` files included in repo
- [ ] Sensitive files added to `.gitignore`
- [ ] Build processes tested locally
- [ ] Database migrations tested

---

## EC2 Instance Setup

### Launch & Access
- [ ] EC2 instance launched
- [ ] Security group configured (22, 80, 443 open)
- [ ] Elastic IP allocated and associated
- [ ] Key pair downloaded and stored securely
- [ ] SSH access verified: `ssh -i key.pem ubuntu@ip`

### System Hardening
- [ ] System updated: `sudo apt update && apt upgrade -y`
- [ ] Firewall enabled: `sudo ufw enable`
- [ ] SSH key-only auth enabled (no passwords)
- [ ] Root login disabled
- [ ] Swap space configured (if needed)

---

## Dependencies Installation

### Node.js Runtime
- [ ] Node.js 18 LTS installed
- [ ] npm verified and updated
- [ ] Global npm packages installed (`pm2`)
- [ ] Node.js auto-startup configured

### PostgreSQL Database
- [ ] PostgreSQL installed and running
- [ ] Database `johntailor` created
- [ ] User `johntailor_user` created with strong password
- [ ] Permissions granted correctly
- [ ] Backup user created (optional)

### Web Server
- [ ] Nginx installed
- [ ] Service enabled for auto-startup
- [ ] Default config removed
- [ ] Custom config in place

### Additional Tools
- [ ] Git installed
- [ ] Certbot installed for SSL
- [ ] Git configured with deploy credentials

---

## Application Deployment

### Backend Setup
- [ ] Repository cloned to `/var/www/johntailor`
- [ ] Ownership set to ubuntu user
- [ ] `.env` file created with:
  - [ ] `DATABASE_URL` with correct credentials
  - [ ] `JWT_SECRET` (random 32-char string)
  - [ ] `CLIENT_URL` pointing to domain
  - [ ] `PORT=4000`
  - [ ] `NODE_ENV=production`
- [ ] Dependencies installed: `npm install`
- [ ] Database migrations run
- [ ] Database seeded with data
- [ ] Build process complete: `npm run build`
- [ ] Build artifacts verified

### Frontend Setup
- [ ] `.env` file created with:
  - [ ] `VITE_API_URL=https://domain.com/api`
- [ ] Dependencies installed: `npm install`
- [ ] Build process complete: `npm run build`
- [ ] Build output in `dist/` directory verified

### Process Management
- [ ] PM2 configured with `ecosystem.config.js`
- [ ] Backend started with PM2
- [ ] PM2 ecosystem saves
- [ ] Auto-startup on reboot configured
- [ ] Logs configured and verified

---

## Web Server Configuration

### Nginx Setup
- [ ] Nginx config copied from `nginx.conf`
- [ ] Domain name updated in config
- [ ] Config syntax verified: `sudo nginx -t`
- [ ] SSL paths updated (for Let's Encrypt)
- [ ] Service restarted
- [ ] Status verified

### SSL Certificate
- [ ] Let's Encrypt certificate generated
- [ ] Certificate auto-renewal configured
- [ ] Certbot timer enabled
- [ ] Certificate paths correct in Nginx
- [ ] HTTPS access verified
- [ ] HTTP→HTTPS redirect working

### Nginx Optimization
- [ ] Gzip compression enabled
- [ ] Caching headers configured
- [ ] Security headers added
- [ ] File upload limits set (20M)
- [ ] Timeouts configured appropriately

---

## Security Hardening

### Application Secrets
- [ ] Default admin password changed immediately
- [ ] JWT_SECRET is unique and strong
- [ ] Database password is strong
- [ ] All secrets stored securely (separate from code)
- [ ] `.env` file not in version control

### Access Control
- [ ] SSH key authentication only (no passwords)
- [ ] Firewall blocking unnecessary ports
- [ ] Security group rules minimal
- [ ] Database credentials restricted
- [ ] Admin user has strong password

### File Permissions
- [ ] Uploads directory owned by web server user
- [ ] Sensitive files not world-readable
- [ ] Executable permissions correct
- [ ] Backup files secured

### Monitoring & Logging
- [ ] Application logs configured
- [ ] Nginx logs monitored
- [ ] Database slow query log enabled (optional)
- [ ] Error tracking/alerting set up
- [ ] Regular log rotation configured

---

## Testing & Verification

### Application Testing
- [ ] Frontend loads on domain
- [ ] Customer page accessible and functional
- [ ] Admin login page accessible
- [ ] Admin login with default credentials works
- [ ] Asset upload works
- [ ] Composite image creation works
- [ ] Image serving works

### API Testing
- [ ] Health check endpoint responds: `curl https://domain.com/api/health`
- [ ] GET endpoints return correct data
- [ ] POST endpoints create records
- [ ] DELETE endpoints work
- [ ] Authentication middleware working

### Database Testing
- [ ] Database connection verified
- [ ] Sample data exists
- [ ] Migrations applied successfully
- [ ] Backup process tested

### SSL/TLS Testing
- [ ] Certificate valid (browser shows lock icon)
- [ ] Certificate chain complete
- [ ] No mixed content warnings
- [ ] SSL Labs rating acceptable (A or higher)

---

## Performance & Optimization

### Backend Performance
- [ ] Multiple PM2 instances configured
- [ ] Memory limits set
- [ ] Connection pooling verified
- [ ] Query performance acceptable

### Frontend Performance
- [ ] Asset bundling optimized
- [ ] CSS minified
- [ ] JavaScript minified
- [ ] Images optimized
- [ ] Cache headers appropriate

### Database Performance
- [ ] Primary indexes exist
- [ ] Query plans reviewed for common queries
- [ ] Connection pooling configured (if external)
- [ ] Backup strategy tested

---

## Monitoring & Maintenance

### Monitoring Setup
- [ ] PM2 monitoring enabled
- [ ] Error logging configured
- [ ] Uptime monitoring service (optional)
- [ ] Performance monitoring (optional, e.g., DataDog)
- [ ] Resource usage alerts (optional)

### Backup Strategy
- [ ] Database backups scheduled
- [ ] Uploads directory backups scheduled
- [ ] Backup retention policy defined
- [ ] Restore procedure documented and tested
- [ ] Off-site backup storage (e.g., S3)

### Maintenance Procedures
- [ ] Update procedure documented
- [ ] Rollback procedure documented
- [ ] Database migration procedure documented
- [ ] Disaster recovery plan created
- [ ] Shutdown procedure documented

---

## Post-Deployment (Going Live)

### DNS Cutover
- [ ] DNS A record updated to point to Elastic IP
- [ ] DNS propagation monitored
- [ ] Old server DNS entries removed after propagation
- [ ] Email and other services not affected

### Monitoring First 24 Hours
- [ ] Application errors checked hourly
- [ ] Performance metrics reviewed
- [ ] User feedback collected
- [ ] Error rate normal
- [ ] Database size/growth monitored

### User Communication
- [ ] Maintenance window announced (if applicable)
- [ ] Status page created (optional)
- [ ] Support contact provided
- [ ] Issues reported and tracked

---

## Production Checklist Items by Urgency

### CRITICAL (Do Immediately)
- [ ] Change default admin password
- [ ] Verify database connection working
- [ ] Test admin login
- [ ] Check SSL certificate validity
- [ ] Verify firewall rules

### HIGH (Do Within First Day)
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Test backup/restore process
- [ ] Document access credentials (securely)
- [ ] Set up error logging/alerts

### MEDIUM (Do Within First Week)
- [ ] Set up performance monitoring
- [ ] Configure auto-updates (if desired)
- [ ] Test disaster recovery plan
- [ ] Optimize database indexes
- [ ] Tune Nginx/PM2 configuration

### LOW (Ongoing)
- [ ] Monitor disk space
- [ ] Review error logs
- [ ] Update dependencies
- [ ] Test security (penetration testing)
- [ ] Optimize images and assets

---

## Emergency Procedures

### If Backend Crashes
```bash
ssh -i key.pem ubuntu@instance-ip
pm2 logs johntailor-api           # Check logs
pm2 restart johntailor-api        # Restart
pm2 status                        # Verify
```

### If Database Unreachable
```bash
sudo systemctl status postgresql  # Check status
sudo systemctl restart postgresql # Restart
psql -U johntailor_user -d johntailor -c "SELECT NOW();"
```

### If SSL Certificate Expires
```bash
sudo certbot renew --dry-run      # Test
sudo certbot renew                # Force renewal
sudo systemctl reload nginx       # Reload
```

### If Disk is Full
```bash
df -h                             # Check usage
sudo journalctl --vacuum=500M     # Clean logs
sudo apt clean                    # Clean cache
```

---

## Post-Launch Documentation

- [ ] Access credentials documented securely
- [ ] Deployment procedure documented
- [ ] Update procedure documented
- [ ] Troubleshooting guide created
- [ ] Contact/escalation procedures defined
- [ ] Architecture diagram created
- [ ] Disaster recovery plan documented
- [ ] Maintenance schedule defined

---

**Deployment Date**: ___________  
**Deployed By**: ___________  
**Notes**: _________________________________________________

This checklist should be completed and signed off before considering the application "production-ready".
