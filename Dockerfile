# Base image
FROM node:22-alpine AS build

# Set working directory
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --ignore-scripts

# Copy application source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:22-alpine AS prod

WORKDIR /app

# Install production dependencies only
COPY package*.json ./
RUN npm ci --only=production --ignore-scripts

# Copy built assets
COPY --from=build /app/dist ./dist

# Expose port
ENV PORT=4200
EXPOSE 4200

# Start command
CMD ["node", "dist/client/server/server.mjs"]