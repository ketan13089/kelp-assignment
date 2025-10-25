import express from 'express';
import dotenv from 'dotenv';
dotenv.config();

import uploadRoute from './routes/uploadRoute.js';
import {pool} from './config/db.js';

const app = express();
app.use(express.json());

app.use('/api', uploadRoute);


const PORT = process.env.PORT || 5000;

app.listen(PORT, async () =>{

    try{
        await pool.query('SELECT 1');
        console.log('Connected to DB');
    }catch(err){
        console.log('Failed to connect DB:',err.message);
    }

    console.log(`Server is listening to http://localhost:${PORT}`);
});