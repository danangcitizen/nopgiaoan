// src/components/ApproveModal.tsx
import React, { useState } from 'react';
import { toast } from "react-toastify";
import axiosClient from '../../api/axiosClient'; // Đường dẫn cấu hình Axios Instance của bạn
import { PinInput } from '../../components/PinInput';
import { Eye, RefreshCw } from 'lucide-react';

interface ApproveModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonPlanId: number | null;
  lessonPlanTitle: string;
  onApprovalSuccess: () => void;
}

export default function ApproveModal({ isOpen, onClose, lessonPlanId, lessonPlanTitle, onApprovalSuccess }: ApproveModalProps) {
  const [pin, setPin] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isPreviewing, setIsPreviewing] = useState<boolean>(false);
  // const [mustChangePin, setChangePin] = useState(false);
  if (!isOpen) return null;
  // 👁️ 1. LOGIC XỬ LÝ XEM TRƯỚC BẢN GIÁO ÁN ĐÃ CHÈN CHỮ KÝ
  const handlePreviewSignature = async () => {
    if (!lessonPlanId) return;
    if (pin.length !== 6) {
      toast.error('Đồng chí vui lòng điền đầy đủ 6 chữ số mã PIN để hệ thống dựng bản xem trước.');
      return;
    }

    setIsPreviewing(true);
    try {
      // Gọi API dạng POST hoặc GET tùy Backend thiết kế để lấy luồng Stream file preview
      // responseType: 'blob' là bắt buộc để trình duyệt có thể đọc tệp PDF/File nhị phân
      const response = await axiosClient.post(`/lesson-plans/${lessonPlanId}/preview-signature`, { pin },{ responseType: 'blob' }
      );

      // Tạo một URL ảo từ dữ liệu nhị phân (Blob) nhận về
      const fileBlob = new Blob([response.data], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(fileBlob);

      // Mở tab mới trên trình duyệt để Chỉ huy xem trước trực quan
      window.open(fileURL, '_blank');
      toast.success('📊 Đã xuất bản xem trước ở Tab mới.');
    } catch (error: any) {
      toast.error('Không thể khởi tạo bản xem trước. Đồng chí vui lòng kiểm tra lại mã PIN.');
    } finally {
      setIsPreviewing(false);
    }
  };
  const handleApproveSubmit = async () => {
    if (!lessonPlanId) return;
    if (pin.length !== 6) {
      toast.error('Đồng chí vui lòng điền đầy đủ 6 chữ số mã PIN phê duyệt.');
      return;
    }

    setIsSubmitting(true);
    try {
      // 🎯 GỌI API PATCH KHỚP CHUẨN BACKEND ĐÃ VIẾT
      const response = await axiosClient.patch(`/lesson-plans/${lessonPlanId}/approve`, { pin });
      
      if (response.data.success) {
        toast.success(response.data.message || '🎉 Đã phê duyệt ký số thành công!');
        onApprovalSuccess(); // Tải lại danh sách giáo án ở trang cha
        onClose();           // Đóng modal
      }
    } catch (error: any) {
      // Đọc thông báo lỗi từ ValidationPipe hoặc Exception của NestJS trả về
      const errorMsg = error.response?.data?.message || 'Quá trình xác thực mã PIN thất bại. Vui lòng thử lại.';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md p-6 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl text-zinc-100 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <h3 className="text-xl font-bold text-emerald-400 border-b border-zinc-800 pb-3 flex items-center gap-2">
          🛡️ Xác Thực Chữ Ký Số Cấp Trên
             </h3>

        {/* Nội dung thông tin giáo án */}
        <div className="mt-4 text-sm text-zinc-400 bg-zinc-950 p-3 rounded-lg border border-zinc-800">
          <p className="font-semibold text-zinc-300">Tên giáo án chờ duyệt:</p>
          <p className="mt-1 text-emerald-500 break-words">{lessonPlanTitle}</p>
        </div>

{/* Khu vực hướng dẫn & Nhập PIN */}
<div className="mt-6">
  <label className="text-sm text-zinc-300 block text-center font-medium mb-3">
    Mời đồng chí nhập mã PIN an toàn để ký số đóng dấu:
  </label>
  
  {/* Gọi component PIN mới đã xử lý tự động nhảy ô, truyền biến trạng thái isOpen để reset form */}
  <PinInput 
    onPinComplete={(val) => setPin(val)} 
    clearTrigger={isOpen} 
  />
</div>

        {/* Khung nút Thao tác */}
        <div className="flex gap-3 mt-6 border-t border-zinc-800 pt-4 justify-end">
          {/* Nút Xem Trước (Nằm bên trái cho biệt lập trực quan) */}
          <button
            type="button"
            onClick={handlePreviewSignature}
            disabled={isSubmitting || isPreviewing || pin.length !== 6}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-amber-400 bg-amber-500/5 border border-amber-500/20 rounded-lg hover:bg-amber-500/10 active:bg-amber-500/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            title="Nhập đủ 6 số PIN để xem trước giáo án khi đóng dấu"
          >
            {isPreviewing ? (
              <RefreshCw className="animate-spin" size={16} />
            ) : (
              <Eye size={16} />
            )}
            {isPreviewing ? 'Đang dựng...' : 'Xem trước bản ký'}
          </button>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-zinc-400 bg-zinc-800 border border-zinc-700 rounded-lg hover:bg-zinc-700 transition-colors disabled:opacity-50"
          >
            Hủy thao tác
          </button>
          
          <button
            type="button"
            onClick={handleApproveSubmit}
            disabled={isSubmitting || pin.length !== 6}
            className="px-5 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500 active:bg-emerald-700 transition-colors shadow-lg shadow-emerald-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Đang đóng dấu...' : '🚀 Xác nhận Ký duyệt'}
          </button>
        </div>

      </div>
    </div>
  );
}