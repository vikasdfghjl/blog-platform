import Blog from '../models/Blog.js';
import User from '../models/User.js';
import Like from '../models/Like.js';
import asyncHandler from 'express-async-handler';

export const createBlog = asyncHandler(async (req, res) => {
    const userExists = await User.findById(req.user._id);
    if (userExists) {
        const blog = new Blog(
            {
                author: req.user._id,
                title: req.body.title,
                content: req.body.content,
                category: req.body.category
            });
        await blog.save();
        res.status(201).json({
            success: true,
            message: "Blog created successfully",
            Blog: blog
        });
    } else {
        res.status(404).json({
            success: false,
            message: "Login Required !"
        });
    }
});

export const getAllBlogs = asyncHandler(async (req, res) => {
    const queryObject = {};

    if (req.query.author) {
        queryObject.user = req.query.author; //Note: Schema Field is 'user'
    }

    if (req.query.category) {
        queryObject.category = req.query.category;
    }

    let query = Blog.find(queryObject);

    if (req.query.sort) {
        const sortBy = req.query.sort.split(',').join(' ');
        query = query.sort(sortBy);
    } else {
        query = query.sort('-createdAt');
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    query = query.skip(skip).limit(limit);

    const blogs = await query;
    const totalBlogs = await Blog.countDocuments(queryObject);

    if (!blogs || blogs.length === 0) {
        return res.status(404).json({
            success: false,
            message: "No blogs found"
        });
    } else {
        res.status(200).json({
            success: true,
            count: blogs.length,
            totalPages: Math.ceil(totalBlogs / limit),
            currentPage: page,
            blogs: blogs
        });
    }
    console.log(blogs);
})

export const getBlogByUser = asyncHandler(async (req, res) => {
    const userID = req.user._id; // it returns object ID
    console.log(userID.toString());
    if (userID) {
        const blog = await Blog.find({ author: userID });
        res.status(200).json({
            success: true,
            blog: blog
        });
    } else {
        res.status(404).json({
            success: false,
            message: "Login Required !"
        });
    }
})


export const getBlogById = asyncHandler(async (req, res) => {
    const blog = await Blog.findById(req.params._id).populate('author', 'username email');
    if (blog) {
        res.status(200).json({
            success: true,
            blog: blog
        });
    } else {
        res.status(404).json({
            success: false,
            message: "Blog not Found !"
        });
    }
})

export const updateBlog = asyncHandler(async (req, res) => {
    const userID = req.user._id; // it returns object ID
    const updateData = req.body;
    console.log(userID.toString());
    const updatedBlog = await Blog.findOneAndUpdate({ _id: req.params._id, author: userID }, updateData, { new: true, runValidators: true });
    if (updatedBlog) {
        res.status(200).json({
            success: true,
            message: "Blog updated successfully",
            Blog: updatedBlog
        });
    } else {
        res.status(404).json({
            success: false,
            message: "Blog not Found !"
        });
    }
});

export const deleteBlog = asyncHandler(async (req, res) => {
    const userId = req.user._id; // it returns object ID
    const deletedBlog = await Blog.findOneAndDelete({ _id: req.params._id, author: userId });
    if (deletedBlog) {
        res.status(200).json({
            success: true,
            message: "Blog deleted successfully",
            Blog: deletedBlog
        });
    }
    else {
        res.status(404).json({
            success: false,
            message: "Blog not Found !"
        });
    }
});

export const likeBlog = asyncHandler(async (req, res) => {
    const userId = req.user._id; // it returns object ID
    const blogId = req.params._id;
    if (!blogId) {
        return res.status(400).json({
            success: false,
            message: "Blog ID is required"
        });
    }
    const like = await Like.findOne({ user: userId, blog: blogId });
    if (like) {
        await Like.deleteOne({ user: userId, blog: blogId });
        const likeCount = await Blog.findByIdAndUpdate(blogId, { $inc: { likeCount: -1 } }, { new: true });
        return res.status(200).json({
            success: true,
            message: "Blog un-liked successfully",
            likeCount: likeCount.likeCount
        });
    } else {
        await Like.create({ user: userId, blog: blogId });
        const updatedBlog = await Blog.findByIdAndUpdate(blogId, { $inc: { likeCount: 1 } }, { new: true });
        if (!updatedBlog) {
            return res.status(500).json({
                success: false,
                message: "Failed to like blog"
            });
        } else {
            return res.status(200).json({
                success: true,
                message: "Blog liked successfully",
                likeCount: updatedBlog.likeCount
            });
        }

    }

});
