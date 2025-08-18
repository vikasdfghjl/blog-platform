import express from 'express';
import { protect } from '../middleware/authMiddlerware.js';
import {
    createBlog,
    getAllBlogs,
    updateBlog,
    deleteBlog,
    getBlogByUser,
    getBlogById,
    likeBlog
} from '../controllers/blogController.js';
const router = express.Router();

router.get('/', getAllBlogs);
router.get('/myblogs', protect, getBlogByUser);
router.post('/create', protect, createBlog);

router.get('/:_id', getBlogById);
router.post('/like/:_id', protect, likeBlog);
router.put('/update/:_id', protect, updateBlog);
router.delete('/delete/:_id', protect, deleteBlog);

export default router;