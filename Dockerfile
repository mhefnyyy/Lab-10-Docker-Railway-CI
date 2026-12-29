ARG NODE_VERSION=22.21.0
FROM node:${NODE_VERSION}-alpine

ENV NODE_ENV=production
WORKDIR /usr/src/app

# Copy only the package files first, so Docker reuses the installed
# packages from its cache when just the code changes.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

# Run as the non-root user that the Node image provides
USER node

EXPOSE 5000
CMD ["node", "server.js"]
