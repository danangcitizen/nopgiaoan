import unitApi from "@/api/unitApi";
import { CHILD_TYPE, TYPE_LABEL, UnitNode } from "@/pages/units/types/types";
import { useState } from "react";
import { toast } from "react-toastify";


function AddUnitModal({ parent, onCancel, onCreated }: { parent: UnitNode; onCancel: () => void; onCreated: () => void }) {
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
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl p-6 w-full max-w-sm sm:max-w-md md:max-w-lg">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-1">Thêm {TYPE_LABEL[childType]} mới</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
            Trực thuộc: <span className="text-sky-600 dark:text-sky-400">{parent.name}</span>
          </p>
  
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-500 uppercase tracking-wider mb-1 block">Tên đơn vị</label>
          <input
            autoFocus
            value={name}
            onChange={(e) => {
              const val = e.target.value;
              if (isPlatoon && !val.startsWith("Trung đội ")) return;
              setName(val);
            }}
            className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-sky-500/50 mb-6"
            placeholder={`Tên ${TYPE_LABEL[childType].toLowerCase()}...`}
          />
  
          <div className="flex flex-col sm:flex-row justify-end gap-3">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Huỷ
            </button>
            <button disabled={loading} onClick={handleSubmit} className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-semibold transition">
              {loading ? "Đang lưu..." : "Thêm"}
            </button>
          </div>
        </div>
      </div>
    );
  }