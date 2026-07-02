import express from "express";
import multer from "multer";
import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { createServer as createViteServer } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "data");
const uploadDir = path.join(dataDir, "uploads");
const dbPath = path.join(dataDir, "db.json");
const goalAmount = 120_000_000;
const dailyDeposit = 200_000;

const defaultBudgets = [
  { id: "flight", icon: "✈️", category: "Vé máy bay", amount: 22_000_000 },
  { id: "hotel", icon: "🏨", category: "Khách sạn", amount: 30_000_000 },
  { id: "food", icon: "🍜", category: "Ăn uống", amount: 18_000_000 },
  { id: "transport", icon: "🚄", category: "Di chuyển", amount: 12_000_000 },
  {
    id: "events",
    icon: "🎫",
    category: "Vé concert / sự kiện / địa điểm yêu thích",
    amount: 14_000_000
  },
  {
    id: "goods",
    icon: "🛍️",
    category: "Mua goods anime / manga / quà lưu niệm",
    amount: 14_000_000
  },
  { id: "buffer", icon: "🧳", category: "Dự phòng", amount: 10_000_000 }
];

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

async function ensureDataFiles() {
  await fs.mkdir(uploadDir, { recursive: true });
  if (!fsSync.existsSync(dbPath)) {
    const now = new Date().toISOString();
    const db = {
      settings: {
        goalAmount,
        targetDate: "2028-07-01",
        dailyDeposit,
        reminderTime: "22:00",
        savingsStartDate: todayISO(),
        currency: "VND",
        createdAt: now,
        updatedAt: now
      },
      entries: [],
      budgets: defaultBudgets
    };
    await fs.writeFile(dbPath, JSON.stringify(db, null, 2), "utf8");
  }
}

async function readDb() {
  await ensureDataFiles();
  const raw = await fs.readFile(dbPath, "utf8");
  const db = JSON.parse(raw);
  return {
    settings: { ...db.settings },
    entries: Array.isArray(db.entries) ? db.entries : [],
    budgets: Array.isArray(db.budgets) ? db.budgets : defaultBudgets
  };
}

async function writeDb(db) {
  const next = {
    settings: {
      goalAmount,
      targetDate: "2028-07-01",
      dailyDeposit,
      reminderTime: "22:00",
      savingsStartDate: todayISO(),
      currency: "VND",
      ...db.settings,
      updatedAt: new Date().toISOString()
    },
    entries: db.entries ?? [],
    budgets: db.budgets ?? defaultBudgets
  };
  await fs.writeFile(dbPath, JSON.stringify(next, null, 2), "utf8");
}

function toNumber(value, fallback = 0) {
  const normalized = Number(String(value ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(normalized) ? normalized : fallback;
}

function safeEntryFromBody(body, existing = {}) {
  const status = ["Đã nộp", "Chưa nộp", "Nộp bù"].includes(body.status)
    ? body.status
    : "Đã nộp";

  return {
    ...existing,
    date: body.date || todayISO(),
    amount: Math.max(0, Math.round(toNumber(body.amount, dailyDeposit))),
    note: String(body.note ?? "").trim(),
    status,
    emotion: String(body.emotion ?? "").trim()
  };
}

async function removeUploadIfOwned(billUrl) {
  if (!billUrl?.startsWith("/uploads/")) return;
  const filePath = path.join(uploadDir, path.basename(billUrl));
  if (filePath.startsWith(uploadDir) && fsSync.existsSync(filePath)) {
    await fs.rm(filePath, { force: true });
  }
}

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDir),
  filename: (_req, file, callback) => {
    const ext = path.extname(file.originalname || "").toLowerCase() || ".png";
    callback(null, `${Date.now()}-${randomUUID()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype?.startsWith("image/")) {
      callback(new Error("Chỉ hỗ trợ upload ảnh bill/chuyển khoản."));
      return;
    }
    callback(null, true);
  }
});

const app = express();
app.use(express.json());
app.use("/uploads", express.static(uploadDir));

app.get("/api/state", async (_req, res, next) => {
  try {
    res.json(await readDb());
  } catch (error) {
    next(error);
  }
});

app.post("/api/entries", upload.single("bill"), async (req, res, next) => {
  try {
    const db = await readDb();
    const now = new Date().toISOString();
    const entry = {
      id: randomUUID(),
      ...safeEntryFromBody(req.body),
      billUrl: req.file ? `/uploads/${req.file.filename}` : "",
      createdAt: now,
      updatedAt: now
    };
    db.entries.push(entry);
    await writeDb(db);
    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
});

app.put("/api/entries/:id", upload.single("bill"), async (req, res, next) => {
  try {
    const db = await readDb();
    const index = db.entries.findIndex((entry) => entry.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: "Không tìm thấy giao dịch." });
      return;
    }

    const current = db.entries[index];
    const nextEntry = {
      ...safeEntryFromBody(req.body, current),
      billUrl: current.billUrl || "",
      updatedAt: new Date().toISOString()
    };

    if (req.file) {
      await removeUploadIfOwned(current.billUrl);
      nextEntry.billUrl = `/uploads/${req.file.filename}`;
    }

    db.entries[index] = nextEntry;
    await writeDb(db);
    res.json(nextEntry);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/entries/:id", async (req, res, next) => {
  try {
    const db = await readDb();
    const entry = db.entries.find((item) => item.id === req.params.id);
    if (!entry) {
      res.status(404).json({ error: "Không tìm thấy giao dịch." });
      return;
    }
    db.entries = db.entries.filter((item) => item.id !== req.params.id);
    await removeUploadIfOwned(entry.billUrl);
    await writeDb(db);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.put("/api/budgets", async (req, res, next) => {
  try {
    const db = await readDb();
    db.budgets = Array.isArray(req.body.budgets)
      ? req.body.budgets.map((item, index) => ({
          id: item.id || `budget-${index}`,
          icon: item.icon || "💴",
          category: String(item.category || "").trim() || "Mục ngân sách",
          amount: Math.max(0, Math.round(toNumber(item.amount, 0)))
        }))
      : db.budgets;
    await writeDb(db);
    res.json(db.budgets);
  } catch (error) {
    next(error);
  }
});

app.put("/api/settings", async (req, res, next) => {
  try {
    const db = await readDb();
    const reminderTime = /^\d{2}:\d{2}$/.test(req.body.reminderTime || "")
      ? req.body.reminderTime
      : db.settings.reminderTime;
    const savingsStartDate = /^\d{4}-\d{2}-\d{2}$/.test(
      req.body.savingsStartDate || ""
    )
      ? req.body.savingsStartDate
      : db.settings.savingsStartDate;

    db.settings = {
      ...db.settings,
      reminderTime,
      savingsStartDate
    };
    await writeDb(db);
    res.json(db.settings);
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: error.message || "Có lỗi xảy ra." });
});

async function start() {
  await ensureDataFiles();
  const isProduction = process.env.NODE_ENV === "production";

  if (isProduction) {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 5173);
  app.listen(port, () => {
    console.log(`Quỹ Du lịch Nhật Bản đang chạy tại http://localhost:${port}`);
  });
}

start();
