#!/bin/bash

# TableMate Backend Deployment Script
# This script is executed on the server during deployment

set -e  # Exit on error

echo "🚀 Starting TableMate Backend deployment..."

# Configuration
APP_NAME="table-mate-be"
APP_DIR="${DEPLOY_PATH:-$HOME/table-mate-BE}"
BRANCH="${DEPLOY_BRANCH:-develop}"

# Navigate to application directory
cd "$APP_DIR" || {
    echo "❌ Error: Application directory not found at $APP_DIR"
    exit 1
}

echo "📂 Current directory: $(pwd)"

# Pull latest changes
echo "📥 Pulling latest changes from $BRANCH branch..."
git pull origin "$BRANCH"

# Install/Update dependencies
echo "📦 Installing dependencies..."
npm ci --production

# Create/Update .env file if ENV variables are set
if [ -n "$MONGODB_URI" ]; then
    echo "⚙️  Updating environment variables..."
    cat > .env << EOF
NODE_ENV=production
PORT=${PORT:-3000}
MONGODB_URI=$MONGODB_URI
JWT_SECRET=$JWT_SECRET
JWT_EXPIRES_IN=${JWT_EXPIRES_IN:-7d}
CLOUDINARY_CLOUD_NAME=${CLOUDINARY_CLOUD_NAME:-}
CLOUDINARY_API_KEY=${CLOUDINARY_API_KEY:-}
CLOUDINARY_API_SECRET=${CLOUDINARY_API_SECRET:-}
EOF
fi

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    echo "⚠️  PM2 not found. Installing PM2 globally..."
    npm install -g pm2
fi

# Restart application with PM2
echo "🔄 Restarting application..."
if pm2 describe "$APP_NAME" > /dev/null 2>&1; then
    pm2 restart "$APP_NAME"
    echo "✅ Application restarted"
else
    pm2 start src/server.js --name "$APP_NAME" --time
    echo "✅ Application started"
fi

# Save PM2 process list
pm2 save

# Display status
echo ""
echo "📊 Application Status:"
pm2 status

echo ""
echo "✅ Deployment completed successfully!"
echo "🌐 Application running on port ${PORT:-3000}"
