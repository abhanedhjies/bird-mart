# ============================================
# Frontend Dockerfile
# Angular Dev Server
# ============================================

FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Expose port
EXPOSE 4200

# Start Angular dev server
CMD ["npm", "start"]
