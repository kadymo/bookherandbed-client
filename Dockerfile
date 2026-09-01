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
FROM nginx:alpine AS prod

# Copy custom Nginx configuration for Angular routing
COPY default.conf /etc/nginx/conf.d/default.conf

# Copy built static assets
COPY --from=build /app/dist/client/browser /usr/share/nginx/html

# Expose port
EXPOSE 4200

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]