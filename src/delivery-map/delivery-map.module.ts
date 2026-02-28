import { Module } from '@nestjs/common';
import { DeliveryMapController } from './delivery-map.controller';
import { DeliveryMapService } from './delivery-map.service';

@Module({
  controllers: [DeliveryMapController],
  providers: [DeliveryMapService],
})
export class DeliveryMapModule {}
