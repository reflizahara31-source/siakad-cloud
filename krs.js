const { Pool } = require('pg');
   const pool = new Pool({
     connectionString: process.env.DATABASE_URL,
     ssl: { rejectUnauthorized: false }
   });
   export default async function handler(req, res) {
     res.setHeader('Access-Control-Allow-Origin', '*');
     res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
     res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
     if (req.method === 'OPTIONS') return res.status(200).end();

     if (req.method === 'GET') {
       try {
         const result = await pool.query('SELECT j.id_jadwal, m.nama_mk, m.sks, d.nama_dosen, j.hari, j.jam_mulai, j.ruangan, j.sisa_kuota FROM jadwal j JOIN matakuliah m ON j.id_mk = m.id_mk LEFT JOIN dosen d ON j.id_dosen = d.id_dosen ORDER BY j.hari, j.jam_mulai');
         return res.status(200).json({ success: true, data: result.rows });
       } catch (err) { return res.status(500).json({ success: false, error: err.message }); }
     }

     if (req.method === 'POST') {
       const { id_mahasiswa, id_jadwal } = req.body;
       try {
         const result = await pool.query('INSERT INTO krs (id_mahasiswa, id_jadwal) VALUES ($1, $2) RETURNING *', [id_mahasiswa, id_jadwal]);
         return res.status(201).json({ success: true, message: 'Berhasil mengontrak KRS!', data: result.rows[0] });
       } catch (err) {
         let msg = err.message;
         if (err.code === '23505') msg = 'Gagal: Anda sudah mengambil jadwal kuliah ini!';
         return res.status(400).json({ success: false, message: msg });
       }
     }
     return res.status(405).json({ message: 'Method Not Allowed' });
   }