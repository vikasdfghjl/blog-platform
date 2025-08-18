import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    blog: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Blog',
        required: true
    }
}, {
    timestamps: true
});

// Ensure a user can like a blog only once
likeSchema.index({ user: 1, blog: 1 }, { unique: true });

const Like = mongoose.model('Like', likeSchema);
export default Like;