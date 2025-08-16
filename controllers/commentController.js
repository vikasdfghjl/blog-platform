import Comment from "../models/Comment.js";
import asyncHandler from "express-async-handler";
import Blog from "../models/Blog.js";
import User from "../models/User.js";

export const createComment = asyncHandler(async (req, res) => {
    const userId = req.user._id; // it returns object ID    
    const blogId = req.params.blogId;
    const blogExists = await Blog.findById(blogId);
    if (!userId || !blogExists) {
        return res.status(404).json({
            success: false,
            message: "User not found or Blog does not exist"
        });
    }
    else if (blogExists) {
        const comment = new Comment({
            author: userId,
            blog: blogId,
            content: req.body.content
        });
        await comment.save();
        res.status(201).json({
            success: true,
            data: comment
        });
    } else {
        res.status(400).json({
            success: false,
            message: "Failed to create comment, check if Blog Exists"
        });
    }
});

export const getCommentsByBlogId = asyncHandler(async (req, res) => {
    // const userId = req.user._id; not needed this, as It will be a public route, anyone can read
    const blogId = req.params.blogId; // Assuming blogID is passed in the request params
    const blogExists = await Blog.findById(blogId)
    if (!blogExists) {
        return res.status(404).json({
            success: false,
            message: "User not found or Blog does not exist"
        });
    } else {
        const comments = await Comment.find({ blog: blogId }).populate('author', 'username email');
        if (!comments) {
            res.status(404).json({
                success: false,
                message: "No Comments Found"
            });
        } else if (comments.length === 0) {
            res.status(200).json({
                success: true,
                message: "0 comments"
            });
        } else {
            res.status(200).json({
                success: true,
                data: comments
            });
        }
    }
})

export const deleteComment = asyncHandler(async (req, res) => {
    const userId = req.user._id;
    const commentId = req.params._id;
    const userExists = await Comment.findOne({ _id: commentId, user: userId });

    console.log("User ID:", userId); //confirming
    console.log("User Exists:", userExists.user); //confirming

    if (userId.toString() === userExists.user.toString()) {
        const comment = await Comment.findByIdAndDelete(commentId);
        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        } else {
            res.status(200).json({
                success: true,
                message: "Comment deleted successfully",
                data: comment
            });
        }
    }
});
