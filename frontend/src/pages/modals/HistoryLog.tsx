import React from 'react';

interface LogItem {
  id: number;
  lessonPlanId: number;
  approverId: number;
  approverInfo: string;
  action: 'SEND' | 'APPROVE' | 'REJECT' | 'FAILED';
  note: string;
  createdAt: string;
}

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  logs: LogItem[]; // Truyền danh sách logs từ API vào đây
}

const HistoryLog: React.FC<HistoryModalProps> = ({ isOpen, onClose, fileName, logs }) => {
  if (!isOpen) return null;

  // Hàm helper để hiển thị màu sắc cho từng loại Action
  const getActionBadge = (action: LogItem['action']) => {
    const styles = {
      SEND: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      APPROVE: 'bg-green-500/10 text-green-400 border-green-500/20',
      REJECT: 'bg-red-500/10 text-red-400 border-red-500/20',
      FAILED: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    };

    const labels = {
      SEND: 'Gửi duyệt',
      APPROVE: 'Phê duyệt',
      REJECT: 'Từ chối',
      FAILED: 'Thất bại',
    };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded border ${styles[action]}`}>
        {labels[action]}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      {/* Modal Container */}
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <span>🕒</span> Lịch sử phê duyệt giáo án
            </h3>
            <p className="text-sm text-slate-400 mt-0.5 truncate max-w-[500px]">
              File: <span className="text-slate-300 font-medium">{fileName}</span>
            </p>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Modal Body / Table */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="w-full overflow-x-auto border border-slate-800 rounded-lg">
            <table className="w-full text-sm text-left text-slate-300 min-w-[700px]">
              <thead className="text-xs uppercase bg-slate-800 text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="px-4 py-3 w-16 text-center">ID</th>
                  <th className="px-4 py-3 w-48">Người thực hiện</th>
                  <th className="px-4 py-3 w-32">Trạng thái</th>
                  <th className="px-4 py-3">Ghi chú / Nội dung</th>
                  <th className="px-4 py-3 w-44 text-right">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/50">
                {logs && logs.length > 0 ? (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3.5 text-center text-slate-500 font-mono text-xs">
                        #{log.id}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-200">{log.approverInfo}</div>
                        <div className="text-xs text-slate-500">ID: {log.approverId}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        {getActionBadge(log.action)}
                      </td>
                      <td className="px-4 py-3.5 text-slate-400 whitespace-pre-wrap break-words max-w-xs">
                        {log.note || <span className="text-slate-600 italic">Không có ghi chú</span>}
                      </td>
                      <td className="px-4 py-3.5 text-right text-slate-400 text-xs font-mono">
                        {new Date(log.createdAt).toLocaleString('vi-VN')}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500 italic">
                      Chưa có lịch sử tương tác nào cho giáo án này.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-slate-800 bg-slate-950/50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 hover:text-white transition-colors"
          >
            Đóng
          </button>
        </div>

      </div>
    </div>
  );
};

export default HistoryLog;