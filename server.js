import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import userRoutes from './routes/userRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import cors from 'cors';
dotenv.config();

const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());
connectDB();

app.use(cors({ origin: 'http://localhost:8080' }));

app.get('/', (req, res) => {
    res.send('API is running...');
})

app.use('/api/users', userRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/comments', commentRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


