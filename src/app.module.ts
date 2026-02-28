import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DeliveryMapModule } from './delivery-map/delivery-map.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DeliveryMapModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
