# Deployment Guide for jas.justasolutionaway.com

## Prerequisites
- Hostinger VPS with Node.js support (shared hosting does NOT support Node.js)
- SSH access to your VPS
- Domain `jas.justasolutionaway.com` configured in Hostinger DNS

---

## Option 1: Hostinger VPS Deployment (Recommended)

### Step 1: Prepare Your VPS

1. **Login to Hostinger hPanel** → Go to VPS section
2. **Access your VPS via SSH**:
   ```bash
   ssh root@your-vps-ip
   ```

3. **Install Node.js (if not installed)**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. **Install PM2 (process manager)**:
   ```bash
   npm install -g pm2
   ```

5. **Install Nginx (reverse proxy)**:
   ```bash
   sudo apt update
   sudo apt install nginx -y
   ```

### Step 2: Upload Your Project

**Option A: Using Git (Recommended)**
```bash
cd /var/www
git clone https://github.com/your-username/tourism-app.git jas
cd jas
```

**Option B: Using SFTP/SCP**
```bash
# From your local machine
scp -r "/home/ayjas/tourism app" root@your-vps-ip:/var/www/jas
```

### Step 3: Build & Configure

```bash
cd /var/www/jas

# Install backend dependencies
cd backend
npm install --production

# Copy production environment
cp .env.production .env
# IMPORTANT: Edit .env and update JWT_SECRET and SMTP credentials!
nano .env

# Install frontend dependencies and build
cd ../frontend
npm install
npm run build

# Go back to backend
cd ../backend
```

### Step 4: Configure PM2 (Process Manager)

```bash
# Start the application with PM2
pm2 start server.js --name "jas-tourism"

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

### Step 5: Configure Nginx

Create Nginx configuration:
```bash
sudo nano /etc/nginx/sites-available/jas.justasolutionaway.com
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name jas.justasolutionaway.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Handle file uploads
    client_max_body_size 10M;
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/jas.justasolutionaway.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 6: Setup SSL (HTTPS)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d jas.justasolutionaway.com

# Auto-renewal is automatic, but you can test it:
sudo certbot renew --dry-run
```

### Step 7: Configure DNS in Hostinger

1. Go to **Hostinger hPanel** → **Domains** → **justasolutionaway.com**
2. Go to **DNS Zone**
3. Add an **A Record**:
   - **Type**: A
   - **Name**: jas
   - **Points to**: Your VPS IP address
   - **TTL**: 14400

---

## Option 2: Separate Hosting (Frontend on Hostinger, Backend on Railway/Render)

If you don't have a VPS, you can:

### Frontend: Hostinger Web Hosting
1. Build frontend locally: `cd frontend && npm run build`
2. Upload `frontend/dist` folder to Hostinger's `public_html`

### Backend: Free Tier Services
- **Railway.app** - Free tier available
- **Render.com** - Free tier available
- **Fly.io** - Free tier available

Then update `frontend/.env.production`:
```
VITE_API_URL=https://your-backend-url.railway.app/api
```

---

## Useful Commands

### Check Application Status
```bash
pm2 status
pm2 logs jas-tourism
```

### Restart Application
```bash
pm2 restart jas-tourism
```

### Update Application
```bash
cd /var/www/jas
git pull origin main
cd frontend && npm run build
cd ../backend && pm2 restart jas-tourism
```

### View Nginx Logs
```bash
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

---

## Troubleshooting

### Application not starting
```bash
pm2 logs jas-tourism --lines 50
```

### 502 Bad Gateway
- Check if Node.js is running: `pm2 status`
- Check port: `netstat -tlnp | grep 5000`

### Database connection issues
- Ensure MongoDB Atlas allows your VPS IP in Network Access
- Or add `0.0.0.0/0` to allow all IPs (less secure)

---

## Security Checklist

- [ ] Change JWT_SECRET in production .env
- [ ] Configure proper SMTP credentials
- [ ] Enable firewall: `sudo ufw allow 22,80,443/tcp && sudo ufw enable`
- [ ] Keep Node.js and npm updated
- [ ] Regular backups of uploads folder
