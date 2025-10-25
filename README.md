# CSV to JSON converter API

## Overview
Converts CSV rows (with nested dot-notation headers) into JSON objects and stores them in PostgreSQL.
Calculates age-group distribution and prints it in console.

## API preview
sample screenshot of API response:

![API preview](./assets/WhatsApp%20Image%202025-10-25%20at%2019.36.41_47ebd222.jpg)

## API upload
sample screenshot of API response:

![API upload](./assets/Screenshot%202025-10-25%20193900.png)

## Setup
1. Install Node.js and PostgreSQL.
2. Copy `.env.example` to `.env` and fill values.
3. Create DB and run `sql/create_table.sql`.
4. Place CSV at path set in `CSV_PATH`.
5. `npm install`
6. `npm start`
7. `curl http://localhost:5000/api/upload`