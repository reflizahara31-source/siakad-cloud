const { Pool } = require('pg');
   const pool = new Pool({
     connectionString: process.env.DATABASE_URL,
     ssl: { rejectUnauthorized: false }
   });
   export default async function handler(req, res) {
     res.setHeader('Access-Control-Allow-Origin', '*');
     res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
     res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
     if (req.method === 'OPTIONS') return res.status(200).end();

     if (req.method === 'POST') {
       const { id_mk, id_dosen, hari, jam_mulai, jam_selesai, ruangan, kuota } = req.body;
       try {
         const result = await pool.query('INSERT INTO jadwal (id_mk, id_dosen, hari, jam_mulai, jam_selesai, ruangan, kuota, sisa_kuota) VALUES ($1, $2, $3, $4, $5, $6, $7, $7) RETURNING *', [id_mk, id_dosen, hari, jam_mulai, jam_selesai, ruangan, kuota]);
         return res.status(201).json({ success: true, message: 'Jadwal kuliah baru berhasil diterbitkan oleh Admin!', data: result.rows[0] });
       } catch (err) { return res.status(500).json({ success: false, error: err.message }); }
     }
     return res.status(405).json({ message: 'Method Not Allowed' });
   }