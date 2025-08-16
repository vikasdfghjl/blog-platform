import User from '../models/User.js';
import asyncHandler from 'express-async-handler';
import jwt from 'jsonwebtoken';


const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
};

export const RegisterUser = asyncHandler(async (req,res) => {
    const {username, email, password} = req.body;
    const userExists = await User.findOne({ email: email });
    if(userExists){
        res.status(400).json({
            success: false,
            message: 'User already exists'
        });
        console.log('User already exists:', email);

    }else{
        const user = await User.create({username, email, password});
        res.status(201).json({
            success: true,
            data: user,
            token: generateToken(user._id)
        });
        console.log('User registered:', user);
    }

})

export const LoginUser = asyncHandler(async(req,res) => {
    const userExists = await User.findOne({ email: req.body.email });
    if(!userExists){
        res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }else{
        if(userExists && await userExists.matchPassword(req.body.password)){
            res.status(200).json({
                success: true,
                data: userExists,
                token: generateToken(userExists._id)
            });
        }else{
            res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
    }
})

export const userProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
        res.status(200).json({
            success: true,
            data: user
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }
});
