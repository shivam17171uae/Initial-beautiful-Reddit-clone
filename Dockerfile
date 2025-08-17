# ---- Stage 1: Build the Frontend ----
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# ---- Stage 2: Build the Backend ----
FROM node:18-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm install --production

# ---- Stage 3: Final Production Image ----
FROM node:18-alpine
WORKDIR /app

# Copy backend dependencies and source code
COPY --from=backend-builder /app/backend ./
COPY backend/server.js ./

# Copy the built frontend static files
COPY --from=frontend-builder /app/frontend/dist ./public

# Add a simple Express route to serve the frontend
# We modify server.js on the fly here to keep it simple
RUN sed -i "/app.use(express.json());/a app.use(express.static('public'));\napp.get('*', (req, res) => {\n  res.sendFile('index.html', { root: 'public' });\n});" server.js


EXPOSE 3001
CMD ["node", "server.js"]
