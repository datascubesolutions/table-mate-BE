# Deployment Guide - TableMate Backend

Complete guide for deploying the TableMate backend application using GitHub Actions CI/CD pipeline.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial Server Setup](#initial-server-setup)
3. [GitHub Repository Configuration](#github-repository-configuration)
4. [Deployment Workflow](#deployment-workflow)
5. [Troubleshooting](#troubleshooting)
6. [Manual Deployment](#manual-deployment)

## Prerequisites

Before setting up automatic deployment, ensure you have:

- [ ] A server (VPS, EC2, DigitalOcean Droplet, etc.) with SSH access
- [ ] Server IP address and SSH credentials
- [ ] MongoDB database (local or cloud like MongoDB Atlas)
- [ ] GitHub repository with admin access
- [ ] SSH key pair for server authentication

## Initial Server Setup

### Option 1: Automated Setup (Recommended)

1. **Copy the setup script to your server:**
   ```bash
   scp scripts/setup-server.sh your_username@your_server_ip:~/
   ```

2. **SSH into your server:**
   ```bash
   ssh your_username@your_server_ip
   ```

3. **Run the setup script:**
   ```bash
   chmod +x setup-server.sh
   ./setup-server.sh
   ```

   The script will:
   - Install Node.js (if not present)
   - Install PM2 globally
   - Clone the repository
   - Install dependencies
   - Configure environment variables
   - Start the application

### Option 2: Manual Setup

1. **Install Node.js:**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. **Install PM2:**
   ```bash
   sudo npm install -g pm2
   ```

3. **Clone the repository:**
   ```bash
   git clone -b develop https://github.com/datascubesolutions/table-mate-BE.git ~/table-mate-BE
   cd ~/table-mate-BE
   ```

4. **Install dependencies:**
   ```bash
   npm ci --production
   ```

5. **Create `.env` file:**
   ```bash
   nano .env
   ```
   
   Add the following (replace with your actual values):
   ```env
   NODE_ENV=production
   PORT=3000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d
   CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_key
   CLOUDINARY_API_SECRET=your_cloudinary_secret
   ```

6. **Start the application:**
   ```bash
   pm2 start src/server.js --name table-mate-be
   pm2 save
   pm2 startup
   ```

## GitHub Repository Configuration

### 1. Generate SSH Key (if you don't have one)

On your **local machine**:
```bash
ssh-keygen -t ed25519 -C "github-actions-deploy"
```

Copy the public key to your server:
```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub your_username@your_server_ip
```

### 2. Add GitHub Secrets

Go to your GitHub repository: **Settings → Secrets and variables → Actions → New repository secret**

Add the following secrets:

| Secret Name | Description | Example |
|------------|-------------|---------|
| `SERVER_HOST` | Your server IP or hostname | `192.168.1.100` or `example.com` |
| `SERVER_USERNAME` | SSH username | `ubuntu` or `root` |
| `SERVER_SSH_KEY` | Private SSH key content | Contents of `~/.ssh/id_ed25519` |
| `SERVER_PORT` | SSH port (optional, default: 22) | `22` |
| `DEPLOY_PATH` | Application directory on server | `~/table-mate-BE` |

**To get your private SSH key:**
```bash
cat ~/.ssh/id_ed25519
```
Copy the entire output (including `-----BEGIN` and `-----END` lines).

### 3. Optional: Add Environment Variables as Secrets

For additional security, you can add these as GitHub secrets:

- `MONGODB_URI`
- `JWT_SECRET`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Then modify the workflow to create the `.env` file during deployment.

## Deployment Workflow

### Automatic Deployment

Once configured, deployment happens automatically:

1. **Push code to the `develop` branch:**
   ```bash
   git add .
   git commit -m "Your commit message"
   git push origin develop
   ```

2. **GitHub Actions automatically:**
   - Checks out the code
   - Sets up Node.js
   - Installs dependencies
   - Runs tests (if available)
   - SSHs into your server
   - Pulls latest changes
   - Installs production dependencies
   - Restarts the application with PM2

3. **Monitor deployment:**
   - Go to your repository on GitHub
   - Click on **Actions** tab
   - Click on the latest workflow run to see logs

### Manual Deployment Trigger

You can also trigger deployment manually:

1. Go to **Actions** tab on GitHub
2. Select **Deploy TableMate Backend** workflow
3. Click **Run workflow**
4. Select the branch and click **Run workflow**

## Troubleshooting

### Deployment Fails with "Permission Denied"

**Problem:** SSH authentication failed.

**Solution:**
1. Verify `SERVER_SSH_KEY` secret contains the correct private key
2. Ensure the public key is added to `~/.ssh/authorized_keys` on server
3. Check SSH key permissions: `chmod 600 ~/.ssh/id_ed25519`

### Application Not Starting

**Problem:** PM2 fails to start the application.

**Solution:**
1. SSH into server and check logs:
   ```bash
   pm2 logs table-mate-be
   ```
2. Verify `.env` file exists and has correct values
3. Check MongoDB connection string
4. Ensure port 3000 is not already in use

### MongoDB Connection Error

**Problem:** Cannot connect to MongoDB.

**Solution:**
1. Verify `MONGODB_URI` in `.env` file
2. Check MongoDB server is running
3. For MongoDB Atlas, ensure server IP is whitelisted

### Port Already in Use

**Problem:** Port 3000 is already occupied.

**Solution:**
```bash
# Find process using port 3000
sudo lsof -i :3000

# Kill the process (replace PID with actual process ID)
kill -9 PID

# Or change port in .env file
```

### GitHub Actions Workflow Not Triggering

**Problem:** Pushing to develop doesn't trigger deployment.

**Solution:**
1. Check workflow file is in `.github/workflows/deploy.yml`
2. Verify you pushed to the correct branch (`develop`)
3. Check Actions tab → Enable workflows if disabled

## Manual Deployment

If you need to deploy manually without GitHub Actions:

1. **SSH into your server:**
   ```bash
   ssh your_username@your_server_ip
   ```

2. **Navigate to app directory:**
   ```bash
   cd ~/table-mate-BE
   ```

3. **Run deployment script:**
   ```bash
   ./scripts/deploy.sh
   ```

   Or manually:
   ```bash
   git pull origin develop
   npm ci --production
   pm2 restart table-mate-be
   ```

## Useful PM2 Commands

```bash
# View application status
pm2 status

# View application logs
pm2 logs table-mate-be

# Real-time monitoring
pm2 monit

# Restart application
pm2 restart table-mate-be

# Stop application
pm2 stop table-mate-be

# Remove from PM2
pm2 delete table-mate-be

# Save process list
pm2 save
```

## Next Steps

- [ ] Set up monitoring and alerting
- [ ] Configure NGINX as reverse proxy
- [ ] Set up SSL certificate (Let's Encrypt)
- [ ] Configure firewall (UFW)
- [ ] Set up automated backups
- [ ] Add health check endpoint
- [ ] Configure multiple environments (staging/production)

## Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review GitHub Actions logs
3. Check server logs: `pm2 logs table-mate-be`
4. Review PM2 status: `pm2 status`
