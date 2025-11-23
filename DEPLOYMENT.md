# Deployment Guide

This guide explains how to deploy the SmartCalc Canvas application to Vercel or your own custom domain.

## Prerequisites

- Node.js installed on your machine
- A GitHub/GitLab/Bitbucket account (for Vercel deployment)
- A Vercel account (for Vercel deployment)
- Your own domain (for custom domain deployment)

## Deploying to Vercel

### Method 1: Deploy from Git Repository (Recommended)

1. **Push your code to a Git repository**

   - Create a new repository on GitHub/GitLab/Bitbucket
   - Push your local code to the repository:
     ```bash
     git init
     git add .
     git commit -m "Initial commit"
     git remote add origin YOUR_REPOSITORY_URL
     git branch -M main
     git push -u origin main
     ```

2. **Connect to Vercel**

   - Go to [vercel.com](https://vercel.com) and sign in/up
   - Click "New Project"
   - Import your Git repository
   - Configure project settings:
     - Framework Preset: Vite
     - Root Directory: ./ (or leave empty)
     - Build Command: `npm run build`
     - Output Directory: `dist`
     - Install Command: `npm install`

3. **Add Environment Variables**

   - In the Vercel project dashboard, go to Settings > Environment Variables
   - Add your Gemini API key:
     - Name: `GEMINI_API_KEY`
     - Value: `your_actual_gemini_api_key`

4. **Deploy**
   - Click "Deploy" and wait for the build to complete
   - Your site will be available at a Vercel-generated URL

### Method 2: Deploy using Vercel CLI

1. **Install Vercel CLI**

   ```bash
   npm install -g vercel
   ```

2. **Deploy**

   ```bash
   # Navigate to your project directory
   cd smartcalc-canvas

   # Deploy to Vercel
   vercel

   # Follow the prompts:
   # - Set up and deploy? Yes
   # - Which scope? Select your team/personal account
   # - Link to existing project? No (if first time)
   # - What's your project's name? smartcalc-canvas
   # - In which directory is your code located? ./

   # Add environment variables when prompted
   ```

## Setting up a Custom Domain

### With Vercel

1. **Add Domain in Vercel Dashboard**

   - Go to your project in Vercel
   - Navigate to Settings > Domains
   - Click "Add"
   - Enter your domain (e.g., `calculator.yourdomain.com`)

2. **Configure DNS Records**

   - Vercel will provide DNS records to add
   - Go to your domain registrar's DNS management panel
   - Add the provided DNS records (usually CNAME or A records)

3. **Verify Domain**
   - Wait for DNS propagation (can take a few minutes to hours)
   - Vercel will automatically verify and SSL certificates will be provisioned

### Self-hosted Deployment

1. **Build the Application**

   ```bash
   npm run build
   ```

   This creates a `dist` folder with production-ready files.

2. **Upload Files**

   - Upload the contents of the `dist` folder to your web server
   - Ensure your server is configured to serve static files

3. **Configure Environment Variables**

   - Set up your Gemini API key as an environment variable on your server:
     ```
     GEMINI_API_KEY=your_actual_gemini_api_key
     ```

4. **Configure Web Server**
   - For Apache, ensure mod_rewrite is enabled for client-side routing
   - For Nginx, configure to serve index.html for all routes

## Environment Variables

The application requires the following environment variable:

- `GEMINI_API_KEY`: Your Gemini API key for AI-powered calculations

## Troubleshooting

1. **API Key Issues**

   - Ensure your Gemini API key is correctly set
   - Check that your API key has the necessary permissions

2. **Build Failures**

   - Check that all dependencies are correctly installed
   - Verify Node.js version compatibility

3. **Deployment Errors**
   - Check Vercel logs for detailed error information
   - Ensure all environment variables are properly set

## Support

For additional help, refer to:

- [Vercel Documentation](https://vercel.com/docs)
- [Vite Documentation](https://vitejs.dev/guide/static-deploy.html)
