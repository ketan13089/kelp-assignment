import {pool} from '../config/db.js';

function fullNameFromNameObj(nameObj){
    const first = (nameObj && nameObj.first) ? nameObj.first : '';
    const last = (nameObj && nameObj.last) ? nameObj.last : '';

    return `${first} ${last}`.trim();
}


export async function saveUsersToDB(users,batchSize = Number(process.env.BATCH_SIZE) || 500){

    if(!users || users.length ===0) return;

    //batch insert for performance
    const client = await pool.connect();

    try{
        for(let i=0; i<users.length; i+= batchSize){
            const chunk = users.slice(i, i+batchSize);
            await client.query('BEGIN');

            const values = [];
            const placeholders = [];
            let paramIdx = 1;

            chunk.forEach(u =>{
                const nameObj = u.name || {};
                const fullName = fullNameFromNameObj(nameObj);

                const age = u.age != undefined && u.age !== '' ? parseInt(u.age,10) : null;
                const address = u.address && Object.keys(u.address).length ? u.address : null;

                //additional info
                const additional = {...u};
                delete additional.name;
                delete additional.age;
                delete additional.address;
                
                values.push(fullName, age, address ? JSON.stringify(address) : null, JSON.stringify(additional));

                placeholders.push(`($${paramIdx++}, $${paramIdx++}, $${paramIdx++}, $${paramIdx++})`);

            });

            const sql = `INSERT INTO public.users (name,age,address,additional_info)
            VALUES ${placeholders.join(',')}`;

            await client.query(sql,values);
            await client.query('COMMIT');
        }
    }catch(err){
        await client.query('ROLLBACK');
        throw err;
    }finally{
        client.release();
    
    }
}


export async function calculateAgeDistribution(){
    const res = await pool.query('SELECT age FROM public.users WHERE age IS NOT NULL');

    const ages = res.rows.map(r => r.age).filter(a =>typeof a === 'number');

    const groups = {
        '<20' : 0,
        '20-40' : 0,
        '40-60' : 0,
        '>60' :0 
    };

    ages.forEach(age => {
        if (age < 20) groups['<20']++;
        else if (age <= 40) groups['20-40']++;
        else if (age <= 60) groups['40-60']++;
        else groups['>60']++;
    });

    const total = ages.length || 1;
    console.log('Age group distribution:');
    for(const[label,count] of Object.entries(groups)){
        const pct = ((count/total)*100).toFixed(2);
        console.log(`${label.padEnd(6)} : ${count.toString().padStart(3)} (${pct}%)`);
    }
    return groups;
}