import express from 'express';
import dotenv from 'dotenv';
dotenv.config();


import { parseCSV } from '../utils/csvParser.js';
import { saveUsersToDB, calculateAgeDistribution } from '../services/userService.js';

const router = express.Router();

router.get('/preview', async (req,res) => {
    try{
        const filepath = process.env.CSV_PATH;
        const users = parseCSV(filepath);
        res.status(200).json(users);

    }catch(err){
        console.log(err);
        res.status(500).json({error:'Internal server error', details: err.message});
    }
});

router.get('/upload', async (req,res) => {
    try{
        const filepath = process.env.CSV_PATH;

        const users = parseCSV(filepath);

        //validate
        const mandatory = ['name.firstName','name.lastName','age'];
        const errors = [];

        users.forEach((u,idx)=>{
            if(!u.name || !u.name.firstName || !u.name.lastName){
                errors.push(`Row ${idx+2}: missing name.firstName or name.lastName`);
            }

            if(!u.age){
                errors.push(`Row ${idx+2}: missing age`);
            }
        });

        if(errors.length >0){
            return res.status(400).json({errors});
        }

        await saveUsersToDB(users);
        const distribution = await calculateAgeDistribution();

        return res.status(200).json({message:'Data uploaded & processed',distribution});

    }catch (err){
        console.error(err);
        return res.status(500).json({error:'Internal server error', details: err.message});
    }
    
});

export default router;