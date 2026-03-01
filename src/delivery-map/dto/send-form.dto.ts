import { IsString, IsNotEmpty, IsPhoneNumber, IsNumber } from 'class-validator';

export class SendFormDto {
    // sample data: L60-310
    @IsString()
    @IsNotEmpty()
    orderId: string;

    // sample data: +998901234567
    @IsNumber()
    @IsNotEmpty()
    phoneNumber: string;

    // sample data: '62.231123, 42.231123'
    @IsString()
    @IsNotEmpty()
    coordinates: string;
}