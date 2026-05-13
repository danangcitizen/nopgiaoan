import { RecentLessonGroup } from "../api/dashboardApi";
import lessonApi from "../api/lessonApi";

export const downloadGroupZip = async (ls: RecentLessonGroup) => {
    try {
      const res = await lessonApi.downloadGroupZip(ls.groupId);
      const blob = new Blob([res.data], { type: "application/zip" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;

      const safeTitle = (ls.title || `giao_an_${ls.groupId}`)
        .replace(/[\\/:*?"<>|]/g, "_")
        .trim();

      a.download = `${safeTitle}.zip`;

      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("❌ Không tải được ZIP");
    }
  };
