module.exports = {
  apps: [
    {
      name: 'johntailor-api',
      script: './dist/index.js',
      cwd: '/var/www/johntailor/server',
      
      // Instances and Clustering
      instances: 2,              // Use 2 Node processes
      exec_mode: 'cluster',      // Enable clustering
      max_memory_restart: '500M', // Restart if memory exceeds 500MB
      
      // Logging
      output: '/var/log/johntailor/api.log',
      error: '/var/log/johntailor/api-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      
      // Environment Variables
      env: {
        NODE_ENV: 'production',
      },
      
      // Auto Restart & Monitoring
      autorestart: true,
      watch: false,              // Don't watch files - more efficient
      max_restarts: 10,
      min_uptime: '10s',
      
      // Graceful Shutdown
      kill_timeout: 5000,
      listen_timeout: 10000,
      wait_ready: true,
      
      // Performance
      exec_interpreter: 'node',
      
      // Community Features
      merge_logs: true,
    }
  ],
  
  // Deployment Configuration (optional)
  deploy: {
    production: {
      user: 'ubuntu',
      host: 'your-instance-ip',
      key: '~/.ssh/your-key.pem',
      ref: 'origin/main',
      repo: 'https://github.com/YOUR_USERNAME/johncatalogue.git',
      path: '/var/www/johntailor',
      'post-deploy': 'cd server && npm install && npm run build && pm2 restart johntailor-api',
    }
  }
};
