#!/bin/bash

echo "🚀 NCM Chatbot - Vercel Deployment Script"
echo "==========================================="

# Check if git is initialized
if [ ! -d .git ]; then
    echo "❌ Git not initialized. Initializing..."
    git init
    git add .
    git commit -m "Initial commit - NCM Chatbot"
fi

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
fi

echo ""
echo "✅ Prerequisites checked!"
echo ""
echo "📝 Deployment Steps:"
echo "1. Sign in to Vercel"
echo "2. Deploy your application"
echo ""
echo "Starting Vercel deployment..."
echo ""

# Deploy to Vercel
vercel --prod

echo ""
echo "✅ Deployment complete!"
echo "🌐 Your app is now live on Vercel!"
