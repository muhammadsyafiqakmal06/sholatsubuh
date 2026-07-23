import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { type, tanggal } = req.body;

    // Tarik data hari ini
    let { data } = await supabase.from('polling_harian').select('*').eq('tanggal', tanggal).single();
    
    // Logika Upsert (Update jika ada, Insert jika belum)
    let sudah = data ? data.sudah : 0;
    let tidak = data ? data.tidak : 0;

    if (type === 'yes') sudah++;
    if (type === 'no') tidak++;

    const { error } = await supabase
        .from('polling_harian')
        .upsert({ tanggal, sudah, tidak });

    if (error) return res.status(500).json({ error: error.message });
    
    res.status(200).json({ message: 'Vote berhasil', data: { sudah, tidak } });
}