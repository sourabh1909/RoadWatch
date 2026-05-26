# Use Node.js LTS slim image
FROM node:18-slim

# Set working directory
WORKDIR /app

# Copy package metadata and install dependencies
COPY package.json ./
RUN npm install --production

# Copy frontend source files and server entrypoint
COPY index.html ./
COPY style.css ./
COPY app.js ./
COPY server.js ./

# Expose Port 3000
EXPOSE 3000

# Start the local node server
CMD ["npm", "start"]
