import React, { useState } from "react";
import digitalSignatureApi from "../api/digitalSignatureApi";
import { toast } from "react-toastify";

interface SetPinFormProps {
  userId: number;
  onSuccess?: () => void;
}

export default function SetPinForm({ userId, onSuccess }: SetPinFormProps) {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(pin)) {
      toast.error("Mã PIN phải gồm đúng 6 chữ số.");
      return;
    }
    if (pin !== confirmPin) {
      toast.error("Hai mã PIN nhập vào không khớp nhau.");
      return;
    }

    setLoading(true);
    try {
      await digitalSignatureApi.setPin(userId, pin);
      toast.success("Đặt mã PIN thành công!");
      setPin("");
      setConfirmPin("");
      onSuccess?.();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Đặt mã PIN thất bại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 max-w-sm">
      <div>
        <label className="block text-xs text-slate-400 mb-1">Mã PIN mới (6 số)</label>
        <input
          type="password"
          inputMode="numeric"
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          className="w-full bg-slate-800/80 border border-slate-700/60 rounded px-3 py-2 text-sm text-slate-200 tracking-widest text-center focus:outline-none focus:border-emerald-500"
          placeholder="••••••"
        />
      </div>

      <div>
        <label className="block text-xs text-slate-400 mb-1">Xác nhận mã PIN</label>
        <input
          type="password"
          inputMode="numeric"
          maxLength={6}
          value={confirmPin}
          onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
          className="w-full bg-slate-800/80 border border-slate-700/60 rounded px-3 py-2 text-sm text-slate-200 tracking-widest text-center focus:outline-none focus:border-emerald-500"
          placeholder="••••••"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white text-sm font-semibold rounded transition-colors"
      >
        {loading ? "Đang lưu..." : "Xác nhận đặt mã PIN"}
      </button>
    </form>
  );
}