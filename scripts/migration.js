// Migration script to add 'category' field to existing Blog documents with default value 'General'
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Blog from '../models/Blog.js';
dotenv.config();

async function addLikesField() {
  await connectDB();
  try {
    const result = await Blog.updateMany(
      { totalLikes: { $exists: true } },
      { $rename: { "totalLikes": "likeCount" } }
    );
    console.log(`Migration complete. Modified ${result.modifiedCount} documents.`);
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    mongoose.connection.close();
  }
}

addLikesField();
