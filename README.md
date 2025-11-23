# License Server

Express TypeScript API for validating ROSE Manager license keys.

## Setup

1. Make sure `.env` file is in the parent directory with MongoDB credentials:
```env
MONGO_URI=mongodb+srv://...
DB_NAME=Aruarose
COLLECTION_NAME=license_key
API_SECRET=your-secret-key-here
PORT=3000
```

2. Install dependencies:
```bash
npm install
```

3. Run in development mode:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
npm start
```

## API Endpoints

### Health Check
```
GET /health
```

### Validate License
```
POST /validate
Headers: 
  X-API-Secret: your-secret-key-here
Body:
{
  "license_key": "ROSE-XXXX-XXXX-XXXX",
  "ip": "123.45.67.89"
}
```

Response:
```json
{
  "valid": true,
  "message": "Valid license key",
  "customer": "Customer Name"
}
```

## Deploy

Deploy this server to:
- Heroku
- Vercel
- Railway
- AWS/DigitalOcean
- Any Node.js hosting

Make sure to set environment variables on your hosting platform.
