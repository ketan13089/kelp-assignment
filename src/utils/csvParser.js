import fs from 'fs';

function splitCSVLine(line){
    const fields = [];

    let cur = '';
    let inQuotes = false;

    for(let i=0; i<line.length; i++){
        const char = line[i];

        if(char == '"'){

            if(inQuotes && i+1<line.length && line[i+1] === '"' ){
                cur += '"';
                i++;
            }else{
                inQuotes = !inQuotes;
            }
        }
        else if(char === ',' && !inQuotes){
            fields.push(cur);
            cur = '';
        }
        else{
            cur += char;
        }
    }

    fields.push(cur);
    return fields;
}

export function parseCSV(filepath){
    const raw = fs.readFileSync(filepath, 'utf-8');

    const lines = raw.split(/\r?\n/).filter(l => l.trim().length >0);

    if(lines.length === 0) return [];

    const headLine = lines[0];
    const headers = splitCSVLine(headLine).map(h=>h.trim());

    const records = [];
    for(let i=1; i<lines.length; i++){
        const line = lines[i];
        const values = splitCSVLine(line).map(v => {
            let s = v.trim();

            if(s.startsWith('"') && s.endsWith('"')){
                s = s.slice(1,-1);
            }
            return s;
        });

        while(values.length < headers.length) values.push('');

        const record = {};

        for(let j=0; j<headers.length; j++){
            const header = headers[j];
            const value = values[j];
            
            let parts = header.split('.');
            let cur = record;

            for(let k = 0; k<parts.length; k++){
                const p = parts[k];

                if(k === parts.length -1){
                    cur[p] = value;
                }else{
                    if(cur[p] === undefined || typeof cur[p] !== 'object') cur[p] = {};
                    cur = cur[p];
            }
        }
    }

        records.push(record);
    }

    return records;
}