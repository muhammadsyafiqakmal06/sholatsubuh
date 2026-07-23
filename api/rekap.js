import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

export default async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

    const { tanggal } = req.query;

    // Ambil rekap hari ini
    const { data: dataHarian } = await supabase
        .from('polling_harian')
        .select('*')
        .eq('tanggal', tanggal)
        .single();

    // Ambil rekap bulan ini menggunakan LIKE (misal '2026-07-%')
    const bulanIni = tanggal.substring(0, 7); 
    const { data: dataBulanan } = await supabase
        .from('polling_harian')
        .select('sudah, tidak')
        .like('tanggal', `${bulanIni}%`);

    let totalSudahBulan = 0;
    let totalTidakBulan = 0;

    if (dataBulanan) {
        dataBulanan.forEach(row => {
            totalSudahBulan += row.sudah;
            totalTidakBulan += row.tidak;
        });
    }

    res.status(200).json({
        hariIni: dataHarian || { sudah: 0, tidak: 0 },
        bulanIni: { sudah: totalSudahBulan, tidak: totalTidakBulan }
    });
}