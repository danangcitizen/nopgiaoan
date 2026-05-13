import { diskStorage } from "multer";
import * as path from "path";
import * as fs from "fs";

const TMP_DIR = path.join(process.cwd(), "uploads", "tmp");
fs.mkdirSync(TMP_DIR, { recursive: true });

export const lessonPlanStorage = diskStorage({
  destination: TMP_DIR,

  filename: (req, file, cb) => {
    const tempName =
      Date.now() + "-" + Math.random().toString(36).slice(2) + ".zip";
    cb(null, tempName);
  },
});
