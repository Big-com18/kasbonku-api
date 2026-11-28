import { Router } from "express";
import { getAuth } from "../middleware/auth";
import { pick } from "../lib/helpers";

const router = Router();
const FIELDS = ["nama", "whatsapp", "alamat", "catatan_pribadi", "batas_kasbon"];

// GET /pelanggan
router.get("/", async (req, res) => {
  const { db } = getAuth(req);
  const { data, error } = await db.from("pelanggan").select("*").order("created_at", { ascending: false });

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  res.json(data);
});

// GET /pelanggan/:id  (beserta saldo dan riwayat transaksi)
router.get("/:id", async (req, res) => {
  const { db } = getAuth(req);
  const id = req.params.id;

  const { data: pelanggan, error } = await db.from("pelanggan").select("*").eq("id", id).maybeSingle();
  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  if (!pelanggan) {
    res.status(404).json({ error: "Pelanggan tidak ditemukan" });
    return;
  }

  const { data: saldo } = await db.from("v_saldo_pelanggan").select("*").eq("pelanggan_id", id).maybeSingle();
  const { data: transaksi } = await db
    .from("transaksi").select("*").eq("pelanggan_id", id).order("created_at", { ascending: false });

  res.json({ ...pelanggan, saldo, transaksi });
});

// POST /pelanggan
router.post("/", async (req, res) => {
  const { db } = getAuth(req);
  const body = pick(req.body, FIELDS);

  if (!body.nama) {
    res.status(400).json({ error: "nama wajib diisi" });
    return;
  }

  // warung_id dan kode diisi otomatis oleh database
  const { data, error } = await db.from("pelanggan").insert(body).select().single();

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  res.status(201).json(data);
});

// PUT /pelanggan/:id
router.put("/:id", async (req, res) => {
  const { db } = getAuth(req);
  const updates = pick(req.body, FIELDS);

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "Tidak ada field yang diubah" });
    return;
  }

  const { data, error } = await db.from("pelanggan").update(updates).eq("id", req.params.id).select().maybeSingle();

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  if (!data) {
    res.status(404).json({ error: "Pelanggan tidak ditemukan" });
    return;
  }
  res.json(data);
});

// DELETE /pelanggan/:id  (transaksinya ikut terhapus)
router.delete("/:id", async (req, res) => {
  const { db } = getAuth(req);
  const { data, error } = await db.from("pelanggan").delete().eq("id", req.params.id).select("id");

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  if (!data || data.length === 0) {
    res.status(404).json({ error: "Pelanggan tidak ditemukan" });
    return;
  }
  res.status(204).send();
});

export default router;
