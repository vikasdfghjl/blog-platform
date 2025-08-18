import Blog from "../models/Blog.js";
import User from "../models/User.js";
import Like from "../models/Like.js";
import redisClient from "../config/redisClient.js";
import asyncHandler from "express-async-handler";

const DEFAULT_EXPIRATION = 3600; // 1 HOUR

// @desc Create a new blog
// @route POST /api/blogs
// @access Private
export const createBlog = asyncHandler(async (req, res) => {
    const userExists = await User.findById(req.user._id);
    if (userExists) {
        const blog = new Blog({
            author: req.user._id,
            title: req.body.title,
            content: req.body.content,
            category: req.body.category,
        });
        await blog.save();
        res.status(201).json({
            success: true,
            message: "Blog created successfully",
            Blog: blog,
        });
    } else {
        res.status(404).json({
            success: false,
            message: "Login Required !",
        });
    }
});

// @desc Get all blogs
// @route GET /api/blogs
// @access Public
export const getAllBlogs = asyncHandler(async (req, res) => {
    // 1. Check Redis cache first
    const cachedKey = `blogs:${JSON.stringify(req.query)}`; // Dynamic cache key based on query

    const cachedBlogs = await redisClient.get(cachedKey);
    if (cachedBlogs) {
        console.log("CACHE HIT!");

        // If we have data, parse the complete object and send it. Nothing else to do.
        return res.status(200).json(JSON.parse(cachedBlogs));
    }

    console.log("CACHE MISS!");

    const queryObject = {};

    if (req.query.author) {
        queryObject.user = req.query.author; //Note: Schema Field is 'user'
    }

    if (req.query.category) {
        queryObject.category = req.query.category;
    }

    let query = Blog.find(queryObject);
    if (req.query.sort) {
        const sortBy = req.query.sort.split(",").join(" ");
        query = query.sort(sortBy);
    } else {
        query = query.sort("-createdAt");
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
            message: "No blogs found",
        });
    } else {
        const response = {
            success: true,
            count: blogs.length,
            totalPages: Math.ceil(totalBlogs / limit),
            currentPage: page,
            blogs: blogs,
        };

        await redisClient.set(cachedKey, JSON.stringify(response), {
            EX: DEFAULT_EXPIRATION,
        });

        res.status(200).json(response);
    }

    console.log(blogs);
});

// @desc Get blogs by user
// @route GET /api/blogs/user
// @access Private
export const getBlogByUser = asyncHandler(async (req, res) => {
    const userID = req.user._id; // it returns object ID
    const cachedKey = `userBlogs:${userID}`;

    // 1. Check Redis cache first
    const cachedBlogs = await redisClient.get(cachedKey);
    if (cachedBlogs) {
        console.log("CACHE HIT!");
        return res.status(200).json(JSON.parse(cachedBlogs));
    }

    console.log("CACHE MISS!");

    if (userID) {
        const blog = await Blog.find({ author: userID });
        const response = {
            success: true,
            blog: blog,
        }
        await redisClient.set(cachedKey, JSON.stringify(response), {
            EX: DEFAULT_EXPIRATION,
        });
        res.status(200).json(response);
    } else {
        res.status(404).json({
            success: false,
            message: "Login Required !",
        });
    }
});

// @desc Get blog by ID
// @route GET /api/blogs/:id
// @access Public

export const getBlogById = asyncHandler(async (req, res) => {
    const blogId = req.params._id;
    const cachedKey = `blog:{blogId}`;

    // 1. Check Redis cache first

    const cachedBlog = await redisClient.get(cachedKey);
    if (cachedBlog) {
        console.log("CACHE HIT!");
        return res.status(200).json({
            success: true,
            blog: JSON.parse(cachedBlog),
        });
    }

    console.log("CACHE MISS!");

    // 2. If not in cache, query the database

    const blog = await Blog.findById(blogId).populate("author", "username email");
    if (!blog) {
        res.status(404).json({
            success: false,
            message: "Blog not Found !",
        });
    } else {
        await redisClient.set(cachedKey, JSON.stringify(blog), {
            EX: DEFAULT_EXPIRATION,
        });
        res.status(200).json({
            success: true,
            blog: blog,
        });
    }
});

// @desc Update a blog
// @route PUT /api/blogs/:id
// @access Private
export const updateBlog = asyncHandler(async (req, res) => {
    const userID = req.user._id; // it returns object ID
    const blogId = req.params._id;
    const updateData = req.body;
    console.log(userID.toString());
    const updatedBlog = await Blog.findOneAndUpdate(
        { _id: blogId, author: userID },
        updateData,
        { new: true, runValidators: true }
    );
    if (updatedBlog) {
        // CACHE INVALIDATION
        // After updating the blog, we need to clear the stale entry from Redis (otherwise we might serve stale/old data)
        await redisClient.del(`blog:${blogId}`);
        res.status(200).json({
            success: true,
            message: "Blog updated successfully",
            Blog: updatedBlog,
        });
    } else {
        res.status(404).json({
            success: false,
            message: "Blog not Found !",
        });
    }
});

// @desc Delete a blog
// @route DELETE /api/blogs/:id
// @access Private
export const deleteBlog = asyncHandler(async (req, res) => {
    const userId = req.user._id; // it returns object ID
    const deletedBlog = await Blog.findOneAndDelete({
        _id: req.params._id,
        author: userId,
    });
    if (deletedBlog) {
        await redisClient.del(`blog:${req.params._id}`); // Clear the stale/old cache for this blog
        res.status(200).json({
            success: true,
            message: "Blog deleted successfully",
            Blog: deletedBlog,
        });
    } else {
        res.status(404).json({
            success: false,
            message: "Blog not Found !",
        });
    }
});

// @desc Like or unlike a blog
// @route POST /api/blogs/:id/like
// @access Private
export const likeBlog = asyncHandler(async (req, res) => {
    const userId = req.user._id; // it returns object ID
    const blogId = req.params._id;
    if (!blogId) {
        return res.status(400).json({
            success: false,
            message: "Blog ID is required",
        });
    }
    const like = await Like.findOne({ user: userId, blog: blogId });
    if (like) {
        await Like.deleteOne({ user: userId, blog: blogId });
        const likeCount = await Blog.findByIdAndUpdate(
            blogId,
            { $inc: { likeCount: -1 } },
            { new: true }
        );
        return res.status(200).json({
            success: true,
            message: "Blog un-liked successfully",
            likeCount: likeCount.likeCount,
        });
    } else {
        await Like.create({ user: userId, blog: blogId });
        const updatedBlog = await Blog.findByIdAndUpdate(
            blogId,
            { $inc: { likeCount: 1 } },
            { new: true }
        );
        if (!updatedBlog) {
            return res.status(500).json({
                success: false,
                message: "Failed to like blog",
            });
        } else {
            return res.status(200).json({
                success: true,
                message: "Blog liked successfully",
                likeCount: updatedBlog.likeCount,
            });
        }
    }
});
