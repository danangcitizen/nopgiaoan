import React, { useState, useRef, useEffect } from "react";

interface PinInputProps {
  onPinComplete: (pin: string) => void;
  clearTrigger: boolean; // Dùng để reset ô nhập khi mở/đóng modal
}

export const PinInput: React.FC<PinInputProps> = ({ onPinComplete, clearTrigger }) => {
  const [pinValues, setPinValues] = useState<string[]>(Array(6).fill(""));
  const inputRefs = useRef<HTMLInputElement[]>([]);

  // Tự động xóa sạch các ô nhập khi Modal đóng/mở (Dựa trên clearTrigger)
  useEffect(() => {
    if (clearTrigger) {
      setPinValues(Array(6).fill(""));
      if (inputRefs.current[0]) inputRefs.current[0].focus();
    }
  }, [clearTrigger]);

  // Xử lý sự kiện khi người dùng gõ phím
  const handleChange = (value: string, index: number) => {
    // Chỉ chấp nhận ký tự số
    if (!/^[0-9]?$/.test(value)) return;

    const newPinValues = [...pinValues];
    newPinValues[index] = value;
    setPinValues(newPinValues);

    // Kích hoạt callback khi đã nhập đủ 6 số
    const completePin = newPinValues.join("");
    if (completePin.length === 6) {
      onPinComplete(completePin);
    }

    // 🎯 TỰ ĐỘNG NHẢY SANG Ô TIẾP THEO: Nếu có giá trị và chưa phải ô cuối cùng
    if (value !== "" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Xử lý nút xóa lùi (Backspace) để tự nhảy ngược về ô trước
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace") {
      if (pinValues[index] === "" && index > 0) {
        // Nếu ô hiện tại trống, xóa ô trước và nhảy về trước
        const newPinValues = [...pinValues];
        newPinValues[index - 1] = "";
        setPinValues(newPinValues);
        inputRefs.current[index - 1]?.focus();
      } else {
        // Nếu ô hiện tại có số, xóa số tại ô hiện tại
        const newPinValues = [...pinValues];
        newPinValues[index] = "";
        setPinValues(newPinValues);
      }
    }
  };

  return (
    <div className="flex justify-center items-center gap-2 mt-4">
      {pinValues.map((val, index) => (
        <input
          key={index}
          ref={(el) => { inputRefs.current[index] = el as HTMLInputElement;} }      
          type="text" // Đổi thành "text" nếu muốn hiển thị rõ số, để "password" sẽ hiện dấu chấm bảo mật
          maxLength={1}
          value={val}
          onChange={(e) => handleChange(e.target.value, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          className="w-12 h-14 text-center text-xl font-bold rounded-lg border bg-zinc-800/50 text-white border-zinc-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all outline-none"
        />
      ))}
    </div>
  );
};