import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'سرور با موفقیت روی پورت 4000 راه‌اندازی شد! 🚀';
  }
}
