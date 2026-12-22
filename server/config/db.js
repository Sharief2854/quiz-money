const mongoose = require('mongoose');
const { isProduction } = require('./sessionConfig');

const connectDB = async () => {
  try {
    const mongoUri =
      process.env.MONGO_URI ||
      (!isProduction ? 'mongodb://127.0.0.1:27017/competition_portal' : '');

    if (!mongoUri) {
      throw new Error(
        'Missing MONGO_URI environment variable. Set MONGO_URI to your MongoDB Atlas connection string.'
      );
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
