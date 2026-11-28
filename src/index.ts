import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { requireAuth } from "./middleware/auth";
import authRoutes from "./routes/auth";
import warungRoutes from "./routes/warung";
import pelangganRoutes from "./routes/pelanggan";
import transaksiRoutes from "./routes/transaksi";
import saldoRoutes from "./routes/saldo";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", app: "kasbonku-api" });
});

// Tanpa login
app.use("/auth", authRoutes);

// Wajib login
app.use("/warung", requireAuth, warungRoutes);
app.use("/pelanggan", requireAuth, pelangganRoutes);
app.use("/transaksi", requireAuth, transaksiRoutes);
app.use("/saldo", requireAuth, saldoRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint tidak ditemukan" });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan di server" });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Server jalan di http://localhost:${port}`);
});
