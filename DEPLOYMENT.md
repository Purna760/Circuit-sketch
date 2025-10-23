# 🚀 Vercel Deployment Guide for Circuit Diagram Maker

This guide will help you deploy your Circuit Diagram Maker to Vercel with image upload functionality.

## ✅ Pre-Deployment Checklist

Your app is **already configured** and ready to deploy! Here's what's been set up:

- ✅ **No Database Required** - Uses in-memory storage
- ✅ **Image Upload Ready** - Configured for Vercel Blob storage
- ✅ **Build Configuration** - `vercel.json` created
- ✅ **Production Build Tested** - Build completes successfully

## 📋 Deployment Steps

### Step 1: Set Up Vercel Blob Storage (REQUIRED)

**Before deploying**, you MUST create a Blob store for image uploads:

1. Go to your Vercel project dashboard
2. Click on the **Storage** tab
3. Click **Create** → **Blob Store**
4. Configure:
   - **Name**: `circuit-diagram-images` (or any name you prefer)
   - **Environments**: Select **ALL** (Production + Preview + Development)
5. Click **Create**

The `BLOB_READ_WRITE_TOKEN` environment variable will be automatically added to your project.

⚠️ **Without this step, image uploads will fail!**

### Step 2: Configure Vercel Build Settings

In your Vercel project settings, configure:

| Setting | Value |
|---------|-------|
| **Framework Preset** | Other (or Vite) |
| **Root Directory** | `./` |
| **Build Command** | `npm run build` |
| **Output Directory** | Leave **blank** or set to `.` |
| **Install Command** | `npm install` |

### Step 3: Deploy

Click the **Deploy** button and wait for the build to complete!

## 🏗️ Build Process

When you deploy, Vercel will:

1. Run `npm install` - Install all dependencies
2. Run `npm run build` - Build both frontend and backend:
   - Frontend (Vite) → `dist/public/`
   - Backend (Express) → `dist/index.js`
3. Deploy the serverless function using `vercel.json` configuration

## 🔧 How It Works

### Image Upload Behavior

The app automatically detects the environment:

- **On Vercel (with `BLOB_READ_WRITE_TOKEN`)**: 
  - Images are uploaded to Vercel Blob storage
  - Images persist permanently
  - Publicly accessible via CDN URLs

- **Local Development (without token)**:
  - Images are saved to local `uploads/` folder
  - Temporary storage (deleted on server restart)

### In-Memory Storage

- **Component templates** are stored in memory (server RAM)
- Templates will reset when the serverless function restarts
- This is expected behavior and keeps the app simple
- User diagrams are created client-side and downloaded directly

## 🌐 After Deployment

Once deployed, your app will be available at:
- `https://your-project-name.vercel.app`

### Testing Image Uploads

1. Open your deployed app
2. Upload a component image in the sidebar
3. Check that it appears in your component library
4. The image should load from Vercel Blob storage (check the URL)

## 🔍 Troubleshooting

### Image Upload Fails

**Problem**: "Failed to upload file" error

**Solution**: 
- Verify Blob store is created in Vercel Storage tab
- Check that `BLOB_READ_WRITE_TOKEN` exists in Environment Variables
- Make sure the token is enabled for all environments

### Build Fails

**Problem**: Build fails during deployment

**Solution**:
- Check build logs in Vercel dashboard
- Verify `npm run build` works locally first
- Ensure all dependencies are in `package.json`

### 404 Errors on Routes

**Problem**: API routes return 404

**Solution**:
- Verify `vercel.json` exists in the project root
- Check that `dist/index.js` was created during build

## 📦 What Gets Deployed

Files deployed to Vercel:
- ✅ `client/`, `server/`, `shared/` - Source code (needed for build)
- ✅ `package.json` - Dependencies list
- ✅ `vercel.json` - Routing configuration
- ✅ `vite.config.ts`, `tsconfig.json` - Build configuration
- ✅ Build output will be generated during deployment

Files excluded (`.vercelignore`):
- ❌ `node_modules/` - Will be freshly installed during build
- ❌ `uploads/` - Local development files only
- ❌ `.env`, `.env.local` - Local secrets (use Vercel Environment Variables)
- ❌ `.replit`, `replit.nix` - Replit-specific files
- ❌ Documentation files (replit.md, design_guidelines.md)

## 🎉 You're Ready!

Everything is configured correctly. Just:

1. ✅ Create Blob Store in Vercel
2. ✅ Click Deploy
3. ✅ Test image uploads

Your Circuit Diagram Maker will be live! 🚀
