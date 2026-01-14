# Deployment Guide

Deploy this Form Testing Automation tool so your entire team can access it from anywhere.

## Recommended Hosting Services (Free Options)

### Option 1: Render (Easiest - Recommended) ⭐

**Pros:** Free tier, auto-deploy from GitHub, easy setup
**Cons:** May sleep after inactivity (wakes up when accessed)

#### Steps:

1. **Create a GitHub Repository**
   ```bash
   cd D:\Automatic
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. **Push to GitHub**
   - Create a new repository on GitHub (https://github.com/new)
   - Follow GitHub's instructions to push your code:
   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
   git branch -M main
   git push -u origin main
   ```

3. **Deploy on Render**
   - Go to https://render.com and sign up (free)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Render will auto-detect the `render.yaml` configuration
   - Click "Create Web Service"
   - Wait 5-10 minutes for deployment
   - Your app will be live at: `https://your-app-name.onrender.com`

**Share this URL with your team!**

---

### Option 2: Railway

**Pros:** Free tier, very fast deployments
**Cons:** Limited free hours per month

#### Steps:

1. **Create a GitHub Repository** (same as above)

2. **Deploy on Railway**
   - Go to https://railway.app and sign up (free)
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your repository
   - Railway auto-detects Node.js
   - Click "Deploy"
   - After deployment, click "Settings" → "Generate Domain"
   - Your app will be live at: `https://your-app-name.up.railway.app`

**Share this URL with your team!**

---

### Option 3: Fly.io

**Pros:** Good free tier, fast global deployment
**Cons:** Requires CLI installation

#### Steps:

1. **Install Fly CLI**
   - Windows: Download from https://fly.io/docs/hands-on/install-flyctl/
   - Or use PowerShell:
   ```powershell
   iwr https://fly.io/install.ps1 -useb | iex
   ```

2. **Sign Up and Login**
   ```bash
   fly auth signup
   # or
   fly auth login
   ```

3. **Deploy**
   ```bash
   cd D:\Automatic
   fly launch
   # Follow prompts (accept defaults)
   fly deploy
   ```

4. **Get URL**
   ```bash
   fly status
   ```
   Your app will be at: `https://your-app-name.fly.dev`

---

### Option 4: Heroku

**Pros:** Well-established platform
**Cons:** No free tier anymore (requires payment)

Not recommended unless you have a paid account.

---

## Quick Deploy Commands (After Setting Up Git)

### Initial Git Setup
```bash
cd D:\Automatic
git init
git add .
git commit -m "Form testing automation tool"
```

### Connect to GitHub
```bash
# Create repo on github.com first, then:
git remote add origin https://github.com/YOUR-USERNAME/REPO-NAME.git
git push -u origin main
```

---

## After Deployment

### Share with Your Team

Once deployed, share the URL with your team:

**Example URLs:**
- Render: `https://form-testing-automation.onrender.com`
- Railway: `https://form-testing-automation.up.railway.app`
- Fly.io: `https://form-testing-automation.fly.dev`

Anyone can visit this URL and:
1. Enter a testing site URL
2. Configure max pages
3. Run the automation
4. See results in real-time

### Important Notes

⚠️ **Browser Automation Limitations**

Most free hosting services **won't support Puppeteer** (the browser automation) because:
- They run in containerized environments without GUI
- Browser automation requires significant resources

**Solution: Use a specialized service that supports Puppeteer:**

#### Best Option: Railway or Render with Docker

You'll need to add a `Dockerfile`:

```dockerfile
FROM ghcr.io/puppeteer/puppeteer:latest

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

Then deploy with this Dockerfile.

#### Alternative: Browserless.io Integration

For production use with teams, consider:
1. Deploy your Express server to any free host
2. Use Browserless.io API for browser automation (paid but reliable)
3. This separates the UI from the automation

---

## Easiest Solution for Team Access

### Option A: Deploy to a Cloud VM

**DigitalOcean, AWS, Azure, or Google Cloud**
- Create a small VM ($5-10/month)
- Install Node.js
- Run your app
- Keep it running with PM2

```bash
npm install -g pm2
pm2 start server.js
pm2 startup
pm2 save
```

### Option B: Company Server/VPS

If your company has a server:
1. Copy the `D:\Automatic` folder to the server
2. Install Node.js
3. Run `npm install`
4. Run `npm start`
5. Access at `http://server-ip:3000`

---

## Environment Variables

For production, you may want to add:

**Create `.env` file:**
```env
PORT=3000
NODE_ENV=production
MAX_CONCURRENT_TESTS=5
```

**Install dotenv:**
```bash
npm install dotenv
```

**Update server.js:**
```javascript
require('dotenv').config();
```

---

## Security Considerations

⚠️ **Before deploying publicly:**

1. **Add Authentication**
   - Consider adding password protection
   - Use Express middleware for basic auth

2. **Rate Limiting**
   - Prevent abuse with rate limits
   - Limit concurrent tests

3. **Whitelist URLs**
   - Only allow testing on approved domains
   - Prevent misuse of your automation tool

---

## Monitoring

After deployment, monitor your app:

- **Render:** Built-in logs and metrics
- **Railway:** Deployment logs in dashboard
- **Fly.io:** `fly logs` command

---

## Troubleshooting

### "Application Error" or "Cannot GET /"
- Check logs for errors
- Ensure all dependencies are installed
- Verify PORT environment variable

### Puppeteer Not Working
- Use the Dockerfile with Puppeteer support
- Or use a service that supports headless Chrome
- Consider Browserless.io for browser automation

### App Sleeping/Slow Start
- Free tiers often sleep after inactivity
- First request after sleep takes 30-60 seconds
- Use paid tier for always-on service

---

## Need Help?

Check the service-specific documentation:
- Render: https://render.com/docs
- Railway: https://docs.railway.app
- Fly.io: https://fly.io/docs

---

## Recommended Quick Start for Teams

**For internal team use (easiest):**

1. Set up on a company server or VM
2. Use PM2 to keep it running
3. Access via internal IP
4. No need for public deployment

**For external/remote teams:**

1. Use Render with the Puppeteer Dockerfile
2. Takes ~10 minutes to set up
3. Free tier available
4. Share the public URL

Happy Testing! 🚀
