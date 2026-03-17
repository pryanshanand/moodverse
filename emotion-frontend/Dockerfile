# Base image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy application code
COPY . .

# Expose port (Vite default is often 5173, but we might want 3000 as per README)
EXPOSE 3000

# Start command
# Assuming package.json defines npm run dev or equivalent. 
# Better for production local build: `npm run build && npx serve -s dist`
# Using dev server for pure local run, or preview. Let's start the vite dev server bound to 0.0.0.0
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]
