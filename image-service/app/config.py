from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Image Service"
    api_v1_prefix: str = "/api/v1"

    # Ngưỡng xử lý ảnh - đưa ra config để dễ tinh chỉnh mà không sửa code
    min_width: int = 300
    min_height: int = 120
    blur_threshold: float = 40.0
    edge_signal_min: float = 5.0
    min_edge_ratio: float = 0.001
    opaque_min: float = 0.003
    opaque_max: float = 0.6

    class Config:
        env_file = ".env"


settings = Settings()