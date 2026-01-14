# Form Testing Automation Tool

Automatically navigate your website, fill forms with random data, and test event tracking.

## Features

- 🌐 **Web Interface** - Simple browser-based UI to enter testing URLs
- 🤖 **Automatic Form Detection** - Finds forms in both main pages and iframes
- 📝 **Random Data Generation** - Each run uses unique business emails and contact info
- 🔄 **Redirect Handling** - Automatically returns to testing site after external redirects
- 📊 **Real-time Progress** - Watch the automation in action
- ☁️ **Cloud Ready** - Deploy to share with your entire team

## Quick Start

### 1. Start the Web Interface

```bash
npm start
```

The server will start at: **http://localhost:3000**

### 2. Open in Browser

Navigate to `http://localhost:3000` in your web browser.

### 3. Configure & Run

- **Testing Site URL**: Enter the URL you want to test (e.g., https://ctest.hostedstaging3.com/)
- **Maximum Pages**: How many pages to visit (1-50)
- **Headless Mode**: Check to run without showing the browser window

Click "Start Testing" and watch it work!

## Command Line Usage

You can also run the automation directly from command line:

```bash
# Basic usage (default settings)
node test-site-navigation.js

# Specify URL
node test-site-navigation.js https://example.com

# Specify URL and max pages
node test-site-navigation.js https://example.com 20

# Specify URL, max pages, and headless mode
node test-site-navigation.js https://example.com 20 true
```

## What It Does

1. **Navigates your site** - Visits the homepage and discovers internal links
2. **Finds forms** - Detects forms in regular pages and iframes (HubSpot, Marketo, etc.)
3. **Fills with random data** - Each form gets unique:
   - First & Last Names
   - Business Email (firstname.lastname@domain.com)
   - Company Name
   - Phone Number
   - Address, City, Zip Code
   - Custom Messages
4. **Submits forms** - Triggers your event tracking
5. **Handles redirects** - Returns to testing site if redirected externally
6. **Repeats** - Continues until max pages reached

## Random Data Examples

Each run generates fresh data:

- Michael Johnson <michael.johnson@enterprise.com> from TechVision Inc
- Sarah Williams <sarah.williams@solutions.com> from Digital Dynamics
- Robert Garcia <robert.garcia@business.com> from Global Solutions

## Files

- `server.js` - Web server for the UI
- `public/index.html` - Web interface
- `test-site-navigation.js` - Main automation script
- `output/` - Test run output logs

## Deploy for Team Access

Want your entire team to use this tool? Deploy it to the cloud!

**Quick Deploy (5 minutes):**
See `QUICK_DEPLOY.md` for step-by-step instructions to deploy on:
- Render (free, recommended)
- Railway (free alternative)
- Company server (best for Puppeteer)

**Full Deployment Guide:**
See `DEPLOYMENT.md` for detailed deployment options and configurations.

Once deployed, share the URL with your team and they can test any website!

## Stopping the Server

Press `Ctrl+C` in the terminal where the server is running.

## Requirements

- Node.js (v14 or higher)
- Chrome/Chromium (installed automatically with Puppeteer)

## Supported Form Types

- ✅ Regular HTML forms
- ✅ HubSpot forms (in iframes)
- ✅ Marketo forms
- ✅ Pardot forms
- ✅ Gravity Forms
- ✅ Contact Form 7
- ✅ Fluent Forms
- ✅ Custom forms

## Tips

- Run in **visible mode** (headless unchecked) to watch it work
- Use **headless mode** for faster, background execution
- Check the **output** section for detailed logs
- Each test creates a new output file in the `output/` folder

Happy Testing! 🚀
