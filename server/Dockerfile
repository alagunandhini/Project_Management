# Use Node.js as the base image
FROM node:22

# Set the working directory inside the container
WORKDIR /app

# Copy package files first
COPY package*.json ./

# Install project dependencies
RUN npm install

# Copy the backend source code
COPY . .

# Tell Docker that the application uses port 5000
EXPOSE 5000

# Start the Express server
CMD ["node", "src/server.js"]