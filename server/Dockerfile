# Production Dockerfile for CareerPulse AI Express Backend
FROM node:20-alpine

# Set working directory inside container
WORKDIR /app

# Set production environment
ENV NODE_ENV=production
ENV PORT=5000

# Copy package descriptors first to optimize Docker layer caching
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy server application source code
COPY . .

# Expose backend service port
EXPOSE 5000

# Start Express server
CMD ["node", "src/server.js"]
