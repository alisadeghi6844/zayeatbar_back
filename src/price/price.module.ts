import { Module } from '@nestjs/common';
import { PriceController } from './price.controller';
import { PriceService } from './price.service';
import { ScrapDbService } from './scrap-db/scrap-db.service';

@Module({
  imports: [],
  controllers: [PriceController],
  providers: [PriceService, ScrapDbService],
})
export class PriceModule {}
