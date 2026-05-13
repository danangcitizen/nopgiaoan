import { useState } from "react";
import { ChevronDown, ChevronRight, Plus, Trash2, Shield, Edit } from "lucide-react";

export const OrgMenuNode = ({ node, isAdmin, onAddPlatoon, onDelete }: any) => {
  const [isOpen, setIsOpen] = useState(true); // Mặc định mở Lữ đoàn ,   const [isOpen, setIsOpen] = useState(node.type === "LU_DOAN");
  const hasChildren = node.children && node.children.length > 0;

  // Màu sắc đại diện cho từng cấp
  const getLevelStyle = (type: string) => {
    switch (type) {
      case "LU_DOAN": return "bg-red-900/20 border-red-900/50 text-red-400";
      case "TIEU_DOAN": return "bg-orange-900/20 border-orange-900/50 text-orange-400";
      case "DAI_DOI": return "bg-blue-900/20 border-blue-900/50 text-blue-400";
      default: return "bg-slate-800/50 border-slate-700 text-slate-300";
    }
  };

  return (
<div className="w-full mb-2">
      {/* Container của một dòng đơn vị */}
      <div className={`
        flex items-center justify-between p-3 rounded-lg border border-slate-700/50
        bg-slate-800/40 hover:bg-slate-800 transition-all group
      `}>
        
        {/* Phần bên trái: Tên và mũi tên */}
        <div 
          className="flex items-center gap-3 cursor-pointer flex-1"
          onClick={() => setIsOpen(!isOpen)}
        >
          {node.children?.length > 0 ? (
            isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />
          ) : (
            <div className="w-4" />
          )}
          <span className="font-semibold text-slate-200">{node.name}</span>
          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 text-slate-500 uppercase">
            {node.type}
          </span>
        </div>

        {/* PHẦN QUAN TRỌNG: Nút CRUD (Chỉ hiện khi hover hoặc là Admin) */}
        {isAdmin && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
    
          {/* ✅ NÚT THÊM: Chỉ ẩn khi là TRUNG_DOI, còn lại hiện hết */}
          {node.type !== "TRUNG_DOI" && (
            <button 
              onClick={(e) => { 
                e.stopPropagation(); 
                onAddPlatoon(node); // Khi bấm vào Lữ đoàn, node ở đây là Lữ đoàn
              }}
              className="p-1.5 hover:bg-blue-500/20 text-blue-400 rounded-md transition-colors"
              title={`Thêm đơn vị con cho ${node.name}`}
            >
              <Plus size={16} />
            </button>
            )}

            {/* Nút SỬA */}
            {/* <button 
              onClick={(e) => { e.stopPropagation(); onEdit(node); }}
              className="p-1.5 hover:bg-yellow-500/20 text-yellow-500 rounded-md"
              title="Chỉnh sửa"
            >
              <Edit size={16} />
            </button> */}

            {/* Nút XÓA: Không cho xóa Lữ đoàn (nút gốc) */}
            {node.type !== "LU_DOAN" && (
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(node); }}
                className="p-1.5 hover:bg-red-500/20 text-red-500 rounded-md"
                title="Xóa đơn vị"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Render con đệ quy */}
      {isOpen && node.children && (
        <div className="ml-6 mt-2 border-l border-slate-800 pl-4 space-y-2">
          {node.children.map((child: any) => (
            <OrgMenuNode 
              key={child.id} 
              node={child} 
              isAdmin={isAdmin}
              onAddPlatoon={onAddPlatoon}
            //   onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};