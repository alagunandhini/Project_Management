# Use Node.js as the base image
FROM node:22

# Set the working directory inside the container
WORKDIR /app

# Copy package files first
COPY package*.json ./

# Install frontend dependencies
RUN npm install

# Copy the frontend source code
COPY . .

# Next.js development server uses port 3000
EXPOSE 3000

# Start the Next.js development server
CMD ["npm", "run", "dev"]
