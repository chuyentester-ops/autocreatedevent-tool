# Use Puppeteer base image with Chrome pre-installed
FROM ghcr.io/puppeteer/puppeteer:21.0.0

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies as root
USER root
RUN npm ci --only=production

# Copy application files
COPY . .

# Create output directory
RUN mkdir -p output && chown -R pptruser:pptruser /app

# Switch to non-root user
USER pptruser

# Expose port
EXPOSE 3000

# Start the application
CMD ["npm", "start"]
