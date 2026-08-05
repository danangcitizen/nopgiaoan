from pydantic import BaseModel


class QualityResult(BaseModel):
    ok: bool
    reason: str | None = None
    width: int | None = None
    height: int | None = None