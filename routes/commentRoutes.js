import express from 'express';
const router = express.Router({mergeParams: true});
import { createComment, getCommentsByBlogId, deleteComment } from '../controllers/commentController.js';
import { protect } from '../middleware/authMiddlerware.js';

router.get('/:blogId', getCommentsByBlogId);
router.post('/:blogId', protect, createComment);
router.delete('/:_id', protect, deleteComment);

export default router;