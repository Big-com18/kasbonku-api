import { Router } from "express";
import { getAuth } from "../middleware/auth";
import { pick } from "../lib/helpers";

const router = Router();

// GET /transaksi?pelanggan_id=...   (pelanggan_id opsional)
router.get("/", async (req, res) => {
  const { db } = getAuth(req);
  let query = db.from("transaksi").select("*").order("created_at", { ascending: false });

  if (typeof req.query.pelanggan_id === "string") {
    query = query.eq("pelanggan_id", req.query.pelanggan_id);
  }

  const { data, error } = await query;
  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  res.json(data);
});

// POST /transaksi
router.post("/", async (req, res) => {
  const { db } = getAuth(req);
  const body = pick(req.body, [
    "pelanggan_id", "jenis", "nominal", "barang", "catatan",
    "tempo_option", "jatuh_tempo", "metode_bayar", "no_kwitansi",
  ]);

  if (!body.pelanggan_id || !body.jenis || body.nominal === undefined) {
    res.status(400).json({ error: "pelanggan_id, jenis, dan nominal wajib diisi" });
    return;
  }
  if (!["kasbon", "cicilan"].includes(body.jenis as string)) {
    res.status(400).json({ error: "jenis harus 'kasbon' atau 'cicilan'" });
    return;
  }
  if (typeof body.nominal !== "number" || body.nominal <= 0) {
    res.status(400).json({ error: "nominal harus angka lebih dari 0" });
    return;
  }

  // Trigger cek_batas_kasbon di database akan menolak kalau melewati batas
  const { data, error } = await db.from("transaksi").insert(body).select().single();

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  res.status(201).json(data);
});

// DELETE /transaksi/:id
router.delete("/:id", async (req, res) => {
  const { db } = getAuth(req);
  const { data, error } = await db.from("transaksi").delete().eq("id", req.params.id).select("id");

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  if (!data || data.length === 0) {
    res.status(404).json({ error: "Transaksi tidak ditemukan" });
    return;
  }
  res.status(204).send();
});

export default router;
