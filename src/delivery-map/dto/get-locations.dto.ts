import { IsOptional, IsString, IsIn, IsDateString } from 'class-validator';
import { DeliveryStatus } from '../interfaces/delivery-map.interface';

export class GetLocationsDto {
  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  time?: string;

  @IsOptional()
  @IsIn(['incomplete', 'completed', 'all'])
  status?: DeliveryStatus = 'incomplete';
}
