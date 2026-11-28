import { Request, Response, NextFunction } from "express";
import { SupabaseClient } from "@supabase/supabase-js";
import { supabaseAnon, supabaseForUser } from "../lib/supabase";

export interface AuthedRequest extends Request {
  userId: string;
  db: SupabaseClient;
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token) {
    res.status(401).json({ error: "Token tidak ada. Kirim header Authorization: Bearer <token>" });
    return;
  }

  const { data, error } = await supabaseAnon.auth.getUser(token);
  if (error || !data.user) {
    res.status(401).json({ error: "Token tidak valid atau sudah kedaluwarsa" });
    return;
  }

  const authed = req as AuthedRequest;
  authed.userId = data.user.id;
  authed.db = supabaseForUser(token);
  next();
}

// Ambil db dan userId yang sudah dipasang oleh requireAuth
export function getAuth(req: Request): { db: SupabaseClient; userId: string } {
  const { db, userId } = req as unknown as AuthedRequest;
  return { db, userId };
}
