import { Module } from '@nestjs/common';
import { DeliveryMapController } from './delivery-map.controller';
import { DeliveryMapService } from './delivery-map.service';
import { TelegramBotService } from './telegram-bot.service';

@Module({
  controllers: [DeliveryMapController],
  providers: [DeliveryMapService, TelegramBotService],
})
export class DeliveryMapModule {}
