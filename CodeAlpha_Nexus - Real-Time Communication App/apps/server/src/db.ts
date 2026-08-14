import mongoose from 'mongoose';

export async function connectDB(): Promise<void> {
  const uri = process.env['MONGO_URI'];
  if (!uri) {
    throw new Error('MONGO_URI environment variable is required');
  }

  try {
    await mongoose.connect(uri, {
      // Mongoose 8 defaults are sensible — no extra opts needed
    });
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err);
    process.exit(1);
  }

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected — attempting reconnect...');
  });
}
