// server/src/config/db.js
// Establishes a Mongoose connection to MongoDB Atlas.
// Logs success or exits the process on failure so the server never starts in a broken state.

import mongoose from 'mongoose';

export async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅  MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`❌  MongoDB connection failed: ${err.message}`);
    process.exit(1); 
  }
}
