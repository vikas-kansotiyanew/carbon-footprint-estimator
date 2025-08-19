FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including dev dependencies for build)
RUN npm ci

# Copy source code
COPY . .

# Build the TypeScript to JavaScript
RUN npm run build

# Prune dev dependencies for production
RUN npm prune --production

# Expose port
EXPOSE 3000

# Start the application using the built JavaScript
CMD ["node", "dist/app.js"]