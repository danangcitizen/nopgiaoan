import React, { useState } from "react";
import unitApi from "../api/unitApi";

/**
 * units: mảng cây đơn vị
 * onReload: callback reload lại cây sau khi swap
 */
const UnitTree = ({ units = [], onReload }) => {
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [loading, setLoading] = useState(false);

  /* ================= HOÁN ĐỔI ================= */
  const handleSwap = async (unitA, unitB) => {
    if (unitA.type !== unitB.type) {
      alert("Chỉ được hoán đổi các đơn vị cùng cấp");
      return;
    }

    if (!["DAI_DOI", "TRUNG_DOI"].includes(unitA.type)) {
      alert("Chỉ hoán đổi Đại đội hoặc Trung đội");
      return;
    }

    const ok = window.confirm(
      `Xác nhận hoán đổi:\n` +
        `${unitA.name} ↔ ${unitB.name}\n\n` +
        `⚠️ Trung đội sẽ đi theo Đại đội sau khi hoán đổi`
    );
    if (!ok) return;

    try {
      setLoading(true);
      await unitApi.swapUnits(unitA.id, unitB.id);
      alert("Hoán đổi thành công");
      setSelectedUnit(null);
      onReload && onReload();
    } catch (e) {
      alert(e?.response?.data?.message || "Hoán đổi thất bại");
    } finally {
      setLoading(false);
    }
  };

  /* ================= RENDER NODE ================= */
  const renderNode = (node, level = 0) => {
    const isSelected = selectedUnit?.id === node.id;

    const canSwapTarget =
      selectedUnit &&
      selectedUnit.id !== node.id &&
      selectedUnit.type === node.type &&
      ["DAI_DOI", "TRUNG_DOI"].includes(node.type);

    return (
      <div
        key={node.id}
        className="flex flex-col items-center"
        style={{ marginTop: 24 }}
      >
        {/* BOX ĐƠN VỊ */}
        <div
          className={`
            bg-white border rounded-2xl shadow-sm
            px-6 py-3 text-center
            min-w-[260px]
            transition
            ${isSelected ? "ring-2 ring-blue-400" : "hover:shadow-md"}
          `}
        >
          <div className="font-semibold text-gray-800 text-base">
            {node.name}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {node.type} — ID: {node.id}
          </div>

          {/* ACTION */}
          {["DAI_DOI", "TRUNG_DOI"].includes(node.type) && (
            <div className="mt-3 flex justify-center gap-2">
              {!selectedUnit && (
                <button
                  className="text-xs px-3 py-1 rounded bg-gray-100 hover:bg-gray-200"
                  onClick={() => setSelectedUnit(node)}
                >
                  Chọn
                </button>
              )}

              {isSelected && (
                <button
                  className="text-xs px-3 py-1 rounded bg-yellow-100 hover:bg-yellow-200"
                  onClick={() => setSelectedUnit(null)}
                >
                  Huỷ
                </button>
              )}

              {canSwapTarget && (
                <button
                  disabled={loading}
                  className="text-xs px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
                  onClick={() => handleSwap(selectedUnit, node)}
                >
                  Hoán đổi
                </button>
              )}
            </div>
          )}
        </div>

        {/* LINE DỌC */}
        {Array.isArray(node.children) &&
          node.children.length > 0 && (
            <>
              <div className="w-px h-10 bg-gray-300" />

              {/* NHÁNH CON */}
              <div className="relative flex items-start gap-14 mt-2">
                {/* LINE NGANG */}
                <div className="absolute top-5 left-0 right-0 h-px bg-gray-300" />

                {node.children.map((child) => (
                  <div
                    key={child.id}
                    className="flex flex-col items-center pt-6"
                  >
                    <div className="w-px h-6 bg-gray-300 mb-2" />
                    {renderNode(child, level + 1)}
                  </div>
                ))}
              </div>
            </>
          )}
      </div>
    );
  };

  if (!units.length) {
    return (
      <div className="text-gray-500 text-sm">
        Không có dữ liệu đơn vị.
      </div>
    );
  }

  return (
    <div className="w-fit min-w-[1400px] mx-auto">
      {units.map((u) => renderNode(u))}
    </div>
  );
};

export default UnitTree;
