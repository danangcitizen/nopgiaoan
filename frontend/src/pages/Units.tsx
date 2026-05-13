import React, { useEffect, useMemo, useRef, useState } from "react";
import unitApi from "../api/unitApi";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { OrgMenuNode } from "./units/OrgMenuNode";

/* ================= TYPES ================= */

type UnitType = "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | "TRUNG_DOI";

interface Unit {
  id: number;
  name: string;
  type: UnitType;
  parentId: number | null;
}

interface UnitNode extends Unit {
  children?: UnitNode[];
}

/* ================= BUILD TREE ================= */

function buildTree(units: Unit[]): UnitNode[] {
  const map = new Map<number, UnitNode>();

  units.forEach((u) => map.set(u.id, { ...u, children: [] }));

  const roots: UnitNode[] = [];
  map.forEach((node) => {
    if (node.parentId == null) roots.push(node);
    else map.get(node.parentId)?.children?.push(node);
  });

  return roots;
}

/* ================= BADGE ================= */

const TypeBadge: React.FC<{ type: UnitType }> = ({ type }) => {
  const color =
    type === "LU_DOAN"
      ? "bg-red-100 text-red-700"
      : type === "TIEU_DOAN"
        ? "bg-purple-100 text-purple-700"
        : type === "DAI_DOI"
          ? "bg-green-100 text-green-700"
          : "bg-blue-100 text-blue-700";

  const label =
    type === "LU_DOAN"
      ? "Lữ đoàn"
      : type === "TIEU_DOAN"
        ? "Tiểu đoàn"
        : type === "DAI_DOI"
          ? "Đại đội"
          : "Trung đội";

  return (
    <span className={`ml-2 px-2 py-0.5 text-[11px] rounded-full ${color}`}>
      {label}
    </span>
  );
};


const OrgNode: React.FC<{
  node: UnitNode;
  selectedUnit: Unit | null;
  onSelect: (u: Unit | null) => void;
  onSwap: (a: Unit, b: Unit) => void;
  onAddPlatoon: (company: UnitNode) => void;
  onDeletePlatoon: (platoon: UnitNode) => void;
  isAdmin: boolean;
}> = ({
  node,
  selectedUnit,
  onSelect,
  onSwap,
  onAddPlatoon,
  onDeletePlatoon,
  isAdmin,
}) => {
    const isSelected = selectedUnit?.id === node.id;

    const isSelectable =
      isAdmin && (node.type === "DAI_DOI" || node.type === "TRUNG_DOI");

    const canSwap =
      isSelectable &&
      selectedUnit &&
      selectedUnit.id !== node.id &&
      selectedUnit.type === node.type;

    const hasChildren = (node.children?.length || 0) > 0;

    return (
      <div className="flex flex-col items-center">
        <div
          className={`rounded-xl border bg-white px-6 py-3 shadow-sm min-w-[260px] text-center ${isSelected ? "ring-2 ring-blue-400" : ""
            }`}
        >
          <div className="font-semibold text-gray-800">
            {node.name}
            <TypeBadge type={node.type} />
          </div>



          {isSelectable && (
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {!selectedUnit && (
                <button
                  className="text-xs px-3 py-1 rounded bg-gray-100 hover:bg-gray-200"
                  onClick={() => onSelect(node)}
                >
                  Chọn
                </button>
              )}

              {isSelected && (
                <>
                  <button
                    className="text-xs px-3 py-1 rounded bg-yellow-100 hover:bg-yellow-200"
                    onClick={() => onSelect(null)}
                  >
                    Huỷ
                  </button>

                  {/* ➕ THÊM TRUNG ĐỘI */}
                  {node.type === "DAI_DOI" && (
                    <button
                      className="text-xs px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700"
                      onClick={() => onAddPlatoon(node)}
                    >
                      ➕ Thêm Trung đội
                    </button>
                  )}

                  {/* ❌ XOÁ TRUNG ĐỘI */}
                  {node.type === "TRUNG_DOI" && (
                    <button
                      className="text-xs px-3 py-1 rounded bg-red-600 text-white hover:bg-red-700"
                      onClick={() => onDeletePlatoon(node)}
                    >
                      ❌ Xoá Trung đội
                    </button>
                  )}
                </>
              )}

              {canSwap && (
                <button
                  className="text-xs px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
                  onClick={() => onSwap(selectedUnit!, node)}
                >
                  Hoán đổi
                </button>
              )}
            </div>
          )}
        </div>

        {hasChildren && (
          <>
            <div className="w-px h-10 bg-gray-300" />
            <div className="relative flex items-start gap-24 mt-4">
              <div className="absolute top-5 left-0 right-0 h-px bg-gray-300" />
              {node.children!.map((child) => (
                <div key={child.id} className="flex flex-col items-center pt-6">
                  <div className="w-px h-6 bg-gray-300 mb-2" />
                  <OrgNode
                    node={child}
                    selectedUnit={selectedUnit}
                    onSelect={onSelect}
                    onSwap={onSwap}
                    onAddPlatoon={onAddPlatoon}
                    onDeletePlatoon={onDeletePlatoon}
                    isAdmin={isAdmin}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

/* ================= PAGE ================= */

const Units: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const navigate = useNavigate();

  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);

  // modal thêm trung đội
  const [showAddPlatoon, setShowAddPlatoon] = useState(false);
  const [platoonName, setPlatoonName] = useState("");
  const [targetCompany, setTargetCompany] = useState<UnitNode | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const loadUnits = async () => {
    const res = await unitApi.getUnits();
    setUnits(res);
  };
  useEffect(() => {
    if (showAddPlatoon) {
      // 1. Điền sẵn giá trị
      setPlatoonName("Trung đội ");
      
      // 2. Đưa con trỏ chuột ra sau cùng
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          const length = inputRef.current.value.length;
          inputRef.current.setSelectionRange(length, length);
        }
      }, 0);
    }
  }, [showAddPlatoon]);
  useEffect(() => {
    loadUnits().finally(() => setLoading(false));
  }, []);

  const roots = useMemo(() => buildTree(units), [units]);

  const handleSwap = async (a: Unit, b: Unit) => {
    if (!confirm(`Xác nhận hoán đổi:\n${a.id} ↔ ${b.id}`)) return;
    await unitApi.swapUnits(a.id, b.id);
    await loadUnits();
    setSelectedUnit(null);
  };

  const handleAddPlatoon = (company: UnitNode) => {
    setTargetCompany(company);
    setShowAddPlatoon(true);
    console.log(targetCompany);
    
  };

  const handleDeletePlatoon = async (platoon: UnitNode) => {
    if (
      !confirm(
        `⚠️ Xoá ${platoon.name} sẽ xoá luôn account.\nBạn chắc chắn?`
      )
    )
      return;
  
    // 1. Hiển thị thông báo đang chờ
    const toastId = toast.loading(`Đang xoá ${platoon.name}...`);
  
    try {
      // 2. Thực hiện gọi API
      await unitApi.deletePlatoon(platoon.id);
  
      // 3. Cập nhật dữ liệu
      await loadUnits();
      setSelectedUnit(null);
  
      // 4. Thông báo thành công (tự động thay thế cái loading trước đó)
      toast.success(`Đã xoá thành công ${platoon.name}`, { id: toastId });
    } catch (err: any) {
      console.error("Delete error:", err);
      
      // 5. Thông báo lỗi nếu thất bại
      const msg = err?.response?.data?.message || "Không thể xoá đơn vị này";
      toast.error(msg, { id: toastId });
    }
  };

  if (loading) return <div className="p-8">Đang tải…</div>;

  return (
    // <div className="px-8 py-8">
    //   <h1 className="text-3xl font-bold text-white mb-4">
    //     Sơ đồ tổ chức đơn vị
    //   </h1>
    //   {/* 🔥 NÚT XEM NHẬT KÝ */}
    //   {isAdmin && (
    //     <button
    //       onClick={() => navigate("/units/swap-logs")}
    //       className="mb-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
    //     >
    //       📜 Nhật ký đổi đơn vị
    //     </button>
    //   )}
    //   <div className="bg-white rounded-2xl shadow-md overflow-x-auto">
    //     <div className="w-max px-12 py-10">
    //       <div className="flex flex-col items-center gap-24 min-w-[1800px]">
    //         {roots.map((root) => (
    //           <OrgNode
    //             key={root.id}
    //             node={root}
    //             selectedUnit={selectedUnit}
    //             onSelect={setSelectedUnit}
    //             onSwap={handleSwap}
    //             onAddPlatoon={handleAddPlatoon}
    //             onDeletePlatoon={handleDeletePlatoon}
    //             isAdmin={isAdmin}
    //           />
    //         ))}
    //       </div>
    //     </div>
    //   </div>

    //   {/* ================= MODAL THÊM TRUNG ĐỘI ================= */}
      
    // </div>
    <div className="px-8 py-8 min-h-screen bg-[#0f172a]">
      <div className="max-w-5xl mx-auto">
              {/* ✅ Sửa comment ở đây hoặc xóa dòng // đi */}
        
      {isAdmin && (
          <button
            onClick={() => navigate("/units/swap-logs")}
            className="mb-8 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-blue-400 border border-slate-700 rounded-lg flex items-center gap-2 transition-all shadow-xl"
          >
            📜 Nhật ký đổi đơn vị
          </button>
        )}
        <h1 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
          <span className="text-blue-500">|</span> Sơ đồ tổ chức đơn vị
        </h1>


        {/* Danh sách các nút gốc (Lữ đoàn) */}
        <div className="flex flex-col gap-4">
          {roots.map((root) => (
            <OrgMenuNode
              key={root.id}
              node={root}
              isAdmin={isAdmin}
              onAddPlatoon={handleAddPlatoon}
              onDelete={handleDeletePlatoon}
            />
          ))}
        </div>

        {/* Modal CRUD đơn vị */}

        {showAddPlatoon && targetCompany && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-[100] transition-all">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-[440px] shadow-2xl ring-1 ring-white/10">
              {/* Header Modal */}
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <span className="text-green-500 text-xl">➕</span>
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg leading-tight">
                    Thêm Trung đội mới
                  </h3>
                  <p className="text-slate-400 text-xs">
                    Trực thuộc: <span className="text-blue-400 font-medium">{targetCompany.name}</span>
                  </p>
                </div>
              </div>

              {/* Input Field */}
              <div className="space-y-2 mb-6">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">
                  Tên trung đội
                </label>
                <input
                  ref={inputRef}
                  className="w-full bg-slate-950 border border-slate-700 text-white px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder:text-slate-600"
                  value={platoonName}
                  onChange={(e) => {
                    const val = e.target.value;
                    // Cho phép người dùng gõ thoải mái nhưng luôn đảm bảo prefix
                    if (val.startsWith("Trung đội ")) {
                      setPlatoonName(val);
                    }
                  }}
                  placeholder="VD: 7"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowAddPlatoon(false);
                    setPlatoonName("");
                  }}
                  className="px-5 py-2.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all font-medium"
                >
                  Huỷ bỏ
                </button>

                <button
                  disabled={!platoonName.trim() || platoonName.trim() === "Trung đội"}
                  onClick={async () => {
                    const toastId = toast.loading("Đang xử lý dữ liệu...");
                    try {
                      const payload: {
                        name: string;
                        parentId: number;
                        type: "TIEU_DOAN" | "DAI_DOI" | "TRUNG_DOI";
                      } = {
                        name: platoonName.trim(),
                        parentId: targetCompany.id,
                        type: "TRUNG_DOI",
                      };

                      await unitApi.createPlatoon(payload);

                      // Thành công
                      toast.success("Thêm trung đội thành công!", { id: toastId });
                      await loadUnits();
                      setShowAddPlatoon(false);
                      setPlatoonName("");
                    } catch (err: any) {
                      console.error("Create error:", err);
                      const backendMessage = err?.response?.data?.message || "Lỗi hệ thống";
                      toast.error(backendMessage, { id: toastId });
                    }
                  }}
                  className="px-6 py-2.5 bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-all font-bold shadow-lg shadow-green-900/20"
                >
                  Xác nhận Lưu
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Units;

//////

// {showAddPlatoon && targetCompany && (
//   <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
//     <div className="bg-white rounded-xl p-5 w-[420px]">
//       <h3 className="font-semibold mb-2">
//         ➕ Thêm Trung đội cho {targetCompany.name}
//       </h3>

//       <input
//         ref={inputRef} // Thêm ref ở đây
//         className="w-full border px-3 py-2 mb-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
//         value={platoonName}
//         onChange={(e) => {
//           // Ngăn chặn người dùng xóa mất chữ "Trung đội " nếu bạn muốn
//           const val = e.target.value;
//           if (val.startsWith("Trung đội ")) {
//             setPlatoonName(val);
//           }
//         }}
//         placeholder="VD: 7"
//       />

//       <div className="flex justify-end gap-2">
//         <button
//           onClick={() => {
//             setShowAddPlatoon(false);
//             setPlatoonName("");
//           }}
//           className="px-3 py-1 border rounded"
//         >
//           Huỷ
//         </button>

//         <button  disabled={!platoonName.trim()}  onClick={async () => {
// try {
// // 1. Khai báo payload với kiểu dữ liệu chuẩn
// const payload: {
//   name: string;
//   parentId: number;
//   type: "TIEU_DOAN" | "DAI_DOI" | "TRUNG_DOI";
// } = {
//   name: platoonName.trim(),
//   parentId: targetCompany.id,
//   type: "TRUNG_DOI",
// };

// // 2. Debug nhanh: Kiểm tra ID đơn vị cha trước khi gửi
// console.log("Đang gửi Payload:", payload);
// toast.loading("Đang tạo trung đội..."); // Truyền string thay vì object payload
// // 3. Gọi API
// await unitApi.createPlatoon(payload);

// // 4. Xử lý sau khi thành công
// await loadUnits();
// setShowAddPlatoon(false);
// setPlatoonName("");

// // Nên dùng thông báo nhẹ nhàng thay vì alert nếu có thể
// toast.success("Thêm trung đội thành công!");

// } catch (err: any) {
// console.error("Create platoon error:", err);

// // Lấy thông báo lỗi cụ thể từ Backend trả về
// const backendMessage = err?.response?.data?.message;

// alert(
//   backendMessage || "Có lỗi xảy ra khi tạo trung đội"
// );
// }
// }}
// className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
// >
// Lưu
// </button>

//       </div>
//     </div>
//   </div>
// )}