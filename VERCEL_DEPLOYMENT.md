# NCM Chatbot - Vercel Deployment Guide

## Prerequisites
- Vercel account (sign up at https://vercel.com)
- Git repository on GitHub/GitLab/Bitbucket
- Node.js and npm installed locally

## Setup Instructions

### 1. Install Vercel CLI (Optional but Recommended)
```bash
npm i -g vercel
```

### 2. Push Your Code to GitHub
```bash
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

### 3. Deploy to Vercel

#### Option A: Using Vercel Dashboard (Easiest)
1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Vercel will auto-detect the configuration from vercel.json
4. Click "Deploy"
5. Your app will be live at `https://your-project.vercel.app`

#### Option B: Using Vercel CLI
```bash
vercel --prod
```

### 4. Environment Variables (if needed)
If you need to add environment variables:
1. Go to your project settings on Vercel
2. Click "Environment Variables"
3. Add any required variables
4. Redeploy

## Project Structure
```
NCM-chatbot/
├── api/
│   └── index.py          # Vercel entry point
├── templates/
│   └── index.html        # Frontend
├── static/
│   ├── style.css         # Styles
│   └── script.js         # Frontend logic
├── chatbot.py            # Bot logic
├── app.py                # Local Flask app
├── cleaned_data.csv      # Student data
├── vercel.json           # Vercel configuration
└── requirements.txt      # Python dependencies
```

## Features
- ✅ Student information search
- ✅ Ranking queries (top/lowest students)
- ✅ Department-wise filtering
- ✅ Arrears tracking
- ✅ Beautiful charts with student details
- ✅ Modern UI with gradients and animations

## Troubleshooting

### Build Fails
- Check that all files are committed to git
- Verify requirements.txt has all dependencies
- Ensure cleaned_data.csv is in the root directory

### Data Not Loading
- Check that cleaned_data.csv is properly formatted
- Verify column names match COLUMN_ALIASES in chatbot.py

### Static Files Not Loading
- Ensure templates/ and static/ folders exist
- Check vercel.json routes configuration

## Support
For issues, check the logs in Vercel dashboard under your project settings.
