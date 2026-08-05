import React, { useEffect, useMemo, useState } from "react";
import { ChevronDown, Plus, Trash2, Shuffle, Check } from "lucide-react";
import { toast } from "react-toastify";
import unitApi from "@/api/unitApi";
import TreeNode from "@/pages/units/TreeNode";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "@/pages/units/ConfirmModal";
import { UnitNode } from "@/pages/units/types/types";

export default function UnitOrgTree() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const navigate = useNavigate();

  const [tree, setTree] = useState<UnitNode[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedNode, setSelectedNode] = useState<UnitNode | null>(null);

  const [swapSource, setSwapSource] = useState<UnitNode | null>(null);
  const [swapTarget, setSwapTarget] = useState<UnitNode | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<UnitNode | null>(null);
  const [addTarget, setAddTarget] = useState<UnitNode | null>(null);

  const loadTree = async () => {
    setLoading(true);
    try {
      const data = await unitApi.getUnitTree();
      setTree(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTree();
  }, []);

  const rootsLeft = useMemo(() => tree.filter((r) => r.type === "LU_DOAN"), [tree]);
  const rootsRight = useMemo(() => tree.filter((r) => r.type === "LU_DOAN_C_UY"), [tree]);

  const resetSelection = () => {
    setSelectedId(null);
    setSelectedNode(null);
    setSwapSource(null);
    setSwapTarget(null);
  };

  const handleSelect = (node: UnitNode | null) => {
    setSelectedId(node?.id ?? null);
    setSelectedNode(node);
  };

  const handleStartSwap = (node: UnitNode) => {
    setSwapSource(node);
    setSelectedId(null);
    setSelectedNode(null);
    toast(`Đang chọn "${node.name}" để hoán đổi — hãy chọn đơn vị đích`);
  };

  const handlePickSwapTarget = (node: UnitNode) => {
    if (!swapSource) return;

    if (swapSource.type !== node.type) {
      toast.error("Chỉ được hoán đổi các đơn vị cùng cấp");
      return;
    }

    setSwapTarget(node);
  };

  const confirmSwap = async () => {
    if (!swapSource || !swapTarget) return;
    try {
      await unitApi.swapUnits(swapSource.id, swapTarget.id);
      toast.success("Hoán đổi đơn vị thành công!");
      await loadTree();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Hoán đổi thất bại");
    } finally {
      resetSelection();
      setSwapTarget(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await unitApi.deletePlatoon(deleteTarget.id);
      toast.success(`Đã xoá "${deleteTarget.name}"`);
      await loadTree();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Không thể xoá đơn vị này");
    } finally {
      setDeleteTarget(null);
      resetSelection();
    }
  };

  if (loading) {
    return <div className="p-8 text-slate-400">Đang tải sơ đồ tổ chức…</div>;
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 min-h-screen bg-slate-50 dark:bg-[#0f172a] transition-colors">
      <div className="max-w-5xl mx-auto">
        {/* HEADER */}
     <div className="flex flex-row justify-between my-2">
     <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-3">
          <span className="text-blue-500">|</span> Sơ đồ tổ chức đơn vị
        </h1>
        {isAdmin && (
          <button
            onClick={() => navigate("/units/swap-logs")}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-0 text-sm font-medium text-sky-600 dark:text-sky-400 shadow-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          >
            📜 Nhật ký đổi đơn vị
          </button>
        )}
     </div>
        {/* THÔNG BÁO HOÁN ĐỔI */}
        {swapSource && (
          <div className="mb-4 px-4 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <span>
              Đang hoán đổi: <b>{swapSource.name}</b> — chọn một đơn vị cùng cấp ({TYPE_LABEL[swapSource.type]}) để hoán đổi
            </span>
            <button onClick={resetSelection} className="text-xs underline hover:text-amber-600 dark:hover:text-amber-100">
              Huỷ
            </button>
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Nhánh bên trái */}
            <div className="space-y-2">
              {rootsLeft.map((root) => (
                <TreeNode
                  key={root.id}
                  node={root}
                  isAdmin={isAdmin}
                  selectedId={selectedId}
                  swapSource={swapSource}
                  onSelect={handleSelect}
                  onStartSwap={handleStartSwap}
                  onPickSwapTarget={handlePickSwapTarget}
                  onRequestDelete={setDeleteTarget}
                  onRequestAdd={setAddTarget}
                />
              ))}
            </div>

            {/* Nhánh bên phải */}
            <div className="space-y-2">
              {rootsRight.map((root) => (
                <TreeNode
                  key={root.id}
                  node={root}
                  isAdmin={isAdmin}
                  selectedId={selectedId}
                  swapSource={swapSource}
                  onSelect={handleSelect}
                  onStartSwap={handleStartSwap}
                  onPickSwapTarget={handlePickSwapTarget}
                  onRequestDelete={setDeleteTarget}
                  onRequestAdd={setAddTarget}
                />
              ))}
            </div>
          </div>
        </section>

        {tree.length === 0 && <p className="text-slate-500 dark:text-slate-400 text-center py-10">Chưa có dữ liệu đơn vị.</p>}
      </div>

      {/* CONFIRM XOÁ */}
      {deleteTarget && (
        <ConfirmModal
          title="Xác nhận xoá đơn vị"
          message={
            <>
              Muốn xoá đơn vị <b className="text-red-600 dark:text-red-400">{deleteTarget.name}</b> không? Hành động này sẽ xoá luôn tài khoản gắn với đơn vị.
            </>
          }
          confirmText="Xoá"
          danger
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}

      {/* CONFIRM HOÁN ĐỔI */}
      {swapSource && swapTarget && (
        <ConfirmModal
          title="Xác nhận hoán đổi"
          message={
            <>
              Muốn đổi đơn vị <b className="text-sky-600 dark:text-sky-400">{swapSource.name}</b> sang <b className="text-sky-600 dark:text-sky-400">{swapTarget.name}</b> không?
            </>
          }
          confirmText="Hoán đổi"
          onCancel={() => setSwapTarget(null)}
          onConfirm={confirmSwap}
        />
      )}

      {/* THÊM ĐƠN VỊ */}
      {addTarget && (
        <AddUnitModal
          parent={addTarget}
          onCancel={() => setAddTarget(null)}
          onCreated={async () => {
            setAddTarget(null);
            await loadTree();
          }}
        />
      )}
    </div>
  );
}
