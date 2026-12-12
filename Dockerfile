FROM node:22-alpine
WORKDIR /app

# Install only production dependencies of the backend
COPY backend/package*.json ./
RUN npm ci --omit=dev

# Copy the backend source code
COPY backend/ .

ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080

CMD ["node", "server.js"]
