import cv2
import numpy as np


def remove_background(img: np.ndarray) -> tuple[np.ndarray, float]:
    """
    Tách nền ảnh chữ ký, GIỮ NGUYÊN MÀU nét ký gốc (chỉ chỉnh kênh alpha).
    Dùng flat-field correction để san phẳng ánh sáng không đều,
    sau đó Otsu threshold tự động (không hardcode ngưỡng trắng cố định).
    Trả về: ảnh RGBA + tỉ lệ pixel còn giữ lại (opaque_ratio) để validate.
    """
    grey = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    h, w = grey.shape

    # --- Flat-field correction: loại bỏ vùng sáng/tối không đều trên ảnh ---
    blur_size = max(3, int(max(w, h) / 10) | 1)  # kernel phải là số lẻ
    flat_field = cv2.GaussianBlur(grey, (blur_size, blur_size), 0)
    flat_field[flat_field == 0] = 1

    normalized = (grey / flat_field) * 255.0
    normalized = np.clip(normalized, 0, 255).astype(np.uint8)

    # --- Otsu: tự tính ngưỡng nền/nét theo từng ảnh cụ thể ---
    otsu_val, _ = cv2.threshold(normalized, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    otsu_val = float(np.clip(otsu_val, 150, 245))

    # --- Alpha mềm quanh ngưỡng để chống viền răng cưa ---
    margin = 20.0
    alpha = np.zeros_like(normalized, dtype=np.float32)

    below = normalized <= (otsu_val - margin)   # chắc chắn là nét -> giữ nguyên
    above = normalized >= (otsu_val + margin)   # chắc chắn là nền -> trong suốt
    between = ~below & ~above

    alpha[below] = 255
    t = (otsu_val + margin - normalized[between]) / (2 * margin)
    alpha[between] = np.clip(t * 255, 0, 255)
    alpha[above] = 0

    # Ghép lại: giữ nguyên B, G, R gốc (không đổi màu nét ký), chỉ thêm kênh alpha
    b, g, r = cv2.split(img)
    rgba = cv2.merge([b, g, r, alpha.astype(np.uint8)])

    opaque_ratio = float(np.count_nonzero(alpha > 10) / alpha.size)
    return rgba, opaque_ratio