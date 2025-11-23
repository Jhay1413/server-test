import express, { Request, Response, NextFunction } from 'express';
import { MongoClient, Db } from 'mongodb';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
const app = express();
// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json());




// Configuration
const MONGO_URI = process.env.MONGO_URI || '';
const DB_NAME = process.env.DB_NAME || 'Aruarose';
const COLLECTION_NAME = process.env.COLLECTION_NAME || 'license_key';
const PORT = process.env.PORT || 3000;

let db: Db;

// Connect to MongoDB
const connectDB = async () => {
  try {
    const client = await MongoClient.connect(MONGO_URI);
    db = client.db(DB_NAME);
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Validate license key endpoint
app.post('/validate', async (req: Request, res: Response) => {
  try {
    const { license_key, ip } = req.body;

    if (!license_key || !ip) {
      return res.status(400).json({
        valid: false,
        message: 'Missing license_key or ip'
      });
    }

    const collection = db.collection(COLLECTION_NAME);

    // Find license key
    const result = await collection.findOne({
      license_key: license_key,
      status: 'active'
    });

    if (!result) {
      return res.json({
        valid: false,
        message: 'Invalid or inactive license key'
      });
    }

    // Check IP restriction
    const registeredIp = result.registered_ip;

    if (registeredIp) {
      // IP already registered - must match
      if (registeredIp !== ip) {
        return res.json({
          valid: false,
          message: 'License key is registered to another IP'
        });
      }
    } else {
      // First time use - register this IP
      await collection.updateOne(
        { license_key: license_key },
        {
          $set: {
            registered_ip: ip,
            first_activated: new Date()
          }
        }
      );
    }

    // Check expiration
    if (result.expiry_date) {
      const expiryDate = new Date(result.expiry_date);
      if (expiryDate < new Date()) {
        return res.json({
          valid: false,
          message: 'License key has expired'
        });
      }
    }

    res.json({
      valid: true,
      message: 'Valid license key',
      customer: result.customer_name || 'N/A'
    });

  } catch (error) {
    console.error('Validation error:', error);
    res.status(500).json({
      valid: false,
      message: 'Server error'
    });
  }
});

// Start server
const startServer = async () => {
  await connectDB();
  
  app.listen(PORT, () => {
    console.log('🚀 License Validation API Server');
    console.log('='.repeat(50));
    console.log(`Server running on port ${PORT}`);
    console.log(`Database: ${DB_NAME}`);
    console.log(`Collection: ${COLLECTION_NAME}`);
    console.log('\nEndpoints:');
    console.log(`  GET  http://localhost:${PORT}/health`);
    console.log(`  POST http://localhost:${PORT}/validate`);
    console.log('='.repeat(50));
  });
};

startServer();
