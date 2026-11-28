import { Router } from "express";
import { getAuth } from "../middleware/auth";

const router = Router();

// GET /saldo  -> saldo utang semua pelanggan, urut dari yang terbesar
router.get("/", async (req, res) => {
  const { db } = getAuth(req);
  const { data, error } = await db.from("v_saldo_pelanggan").select("*").order("sisa_utang", { ascending: false });

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  res.json(data);
});

// GET /saldo/dashboard  -> ringkasan
router.get("/dashboard", async (req, res) => {
  const { db } = getAuth(req);
  const { data, error } = await db.from("v_saldo_pelanggan").select("*");

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }

  const rows = data ?? [];
  const berutang = rows.filter((r) => Number(r.sisa_utang) > 0);
  const telat = berutang.filter((r) => Number(r.hari_telat) > 0);

  res.json({
    total_pelanggan: rows.length,
    pelanggan_berutang: berutang.length,
    total_utang: berutang.reduce((sum, r) => sum + Number(r.sisa_utang), 0),
    pelanggan_telat: telat.length,
    daftar_telat: telat.sort((a, b) => Number(b.hari_telat) - Number(a.hari_telat)),
  });
});

export default router;
