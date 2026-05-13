// import React, { useMemo } from "react";
// import { API_BASE_URL } from "../../config/api";
// import lessonApi from "../../api/lessonApi";

// export default function ListTab({ lessons }: any) {

//   const handleDownloadZip = async (groupId: number) => {
//   try {
//     const res = await lessonApi.downloadZip(groupId);

//     const blob = new Blob([res.data], { type: "application/zip" });
//     const url = window.URL.createObjectURL(blob);

//     const link = document.createElement("a");
//     link.href = url;
//     link.download = `giao-an-${groupId}.zip`;
//     document.body.appendChild(link);
//     link.click();
//     link.remove();

//     window.URL.revokeObjectURL(url);
//   } catch (err) {
//     console.error(err);
//     alert("❌ Không tải được file ZIP");
//   }
// };

//   // ===== GOM groupId đã hiển thị =====
//   const shownGroupIds = useMemo(() => {
//     const set = new Set<number>();
//     return set;
//   }, []);

//   return (
//     <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700">
//       <h2 className="text-xl text-white mb-4 font-semibold">
//         Danh sách giáo án đã nộp
//       </h2>

//       {lessons.length === 0 && (
//         <p className="text-gray-400 text-center">Không có giáo án nào.</p>
//       )}

//       <ul className="space-y-3">
//         {lessons.map((l: any) => {
//           const showZip =
//             l.groupId && !shownGroupIds.has(l.groupId);

//           if (showZip) {
//             shownGroupIds.add(l.groupId);
//           }

//           return (
//             <li
//               key={l.id}
//               className="p-4 bg-gray-700 rounded-xl flex justify-between items-center"
//             >
//               <div>
//                 <div className="text-gray-100 font-medium">
//                   {l.fileName}
//                 </div>

//                 <div className="text-sm text-indigo-300 mt-0.5">
//                   {l.deadline?.title || "— Chưa có tiêu đề hạn —"}
//                 </div>

//                 <div className="text-gray-400 text-sm mt-1">
//                   {l.unit?.name} — nộp bởi: {l.submittedBy?.username}
//                 </div>

//                 <div className="text-gray-400 text-sm">
//                   Tuần {l.week} / Tháng {l.month}
//                 </div>
//               </div>

//               <div className="text-right">
//                 <div className="text-gray-300 text-sm mb-1">
//                   {new Date(l.submittedAt).toLocaleString("vi-VN")}
//                 </div>

//                 <span
//                   className={`px-3 py-1 text-sm rounded-full font-medium ${
//                     l.status === "DA_KY"
//                       ? "bg-green-600 text-white"
//                       : "bg-yellow-600 text-white"
//                   }`}
//                 >
//                   {l.status === "DA_KY" ? "ĐÃ KÝ" : "CHƯA KÝ"}
//                 </span>

//                 {showZip && (
//                   <div className="mt-2">
//                     <a
//                       href={`${API_BASE_URL}/lesson-plans/download-zip/${l.groupId}`}
//                       target="_blank"
//                       rel="noreferrer"
//                       className="text-xs text-blue-300 hover:underline inline-flex items-center gap-1"
//                     >
//                       📦 Tải ZIP
//                     </a>
//                   </div>
//                 )}
//               </div>
//             </li>
//           );
//         })}
//       </ul>
//     </div>
//   );
// }
