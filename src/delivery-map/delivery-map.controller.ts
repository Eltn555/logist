import { Controller, Get, Post, Query, Body, Res } from '@nestjs/common';
import { Response } from 'express';
import { join } from 'path';
import { readFileSync } from 'fs';
import { DeliveryMapService } from './delivery-map.service';
import { GetLocationsDto } from './dto/get-locations.dto';
import { SendFormDto } from './dto/send-form.dto';

@Controller('delivery-map')
export class DeliveryMapController {
  constructor(private readonly deliveryMapService: DeliveryMapService) {}

  @Get()
  getMap(@Res() res: Response) {
    const htmlPath = join(__dirname, 'delivery-map.html');
    const apiKey = encodeURIComponent(process.env.YANDEX_MAPS_API_KEY ?? '');
    const html = readFileSync(htmlPath, 'utf-8').replace(
      '__YANDEX_MAPS_API_KEY__',
      apiKey,
    );
    res.type('text/html').send(html);
  }

  @Get('locations')
  getLocations(@Query() dto: GetLocationsDto) {
    return this.deliveryMapService.getLocations(dto);
  }

  @Get('google-sheets')
  getGoogleSheetsTable() {
    return this.deliveryMapService.getGoogleSheetsTable();
  }

  @Post('send-form')
  async sendForm(@Body() dto: SendFormDto) {
    await this.deliveryMapService.sendForm(dto);
    return {
      success: true,
      message: 'Delivery form sent to Telegram successfully',
    };
  }
}
