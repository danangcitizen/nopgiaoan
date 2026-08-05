import { RecentLessonGroup } from "../api/dashboardApi";
import lessonApi from "../api/lessonApi";

export const downloadGroupZip = async (ls: RecentLessonGroup) => {
  try {
    const safeTitle = (ls.title || `giao_an_${ls.groupId}`)
      .replace(/[\\/:*?"<>|]/g, "_")
      .trim();

    await lessonApi.downloadGroupZip(ls.groupId, `${safeTitle}.zip`);
  } catch (err) {
    console.error(err);
    alert("❌ Không tải được ZIP");
  }
};