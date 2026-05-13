// utils/zip-file.filter.ts
import { BadRequestException } from '@nestjs/common';

export const zipOnlyFilter = (
  req: any,
  file: Express.Multer.File,
  cb: Function,
) => {
  if (!file.originalname.toLowerCase().endsWith('.zip')) {
    return cb(
      new BadRequestException('Chỉ cho phép upload file .zip'),
      false,
    );
  }
  cb(null, true);
};
