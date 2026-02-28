import { Controller, Get, Query, Res } from '@nestjs/common';
import { Response } from 'express';
import { join } from 'path';
import { readFileSync } from 'fs';
import { DeliveryMapService } from './delivery-map.service';
import { GetLocationsDto } from './dto/get-locations.dto';

@Controller('delivery-map')
export class DeliveryMapController {
  constructor(private readonly deliveryMapService: DeliveryMapService) {}

  @Get()
  getMap(@Res() res: Response) {
    const htmlPath = join(__dirname, 'delivery-map.html');
    const html = readFileSync(htmlPath, 'utf-8');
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
}
