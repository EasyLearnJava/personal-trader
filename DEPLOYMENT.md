# Deployment Guide

This guide covers deploying your real-time trading chart application to various platforms.

## Vercel (Recommended)

Vercel is the easiest way to deploy Vite applications with zero configuration.

### Steps:

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
npm run build
vercel --prod
```

Or connect your GitHub repository to Vercel for automatic deployments.

### Configuration

Create `vercel.json` in the root:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

## Netlify

### Steps:

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Build and deploy:
```bash
npm run build
netlify deploy --prod --dir=dist
```

### Configuration

Create `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## AWS S3 + CloudFront

### Steps:

1. Build the application:
```bash
npm run build
```

2. Upload to S3:
```bash
aws s3 sync dist/ s3://your-bucket-name --delete
```

3. Configure CloudFront distribution pointing to the S3 bucket

4. Set up custom error pages to redirect to `index.html` for SPA routing

## Docker

### Dockerfile

```dockerfile
# Build stage
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Enable gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

### Build and run:

```bash
docker build -t trading-chart .
docker run -p 8080:80 trading-chart
```

## Mobile Deployment

### Progressive Web App (PWA)

To make the app installable on mobile devices, add a manifest and service worker:

1. Create `public/manifest.json`:
```json
{
  "name": "Real-Time Trading Chart",
  "short_name": "Trading Chart",
  "description": "Real-time stock market data visualization",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0a0a0a",
  "theme_color": "#00ff88",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

2. Add to `index.html`:
```html
<link rel="manifest" href="/manifest.json">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
```

### React Native (Future)

For a native mobile app, consider:
- React Native with WebSocket support
- Expo for easier development
- Native chart libraries like react-native-charts-wrapper

## Environment Variables

For production deployments, consider moving the API key to environment variables:

1. Create `.env.production`:
```
VITE_MASSIVE_API_KEY=your_api_key_here
VITE_WS_URL=wss://socket.massive.com/stocks
```

2. Update `src/services/websocket.js`:
```javascript
const API_KEY = import.meta.env.VITE_MASSIVE_API_KEY;
const WS_URL_REALTIME = import.meta.env.VITE_WS_URL;
```

## Performance Optimization

### Build Optimization

1. Enable compression in your server
2. Use CDN for static assets
3. Enable HTTP/2
4. Implement caching headers

### Code Splitting

Vite automatically handles code splitting, but you can optimize further:

```javascript
// Lazy load components
const TradingChart = lazy(() => import('./components/TradingChart'));
```

## Monitoring

Consider adding:
- Error tracking (Sentry)
- Analytics (Google Analytics, Plausible)
- Performance monitoring (Web Vitals)
- WebSocket connection monitoring

## Security

1. Use HTTPS in production
2. Implement rate limiting
3. Validate all user inputs
4. Keep dependencies updated
5. Use environment variables for sensitive data
6. Implement Content Security Policy (CSP)

## Scaling

For high-traffic applications:
- Use a CDN for static assets
- Implement WebSocket connection pooling
- Consider server-side rendering (SSR) for initial load
- Use Redis for caching
- Implement load balancing

## Cost Optimization

- Vercel/Netlify: Free tier available, pay for bandwidth
- AWS: Use S3 + CloudFront for cost-effective hosting
- Consider data usage from WebSocket connections
- Implement data throttling for mobile users

## Testing Before Deployment

```bash
# Build and preview
npm run build
npm run preview

# Test on mobile devices
# Use ngrok or similar to expose local server
npx ngrok http 5173
```

## Continuous Deployment

Set up CI/CD with GitHub Actions:

```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

