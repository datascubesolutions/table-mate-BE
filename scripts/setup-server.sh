#!/bin/bash

# TableMate Backend Server Setup Script
# Run this script once on your server to set up the initial environment

set -e  # Exit on error

echo "🔧 TableMate Backend - Server Setup"
echo "===================================="

# Configuration
APP_NAME="table-mate-be"
APP_DIR="${DEPLOY_PATH:-$HOME/table-mate-BE}"
REPO_URL="https://github.com/datascubesolutions/table-mate-BE.git"  # Update with your repo URL
BRANCH="${DEPLOY_BRANCH:-develop}"

# Check if running as root
if [ "$EUID" -eq 0 ]; then 
    echo "⚠️  Please don't run this script as root (use sudo only when needed)"
    exit 1
fi

echo ""
echo "📋 This script will:"
echo "  1. Install Node.js (if not present)"
echo "  2. Install PM2 globally"
echo "  3. Clone the repository"
echo "  4. Install dependencies"
echo "  5. Set up environment variables"
echo "  6. Start the application"
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

# 1. Check and install Node.js
echo ""
echo "🔍 Checking Node.js installation..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "✅ Node.js is installed: $NODE_VERSION"
else
    echo "📥 Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
    echo "✅ Node.js installed: $(node -v)"
fi

# 2. Install PM2
echo ""
echo "🔍 Checking PM2 installation..."
if command -v pm2 &> /dev/null; then
    echo "✅ PM2 is already installed: $(pm2 -v)"
else
    echo "📥 Installing PM2..."
    sudo npm install -g pm2
    echo "✅ PM2 installed: $(pm2 -v)"
fi

# 3. Clone repository
echo ""
echo "📂 Setting up application directory..."
if [ -d "$APP_DIR" ]; then
    echo "⚠️  Directory already exists: $APP_DIR"
    read -p "Remove and re-clone? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        rm -rf "$APP_DIR"
        git clone -b "$BRANCH" "$REPO_URL" "$APP_DIR"
        echo "✅ Repository cloned"
    fi
else
    git clone -b "$BRANCH" "$REPO_URL" "$APP_DIR"
    echo "✅ Repository cloned"
fi

# Navigate to app directory
cd "$APP_DIR"

# 4. Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm ci --production
echo "✅ Dependencies installed"

# 5. Set up environment variables
echo ""
echo "⚙️  Setting up environment variables..."
if [ ! -f ".env" ]; then
    echo "📝 Please provide the following environment variables:"
    read -p "MongoDB URI: " MONGODB_URI
    read -p "JWT Secret: " JWT_SECRET
    read -p "Port (default 3000): " PORT
    PORT=${PORT:-3000}
    
    cat > .env << EOF
NODE_ENV=production
PORT=$PORT
MONGODB_URI=$MONGODB_URI
JWT_SECRET=$JWT_SECRET
JWT_EXPIRES_IN=7d
EOF
    echo "✅ .env file created"
else
    echo "ℹ️  .env file already exists, skipping..."
fi

# 6. Start application
echo ""
echo "🚀 Starting application..."
pm2 start src/server.js --name "$APP_NAME" --time
pm2 save
pm2 startup | tail -n 1 | bash  # Configure PM2 to start on boot

echo ""
echo "📊 Application Status:"
pm2 status

echo ""
echo "✅ Setup completed successfully!"
echo ""
echo "📝 Next steps:"
echo "  1. Add GitHub secrets to your repository:"
echo "     - SERVER_HOST: Your server IP/hostname"
echo "     - SERVER_USERNAME: Your SSH username"
echo "     - SERVER_SSH_KEY: Your private SSH key"
echo "     - DEPLOY_PATH: $APP_DIR"
echo ""
echo "  2. Useful PM2 commands:"
echo "     - View logs: pm2 logs $APP_NAME"
echo "     - Restart: pm2 restart $APP_NAME"
echo "     - Stop: pm2 stop $APP_NAME"
echo "     - Monitor: pm2 monit"
echo ""
echo "🌐 Application should be running on port $PORT"
