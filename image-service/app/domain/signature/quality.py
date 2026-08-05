import numpy as np
import cv2
from app.domain.signature.schemas import QualityResult
from app.config import settings


def assess_quality(img: np.ndarray) -> QualityResult:
    h, w = img.shape[:2]
    if w < settings.min_width or h < settings.min_height:
        return QualityResult(
            ok=False,
            reason=f"Ảnh có độ phân giải quá thấp ({w}x{h}px). Vui lòng chụp/scan lại gần hơn, tối thiểu {settings.min_width}x{settings.min_height}px.",
            width=w, height=h,
        )

    grey = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    laplacian = cv2.Laplacian(grey, cv2.CV_64F, ksize=3)

    mask = np.abs(laplacian) > settings.edge_signal_min
    edge_pixels = laplacian[mask]

    total_pixels = grey.size
    if edge_pixels.size < max(50, total_pixels * settings.min_edge_ratio):
        return QualityResult(
            ok=False,
            reason="Ảnh chữ ký quá mờ hoặc không có nét rõ ràng. Vui lòng chụp/scan lại rõ nét hơn, đảm bảo có chữ ký trong ảnh.",
            width=w, height=h,
        )

    variance = float(np.var(edge_pixels))
    if variance < settings.blur_threshold:
        return QualityResult(
            ok=False,
            reason="Ảnh chữ ký quá mờ, không đủ nét để nhận diện. Vui lòng chụp/scan lại rõ nét hơn.",
            width=w, height=h,
        )

    return QualityResult(ok=True, width=w, height=h)