const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blockchain_db';
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`Primary MongoDB connection failed (${error.message}). Trying local fallback...`);
    try {
      const conn = await mongoose.connect('mongodb://127.0.0.1:27017/blockchain_db');
      console.log(`Local MongoDB Connected: ${conn.connection.host}`);
    } catch (localErr) {
      console.error(`⚠️ Error connecting to MongoDB: ${localErr.message}`);
      console.warn(`⚠️ Warning: Server is running without a active MongoDB connection. Start your local MongoDB server ('mongod' or 'brew services start mongodb-community') or update MONGO_URI in .env.`);
    }
  }
};

module.exports = connectDB;

