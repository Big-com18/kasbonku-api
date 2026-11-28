import { Router } from "express";
import { supabaseAnon } from "../lib/supabase";

const router = Router();

// POST /auth/register
router.post("/register", async (req, res) => {
  const { email, password, nama_pemilik, nama_warung, whatsapp } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ error: "email dan password wajib diisi" });
    return;
  }

  // Data di options.data dibaca trigger handle_new_user untuk membuat baris warung
  const { data, error } = await supabaseAnon.auth.signUp({
    email,
    password,
    options: { data: { nama_pemilik, nama_warung, whatsapp } },
  });

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }

  res.status(201).json({
    message: "Registrasi berhasil",
    user_id: data.user?.id,
    // session null kalau Supabase mewajibkan konfirmasi email
    access_token: data.session?.access_token ?? null,
  });
});

// POST /auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ error: "email dan password wajib diisi" });
    return;
  }

  const { data, error } = await supabaseAnon.auth.signInWithPassword({ email, password });

  if (error || !data.session) {
    res.status(401).json({ error: "Email atau password salah" });
    return;
  }

  res.json({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    expires_in: data.session.expires_in,
    user_id: data.user.id,
  });
});

export default router;
