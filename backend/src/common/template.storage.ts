import { diskStorage } from "multer";
import * as path from "path";
import * as fs from "fs";

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// 🔥 chuyển tiêu đề → tên file an toàn
function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")                    // bỏ dấu tiếng Việt
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")         // ký tự lạ → -
    .replace(/^-+|-+$/g, "")
    .substring(0, 100);                  // giới hạn độ dài
}

export const templateStorage = diskStorage({
  destination: (req, file, cb) => {
    const month = Number(req.body.month);
    const year = Number(req.body.year);

    const now = new Date();
    const m = month || now.getMonth() + 1;
    const y = year || now.getFullYear();

    const dir = path.join(
      process.cwd(),
      "uploads",
      "templates",
      `thang-${String(m).padStart(2, "0")}-${y}`
    );

    ensureDir(dir);
    cb(null, dir);
  },

  filename: (req, file, cb) => {
    const title = req.body.title;

    if (!title) {
      return cb(new Error("Thiếu tiêu đề giáo án"), "");
    }

    // 👉 tên file = tiêu đề + timestamp (tránh trùng)
    const safeName =
      slugify(title) + "-" + Date.now() + ".zip";

    cb(null, safeName);
  },
});
