import cv2
import numpy as np
from fastapi import HTTPException


def read_image(buf: bytes) -> np.ndarray:
    arr = np.frombuffer(buf, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(400, "Không đọc được ảnh, tệp có thể bị hỏng hoặc sai định dạng.")
    return img


def encode_png(img: np.ndarray) -> bytes:
    ok, buf = cv2.imencode(".png", img)
    if not ok:
        raise HTTPException(500, "Lỗi khi mã hoá ảnh PNG kết quả.")
    return buf.tobytes()