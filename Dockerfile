FROM node:20-alpine
WORKDIR /app

# Install pnpm
RUN npm install -g pnpm@10

# Copy workspace configuration
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmr[c] ./

# Copy all workspace packages
COPY apps ./apps
COPY packages ./packages
COPY core ./core
COPY extensions ./extensions

# Copy configuration files
COPY nx.json tsconfig.base.json tsconfig.json ./
COPY eslint.config.mjs jest.preset.js jest.config.ts commitlint.config.js ./
COPY .prettierrc .prettierignore ./

# Use placeholders that will be replaced at runtime with Kubernetes env vars
ENV NEXT_PUBLIC_API_BASE_URL=__NEXT_PUBLIC_API_BASE_URL__
ENV NEXT_PUBLIC_BRAND=__NEXT_PUBLIC_BRAND__
ENV NEXT_PUBLIC_ENABLE_BRAND_SWITCHER=__NEXT_PUBLIC_ENABLE_BRAND_SWITCHER__
ENV NEXT_PUBLIC_BANNER_URL=__NEXT_PUBLIC_BANNER_URL__

# Create .env with placeholders BEFORE build
RUN echo "NEXT_PUBLIC_BRAND=__NEXT_PUBLIC_BRAND__" > apps/cash-management/.env && \
    echo "NEXT_PUBLIC_API_BASE_URL=__NEXT_PUBLIC_API_BASE_URL__" >> apps/cash-management/.env && \
    echo "NEXT_PUBLIC_ENABLE_BRAND_SWITCHER=__NEXT_PUBLIC_ENABLE_BRAND_SWITCHER__" >> apps/cash-management/.env && \
    echo "NEXT_PUBLIC_BANNER_URL=__NEXT_PUBLIC_BANNER_URL__" >> apps/cash-management/.env

# Install dependencies
RUN pnpm install --frozen-lockfile

# Set Nx daemon to false for Docker builds (more predictable)
ENV NX_DAEMON=false

# Build using explicit Nx command from root
RUN pnpm build --verbose

# Copy static files and .env to standalone, create non-root user
RUN cp -r apps/cash-management/public apps/cash-management/.next/standalone/apps/cash-management/public || true && \
    cp -r apps/cash-management/.next/static apps/cash-management/.next/standalone/apps/cash-management/.next/static && \
    cp apps/cash-management/.env apps/cash-management/.next/standalone/apps/cash-management/.env && \
    addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs && \
    chown -R nextjs:nodejs /app/apps/cash-management/.next && \
    chmod -R u+w /app/apps/cash-management/.next && \
    chmod 777 /app/apps/cash-management/.next/standalone/apps/cash-management/.env

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Switch to non-root user
USER nextjs

# Expose port
EXPOSE 3000

# Replace placeholders with runtime env vars from Kubernetes, then start server
CMD sed -i "s|__NEXT_PUBLIC_BRAND__|${NEXT_PUBLIC_BRAND:-bbog}|g; \
            s|__NEXT_PUBLIC_API_BASE_URL__|${NEXT_PUBLIC_API_BASE_URL:-/api}|g; \
            s|__NEXT_PUBLIC_ENABLE_BRAND_SWITCHER__|${NEXT_PUBLIC_ENABLE_BRAND_SWITCHER:-false}|g; \
            s|__NEXT_PUBLIC_BANNER_URL__|${NEXT_PUBLIC_BANNER_URL:-}|g" \
            /app/apps/cash-management/.next/standalone/apps/cash-management/.env && \
    find /app/apps/cash-management/.next/standalone -name "*.js" -exec sed -i \
            "s|__NEXT_PUBLIC_BRAND__|${NEXT_PUBLIC_BRAND:-bbog}|g; \
             s|__NEXT_PUBLIC_API_BASE_URL__|${NEXT_PUBLIC_API_BASE_URL:-/api}|g; \
             s|__NEXT_PUBLIC_ENABLE_BRAND_SWITCHER__|${NEXT_PUBLIC_ENABLE_BRAND_SWITCHER:-false}|g; \
             s|__NEXT_PUBLIC_BANNER_URL__|${NEXT_PUBLIC_BANNER_URL:-}|g" {} + && \
    node /app/apps/cash-management/.next/standalone/apps/cash-management/server.js