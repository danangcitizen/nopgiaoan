// import React, { useState } from "react";
// import { RefreshCw } from "lucide-react";
// import unitApi from "@/api/unitApi";
// import { toast } from "react-toastify";

// interface UnitNode {
//   id: number;
//   name: string;
//   type: "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | "TRUNG_DOI" | "LU_DOAN_C_UY" | "TIEU_DOAN_CTV" | "DAI_DOI_CTV" ;
//   children?: UnitNode[];
// }

// interface TreeNodeProps {
//   node: UnitNode;
//   isAdmin?: boolean;
//   onAddPlatoon?: (parentId: number) => void;
//   onDelete?: (id: number) => void;
//   onChangePlatoon?: (id: number) => void;
//   onReload?: () => void;
//   isSwapping?: boolean;
// }

// const TreeNode: React.FC<TreeNodeProps> = ({
//   node,
//   isAdmin,
//   onAddPlatoon,
//   onDelete,
//   onChangePlatoon,
//   onReload,
//   isSwapping,
// }) => {
//   const [expanded, setExpanded] = useState(true);
//   const [selectedSwap, setSelectedSwap] = useState<UnitNode | null>(null);
//   const [targetSwap, setTargetSwap] = useState<UnitNode | null>(null);
//   const [confirmAction, setConfirmAction] = useState<{
//     type: "delete" | "change" | "swap" | null;
//     node?: UnitNode;
//   }>({ type: null });

//   const isFolder = node.type !== "TRUNG_DOI";

//   const handleSwapClick = (unit: UnitNode) => {
//     if (!selectedSwap) {
//       setSelectedSwap(unit);
//       toast(`Đã chọn ${unit.name}, hãy chọn đơn vị thứ hai để hoán đổi`);
//     } else {
//       if (selectedSwap.id === unit.id) {
//         toast.error("Không thể hoán đổi một đơn vị với chính nó");
//         return;
//       }
//       if (selectedSwap.type !== unit.type) {
//         toast.error("Chỉ được hoán đổi các đơn vị cùng cấp");
//         return;
//       }
//       setTargetSwap(unit);
//       setConfirmAction({ type: "swap" });
//     }
//   };

//   const confirmSwap = async () => {
//     if (selectedSwap && targetSwap) {
//       try {
//         await unitApi.swapUnits(selectedSwap.id, targetSwap.id);
//         toast.success("Hoán đổi đơn vị thành công!");
//         onReload?.();
//       } catch {
//         toast.error("Lỗi khi hoán đổi đơn vị");
//       } finally {
//         setSelectedSwap(null);
//         setTargetSwap(null);
//         setConfirmAction({ type: null });
//       }
//     }
//   };

//   return (
//     <div className="ml-4">
//       <div
//         className="flex items-center gap-2 cursor-pointer select-none"
//         onClick={() => isFolder && setExpanded(!expanded)}
//       >
//         <span>{isFolder ? "📂" : "📄"}</span>
//         <span className={isFolder ? "font-semibold" : ""}>{node.name}</span>
//         {isFolder && (
//           <span className="text-xs text-slate-500">{expanded ? "➖" : "➕"}</span>
//         )}

//         {isAdmin && (
//           <div className="flex items-center gap-2 ml-4">
//             {/* nút swap */}
//             <button
//               title="Hoán đổi"
//               onClick={(e) => {
//                 e.stopPropagation();
//                 handleSwapClick(node);
//               }}
//               className="text-sky-600 hover:text-sky-800 text-sm flex items-center gap-1"
//               disabled={isSwapping}
//             >
//               <RefreshCw size={14} />
//             </button>

//             {node.type !== "TRUNG_DOI" && (
//               <button
//                 title="Thêm"
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   onAddPlatoon?.(node.id);
//                 }}
//                 className="text-green-600 hover:text-green-800 text-sm"
//               >
//                 ➕
//               </button>
//             )}
//             {node.type === "TRUNG_DOI" && (
//               <>
//                 <button
//                   title="Đổi"
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     setConfirmAction({ type: "change", node });
//                   }}
//                   className="text-sky-600 hover:text-sky-800 text-sm"
//                   disabled={isSwapping}
//                 >
//                   🔄
//                 </button>
//                 <button
//                   title="Xoá"
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     setConfirmAction({ type: "delete", node });
//                   }}
//                   className="text-red-600 hover:text-red-800 text-sm"
//                 >
//                   ❌
//                 </button>
//               </>
//             )}
//           </div>
//         )}
//       </div>

//       {expanded && node.children && (
//         <div className="ml-6 space-y-1">
//           {node.children.map((child) => (
//             <TreeNode
//               key={child.id}
//               node={child}
//               isAdmin={isAdmin}
//               onAddPlatoon={onAddPlatoon}
//               onDelete={onDelete}
//               onChangePlatoon={onChangePlatoon}
//               onReload={onReload}
//               isSwapping={isSwapping}
//             />
//           ))}
//         </div>
//       )}

//       {/* Hộp thoại xác nhận */}
//       {confirmAction.type && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
//           <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl p-6 max-w-md w-full">
//             <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">
//               Xác nhận hành động
//             </h3>
//             {confirmAction.type === "delete" && (
//               <p className="text-sm text-slate-700 dark:text-slate-300 mb-4">
//                 Bạn có chắc chắn muốn xoá{" "}
//                 <span className="font-semibold text-red-600">
//                   {confirmAction.node?.name}
//                 </span>
//                 ?
//               </p>
//             )}
//             {confirmAction.type === "change" && (
//               <p className="text-sm text-slate-700 dark:text-slate-300 mb-4">
//                 Bạn có muốn đổi trung đội{" "}
//                 <span className="font-semibold text-sky-600">
//                   {confirmAction.node?.name}
//                 </span>
//                 ?
//               </p>
//             )}
//             {confirmAction.type === "swap" && selectedSwap && targetSwap && (
//               <p className="text-sm text-slate-700 dark:text-slate-300 mb-4">
//                 Hoán đổi giữa{" "}
//                 <span className="font-semibold text-sky-600">
//                   {selectedSwap.name}
//                 </span>{" "}
//                 và{" "}
//                 <span className="font-semibold text-sky-600">
//                   {targetSwap.name}
//                 </span>
//                 ?
//               </p>
//             )}
//             <div className="flex justify-end gap-3">
//               <button
//                 onClick={() => {
//                   setConfirmAction({ type: null });
//                   setSelectedSwap(null);
//                   setTargetSwap(null);
//                 }}
//                 className="px-4 py-2 rounded-md border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
//               >
//                 Huỷ
//               </button>
//               <button
//                 onClick={() => {
//                   if (confirmAction.type === "delete" && confirmAction.node) {
//                     onDelete?.(confirmAction.node.id);
//                   }
//                   if (confirmAction.type === "change" && confirmAction.node) {
//                     onChangePlatoon?.(confirmAction.node.id);
//                   }
//                   if (confirmAction.type === "swap") {
//                     confirmSwap();
//                   }
//                   setConfirmAction({ type: null });
//                 }}
//                 className="px-4 py-2 rounded-md bg-green-600 text-white font-semibold hover:bg-green-700 transition"
//               >
//                 Xác nhận
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default TreeNode;

import React, { useEffect, useState } from "react";
import { ChevronDown, Plus, Trash2, Shuffle, Check } from "lucide-react";
import { toast } from "react-toastify";
import unitApi from "@/api/unitApi";

/* ================= TYPES ================= */

type UnitType = "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | "TRUNG_DOI" | "LU_DOAN_C_UY" | "TIEU_DOAN_CTV" | "DAI_DOI_CTV" ;

interface UnitNode {
  id: number;
  name: string;
  type: UnitType;
  parentId: number | null;
  children?: UnitNode[];
}

/* Cấp con hợp lệ khi bấm "Thêm đơn vị" (khớp rule ở backend units.service.ts) */
const CHILD_TYPE: Partial<Record<UnitType, UnitType>> = {
  LU_DOAN: "TIEU_DOAN",
  TIEU_DOAN: "DAI_DOI",
  DAI_DOI: "TRUNG_DOI",
};

const TYPE_LABEL: Record<UnitType, string> = {
  LU_DOAN: "Lữ đoàn",
  TIEU_DOAN: "Tiểu đoàn",
  DAI_DOI: "Đại đội",
  TRUNG_DOI: "Trung đội",
  LU_DOAN_C_UY: " Chính ủy Lữ đoàn",
  TIEU_DOAN_CTV: "Chính trị viên Tiểu đoàn",
  DAI_DOI_CTV: "Chính trị viên Đại đội",
};

/* ================= CONFIRM MODAL ================= */

function ConfirmModal({
  title,
  message,
  onCancel,
  onConfirm,
  confirmText = "Xác nhận",
  danger,
}: {
  title: string;
  message: React.ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
  confirmText?: string;
  danger?: boolean;
}) {
  return (
<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl p-6 w-full max-w-sm sm:max-w-md md:max-w-lg transition-colors">
    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-3">
      {title}
    </h3>
    <div className="text-sm text-slate-600 dark:text-slate-300 mb-6">
      {message}
    </div>
    <div className="flex flex-col sm:flex-row justify-end gap-3">
      <button
        onClick={onCancel}
        className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
      >
        Huỷ
      </button>
      <button
        onClick={onConfirm}
        className={`px-4 py-2 rounded-lg font-semibold text-white transition ${
          danger
            ? "bg-red-600 hover:bg-red-500"
            : "bg-green-600 hover:bg-green-500"
        }`}
      >
        {confirmText}
      </button>
    </div>
  </div>
</div>


  );
}

/* ================= ADD UNIT MODAL ================= */

function AddUnitModal({
  parent,
  onCancel,
  onCreated,
}: {
  parent: UnitNode;
  onCancel: () => void;
  onCreated: () => void;
}) {
  const childType = CHILD_TYPE[parent.type];
  const isPlatoon = childType === "TRUNG_DOI";
  const [name, setName] = useState(isPlatoon ? "Trung đội " : "");
  const [loading, setLoading] = useState(false);

  if (!childType) return null;

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed || (isPlatoon && trimmed === "Trung đội")) {
      toast.error("Vui lòng nhập tên đơn vị");
      return;
    }

    try {
      setLoading(true);
      await unitApi.createPlatoon({
        name: trimmed,
        parentId: parent.id,
        type: childType as "TRUNG_DOI" | "DAI_DOI" | "TIEU_DOAN",
      });
      toast.success(`Đã thêm ${TYPE_LABEL[childType]} thành công`);
      onCreated();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Lỗi khi thêm đơn vị");
    } finally {
      setLoading(false);
    }
  };

  return (
<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl p-6 w-full max-w-sm sm:max-w-md md:max-w-lg transition-colors">
    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">
      Thêm {TYPE_LABEL[childType]} mới
    </h3>
    <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
      Trực thuộc: <span className="text-sky-600 dark:text-sky-400">{parent.name}</span>
    </p>

    <label className="text-xs font-semibold text-slate-700 dark:text-slate-500 uppercase tracking-wider mb-1 block">
      Tên đơn vị
    </label>
    <input
      autoFocus
      value={name}
      onChange={(e) => {
        const val = e.target.value;
        if (isPlatoon && !val.startsWith("Trung đội ")) return;
        setName(val);
      }}
      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-sky-500/50 mb-6 transition-colors"
      placeholder={`Tên ${TYPE_LABEL[childType].toLowerCase()}...`}
    />

    <div className="flex flex-col sm:flex-row justify-end gap-3">
      <button
        onClick={onCancel}
        className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
      >
        Huỷ
      </button>
      <button
        disabled={loading}
        onClick={handleSubmit}
        className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-semibold transition"
      >
        {loading ? "Đang lưu..." : "Thêm"}
      </button>
    </div>
  </div>
</div>


  );
}

/* ================= TREE NODE ================= */

interface TreeNodeProps {
  node: UnitNode;
  isAdmin: boolean;
  selectedId: number | null;
  swapSource: UnitNode | null;
  onSelect: (node: UnitNode | null) => void;
  onStartSwap: (node: UnitNode) => void;
  onPickSwapTarget: (node: UnitNode) => void;
  onRequestDelete: (node: UnitNode) => void;
  onRequestAdd: (node: UnitNode) => void;
}

export default function TreeNode({
  node,
  isAdmin,
  selectedId,
  swapSource,
  onSelect,
  onStartSwap,
  onPickSwapTarget,
  onRequestDelete,
  onRequestAdd,
}: TreeNodeProps) {
  const [expanded, setExpanded] = useState(true);

  const isFolder = !!node.children && node.children.length > 0;
  const isSelected = selectedId === node.id;
  const isSwapSource = swapSource?.id === node.id;
  const inSwapMode = !!swapSource;
  const canAdd = !!CHILD_TYPE[node.type]; // mọi cấp trừ TRUNG_DOI

  return (
    <div className="ml-4">
    <div
      className={`
        group flex flex-wrap items-center gap-2 select-none rounded-md px-2 py-1
        ${isSelected ? "bg-sky-500/10 ring-1 ring-sky-500/40" : ""}
        ${isSwapSource ? "bg-amber-500/10 ring-1 ring-amber-500/40" : ""}
        hover:bg-slate-200/5 dark:hover:bg-white/5 transition
      `}
    >
      {/* TOGGLE MỞ / ĐÓNG */}
      <button
        onClick={() => isFolder && setExpanded((v) => !v)}
        className="w-4 flex items-center justify-center text-slate-500 dark:text-slate-400"
      >
        {isFolder ? (
          expanded ? (
            <ChevronDown size={14} />
          ) : (
            <Plus size={12} />
          )
        ) : null}
      </button>
  
      <span className="text-slate-800 dark:text-slate-200">{node.name}</span>
     
  
      {isSwapSource && (
        <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold ml-1">
          ● đang chọn
        </span>
      )}
  
      {/* ===== ACTIONS ===== */}
      {isAdmin && (
        <div className="flex flex-wrap items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
          {inSwapMode && !isSwapSource && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPickSwapTarget(node);
              }}
              className="flex items-center gap-1 px-2 py-1 text-[11px] rounded bg-amber-600/20 text-amber-700 dark:text-amber-300 hover:bg-amber-600 hover:text-white transition"
            >
              <Shuffle size={12} /> Hoán đổi
            </button>
          )}
  
          {!inSwapMode && (
            <>
              {!isSelected && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(node);
                  }}
                  className="flex items-center gap-1 px-2 py-1 text-[11px] rounded bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-400 dark:hover:bg-slate-600 transition"
                >
                  <Check size={12} /> Chọn
                </button>
              )}
  
              {isSelected && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartSwap(node);
                    }}
                    className="flex items-center gap-1 px-2 py-1 text-[11px] rounded bg-amber-600/20 text-amber-700 dark:text-amber-300 hover:bg-amber-600 hover:text-white transition"
                  >
                    <Shuffle size={12} /> Hoán đổi
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRequestDelete(node);
                    }}
                    className="flex items-center gap-1 px-2 py-1 text-[11px] rounded bg-red-600/20 text-red-700 dark:text-red-300 hover:bg-red-600 hover:text-white transition"
                  >
                    <Trash2 size={12} /> Xoá
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(null);
                    }}
                    className="px-2 py-1 text-[11px] rounded text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                  >
                    Bỏ chọn
                  </button>
                </>
              )}
  
              {canAdd && !isSelected && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRequestAdd(node);
                  }}
                  className="flex items-center gap-1 px-2 py-1 text-[11px] rounded bg-green-600/20 text-green-700 dark:text-green-300 hover:bg-green-600 hover:text-white transition"
                >
                  <Plus size={12} /> Thêm đơn vị
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  
    {isFolder && expanded && (
      <div className="ml-4  border-slate-300 dark:border-slate-800 pl-2">
        {node.children!.map((child) => (
          <TreeNode
            key={child.id}
            node={child}
            isAdmin={isAdmin}
            selectedId={selectedId}
            swapSource={swapSource}
            onSelect={onSelect}
            onStartSwap={onStartSwap}
            onPickSwapTarget={onPickSwapTarget}
            onRequestDelete={onRequestDelete}
            onRequestAdd={onRequestAdd}
          />
        ))}
      </div>
    )}
  </div>
  
  );
}