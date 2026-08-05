from fastapi import APIRouter, UploadFile, File, HTTPException, Response
from app.domain.signature.quality import assess_quality
from app.domain.signature.background import remove_background
from app.domain.signature.schemas import QualityResult
from app.core.image_utils import read_image, encode_png
from app.config import settings

router = APIRouter()


@router.post("/assess-quality", response_model=QualityResult)
async def assess_quality_endpoint(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, "Tệp tải lên phải là ảnh (jpg, png, ...).")

    img = read_image(await file.read())
    return assess_quality(img)


@router.post("/process")
async def process_signature_endpoint(file: UploadFile = File(...)):
    """
    Nhận ảnh chữ ký gốc -> kiểm tra chất lượng -> tách nền giữ nguyên màu nét ký
    -> trả về file PNG (RGBA) trực tiếp trong response body cho NestJS lưu lại.
    """
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, "Tệp tải lên phải là ảnh (jpg, png, ...).")

    img = read_image(await file.read())

    quality = assess_quality(img)
    if not quality.ok:
        raise HTTPException(400, quality.reason)

    rgba, opaque_ratio = remove_background(img)

    if opaque_ratio < settings.opaque_min:
        raise HTTPException(
            400,
            "Không phát hiện nét chữ ký trong ảnh. Vui lòng ký rõ nét trên nền trắng và chụp/scan lại.",
        )
    if opaque_ratio > settings.opaque_max:
        raise HTTPException(
            400,
            "Không tách được nền ảnh (ảnh có thể bị tối, ám màu hoặc nền không phải màu trắng). Vui lòng chụp lại trên nền trắng, đủ sáng.",
        )

    png_bytes = encode_png(rgba)

    return Response(
        content=png_bytes,
        media_type="image/png",
        headers={"X-Opaque-Ratio": str(round(opaque_ratio, 4))},
    )