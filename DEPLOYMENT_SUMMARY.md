# EC2 Deployment - Complete Guide Summary

## 📚 You Now Have These Deployment Resources

### 1. **EC2_DEPLOYMENT.md** (Main Guide)
Comprehensive 12-step deployment walkthrough covering:
- EC2 instance setup and configuration
- PostgreSQL database installation
- Node.js and npm installation
- Nginx reverse proxy configuration
- PM2 process management
- SSL/TLS setup with Let's Encrypt
- Monitoring and maintenance procedures
- Troubleshooting quick fixes
- Security hardening

**Use this when**: You want detailed step-by-step instructions

---

### 2. **EC2_QUICK_REFERENCE.md** (Cheat Sheet)
Quick reference for common tasks:
- One-line commands for each major step
- Common operations (restart, logs, backup)
- Scaling checklist
- Emergency quick fixes

**Use this when**: You need a fast command and remember what to do

---

### 3. **DEPLOYMENT_CHECKLIST.md** (Quality Assurance)
Pre-deployment, deployment, and post-deployment checklist:
- Pre-deployment planning (infrastructure, domain, security)
- System setup verification
- Database setup verification
- Application deployment verification
- Security hardening verification
- Testing and verification procedures
- Performance optimization checklist
- Emergency procedures
- Post-launch documentation

**Use this when**: Ensuring nothing is missed before/during/after deployment

---

### 4. **deploy.sh** (Automated Deployment Script)
Bash script that automates most of the deployment:
- System updates and dependency installation
- Node.js 18 LTS installation
- PostgreSQL setup with database creation
- Nginx installation and configuration
- Repository cloning and building
- Backend and frontend build
- PM2 setup for auto-restart
- SSL certificate generation

**Use this when**: You want a mostly automated deployment (edit config variables first)

---

### 5. **nginx.conf** (Web Server Configuration)
Production-ready Nginx configuration featuring:
- HTTP → HTTPS redirect
- SSL/TLS security best practices
- Gzip compression
- Security headers (HSTS, X-Frame-Options, etc.)
- Upstream backend proxy
- Static file caching rules
- Upload directory serving with caching
- React SPA routing support

**Use this when**: Setting up Nginx manually or understanding the reverse proxy setup

---

### 6. **ecosystem.config.js** (PM2 Configuration)
PM2 ecosystem configuration with:
- Clustering mode (multiple processes)
- Memory limits and auto-restart
- Logging configuration
- Environment variables
- Deployment configuration (optional)

**Use this when**: Managing Node.js processes with PM2

---

### 7. **TROUBLESHOOTING.md** (Problem Solving)
Comprehensive troubleshooting guide covering:
- Connectivity issues (SSH, network)
- Installation problems (Node.js, PostgreSQL, Nginx)
- Database issues and migrations
- Backend startup problems
- Frontend loading issues
- SSL/TLS certificate problems
- Performance issues
- File system permissions
- Rollback procedures

**Use this when**: Something breaks and you need to fix it

---

## 🚀 Quick Start (30 Minutes)

### Option 1: Fully Automated (Fastest)
```bash
# 1. Get on your EC2 instance
ssh -i your-key.pem ubuntu@your-instance-ip

# 2. Clone repo and edit script
git clone https://github.com/YOUR_USERNAME/johncatalogue.git /tmp/setup
cd /tmp/setup

# 3. Edit these variables in deploy.sh:
# - GITHUB_REPO
# - DOMAIN
# - DB_PASSWORD (will be auto-generated)

# 4. Run deployment
sudo bash deploy.sh

# Takes ~15-20 minutes
```

### Option 2: Manual Control (More Flexible)
Follow steps in **EC2_DEPLOYMENT.md** manually to understand each step better.

---

## 📋 Key Files & Directories

```
johncatalogue/
├── EC2_DEPLOYMENT.md           ← Start here for detailed guide
├── EC2_QUICK_REFERENCE.md      ← Quick commands
├── DEPLOYMENT_CHECKLIST.md     ← Ensure nothing missed
├── TROUBLESHOOTING.md          ← Fix issues
├── deploy.sh                   ← Automated deployment (edit first!)
├── ecosystem.config.js         ← PM2 config
├── nginx.conf                  ← Nginx config (review/customize)
├── QUICK_START.md              ← Local dev quick start
├── README.md                   ← Application overview
├── server/                     ← Express backend
│   ├── src/
│   ├── package.json
│   ├── .env.example           ← Copy to .env on server
│   └── uploads/               ← Generated images stored here
└── client/                     ← React frontend
    ├── src/
    ├── package.json
    └── .env.example           ← Copy to .env on server
```

---

## 🔑 Before You Start

### Get These Ready:
1. **AWS Account** with EC2 access
2. **Domain Name** (optional, use IP if testing)
3. **SSH Key Pair** (`.pem` file from AWS)
4. **GitHub Repo** with this code
5. **PostgreSQL Password** (generate secure one)
6. **JWT Secret** (random 32-char string)

### Recommended Stack:
- **OS**: Ubuntu 22.04 LTS (officially supported)
- **Instance Size**: t3.small (2GB RAM, 1 vCPU) minimum
- **Storage**: 30GB SSD
- **Database**: PostgreSQL 12+
- **Node.js**: 18 LTS
- **Web Server**: Nginx
- **Process Manager**: PM2

---

## 📊 Deployment Process Overview

```
┌─────────────────────────────────────────┐
│ 1. Launch EC2 Instance                  │
│    - Choose Ubuntu 22.04 LTS            │
│    - Configure security group           │
│    - Get Elastic IP                     │
└──────────────┬──────────────────────────┘
               ↓
┌─────────────────────────────────────────┐
│ 2. Connect & Update System              │
│    - SSH into instance                  │
│    - Update packages                    │
│    - Install Node.js, PostgreSQL, Nginx│
└──────────────┬──────────────────────────┘
               ↓
┌─────────────────────────────────────────┐
│ 3. Set Up Database                      │
│    - Create PostgreSQL DB               │
│    - Create DB user                     │
│    - Test connection                    │
└──────────────┬──────────────────────────┘
               ↓
┌─────────────────────────────────────────┐
│ 4. Deploy Application                   │
│    - Clone repository                   │
│    - Build backend                      │
│    - Build frontend                     │
│    - Run migrations & seed              │
└──────────────┬──────────────────────────┘
               ↓
┌─────────────────────────────────────────┐
│ 5. Configure Services                   │
│    - Start backend with PM2             │
│    - Set up Nginx reverse proxy         │
│    - Configure SSL with Let's Encrypt   │
└──────────────┬──────────────────────────┘
               ↓
┌─────────────────────────────────────────┐
│ 6. Test & Verify                        │
│    - Test API endpoints                 │
│    - Test frontend access               │
│    - Verify SSL certificate             │
│    - Test database functionality        │
└──────────────┬──────────────────────────┘
               ↓
┌─────────────────────────────────────────┐
│ 7. Production Ready! 🎉                 │
│    - Monitor application                │
│    - Set up backups                     │
│    - Plan maintenance                   │
└─────────────────────────────────────────┘
```

---

## 🔒 Security Essentials

### Must Do Before Going Live:
1. ✅ **Change default admin password immediately**
2. ✅ **Generate unique JWT_SECRET** (use `openssl rand -base64 32`)
3. ✅ **Use strong database password** (20+ chars, mixed case, numbers)
4. ✅ **Enable firewall** (allow only 22, 80, 443)
5. ✅ **Disable SSH password auth** (keys only)
6. ✅ **Enable SSL/TLS** (Let's Encrypt is free)
7. ✅ **Keep secrets out of version control** (.env in .gitignore)

### Good to Have:
- [ ] Set up monitoring (PM2 logs, error tracking)
- [ ] Configure automated backups
- [ ] Enable database slow query log
- [ ] Set up log rotation
- [ ] Test disaster recovery plan

---

## 📞 Post-Deployment Monitoring

### Daily
- Check application logs: `pm2 logs johntailor-api`
- Monitor resource usage: `pm2 monit`
- Verify SSL certificate is valid

### Weekly
- Review error logs and fix issues
- Backup database and uploads
- Monitor disk usage

### Monthly
- Update system packages: `sudo apt update && apt upgrade -y`
- Review security settings
- Test backup/restore process
- Check SSL certificate expiration

---

## 🆘 Common Issues Quick Fixes

| Issue | Quick Fix |
|-------|-----------|
| Backend won't start | `pm2 logs johntailor-api` then check database connection |
| 404 on page refresh | Add `try_files $uri $uri/ /index.html;` to Nginx config |
| Database connection error | Verify DATABASE_URL in .env and PostgreSQL is running |
| SSL certificate error | Run `sudo certbot renew` or check certificate expiration |
| Uploads failing | Check permissions: `sudo chown -R nobody:nogroup /var/www/johntailor/server/uploads/` |
| High memory usage | `pm2 restart johntailor-api` to clear memory |

See **TROUBLESHOOTING.md** for detailed solutions.

---

## 📈 Next Steps After Deployment

### Immediate (Day 1)
1. Test all application features
2. Change default admin password
3. Verify SSL certificate
4. Test database functionality
5. Set up monitoring

### Short-Term (Week 1)
1. Configure automated backups
2. Create disaster recovery plan
3. Document access credentials
4. Optimize database queries if needed
5. Test backup restoration

### Medium-Term (Month 1)
1. Set up error tracking (Sentry, etc.)
2. Configure performance monitoring
3. Plan scaling strategy
4. Implement CI/CD pipeline
5. Security audit and hardening

---

## 🔗 Useful Links

- **AWS EC2 Docs**: https://docs.aws.amazon.com/ec2/
- **PM2 Docs**: https://pm2.keymetrics.io/
- **Nginx Docs**: https://nginx.org/en/docs/
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **Let's Encrypt**: https://letsencrypt.org/
- **Node.js Docs**: https://nodejs.org/en/docs/

---

## 📞 Support Resources

If you run into issues:

1. **Check logs first**: `pm2 logs johntailor-api`
2. **Check existing documentation**: See TROUBLESHOOTING.md
3. **Search error message**: Stack Overflow, GitHub issues
4. **Check official docs**: Service documentation
5. **Ask on forums**: Reddit r/aws, DigitalOcean community, etc.

---

## 🎯 Success Criteria

Your deployment is successful when:

✅ Application loads on your domain  
✅ Customer can select collar/cuff/fabric  
✅ Admin login works with admin/johntailor2024  
✅ Admin can upload assets  
✅ Admin can create composite mappings  
✅ All images load correctly  
✅ API endpoints respond within 2 seconds  
✅ SSL certificate is valid  
✅ Backend processes auto-restart on failure  
✅ Database connections are stable  

---

**Version**: 1.0  
**Last Updated**: April 2026  
**Maintained By**: [Your Team/Organization]

Good luck with your deployment! 🚀
