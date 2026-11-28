import { Router } from "express";
import { getAuth } from "../middleware/auth";
import { pick } from "../lib/helpers";

const router = Router();

// GET /warung/me
router.get("/me", async (req, res) => {
  const { db, userId } = getAuth(req);
  const { data, error } = await db.from("warung").select("*").eq("id", userId).maybeSingle();

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  if (!data) {
    res.status(404).json({ error: "Profil warung tidak ditemukan" });
    return;
  }
  res.json(data);
});

// PUT /warung/me
router.put("/me", async (req, res) => {
  const { db, userId } = getAuth(req);
  const updates = pick(req.body, [
    "nama_pemilik", "nama_warung", "whatsapp", "alamat", "foto_url",
    "catatan_struk", "plafon_default", "kunci_kasbon", "template_wa",
  ]);

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "Tidak ada field yang diubah" });
    return;
  }

  const { data, error } = await db.from("warung").update(updates).eq("id", userId).select().single();

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  res.json(data);
});

export default router;
