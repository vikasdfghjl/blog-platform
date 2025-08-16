import mongoose from 'mongoose';
import User from './User.js';
import Blog from './Blog.js';

const { Schema, model } = mongoose;

const commentSchema = new Schema({
    content: {
        type: String,
        required: true,
        trim: true
    },
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    blog: {
        type: Schema.Types.ObjectId,
        ref: 'Blog',
        required: true
    }
}, { timestamps: true });

export default model('Comment', commentSchema);