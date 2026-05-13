import { NestFactory, Reflector } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common"; // 🔥 THÊM MỚI
import cookieParser from "cookie-parser";
import { ForceChangePasswordGuard } from "./auth/Guard/ForceChangePasswordGuard";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Prefix cho API
  app.setGlobalPrefix("api");

  // 2. Cookie Parser - Bắt buộc để đọc JWT từ Cookie
  app.use(cookieParser());

  // 3. Validation Pipe - 🔥 QUAN TRỌNG NHẤT
  // Giúp thực thi các ràng buộc trong CreateDeadlineDto
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Loại bỏ các field không khai báo trong DTO
      transform: true, // Tự động convert string "1" -> number 1
      forbidNonWhitelisted: false, // Báo lỗi nếu gửi thừa field
      transformOptions: {
        enableImplicitConversion: true, // Hỗ trợ convert kiểu dữ liệu ngầm định
      },
    })
  );

  // 4. Cấu hình CORS
  app.enableCors({
    origin: [
      "http://localhost:5173",
      "http://10.174.17.237/:5173", // IP máy FE của bạn
    ],
    credentials: true, 
    methods: "GET,POST,PUT,DELETE,PATCH",
    allowedHeaders: "Content-Type, Authorization, Accept",
  });

  // 5. Global Guards
  // Lưu ý: Nếu ForceChangePasswordGuard cần inject Service, 
  // hãy cân nhắc dùng app.get(ForceChangePasswordGuard) thay vì 'new'
  app.useGlobalGuards(new ForceChangePasswordGuard());

  // 6. Listen trên 0.0.0.0 để các thiết bị trong mạng LAN (IP 172.20...) truy cập được
  await app.listen(3000, "0.0.0.0");
  console.log(`🚀 Server is running on: ${await app.getUrl()}`);
}
bootstrap();