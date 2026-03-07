import { Injectable, Logger } from '@nestjs/common';
import { GetLocationsDto } from './dto/get-locations.dto';
import * as dayjs from 'dayjs';
import {
  LocationsResponse,
  Order,
} from './interfaces/delivery-map.interface';
import { GoogleSheetsConfig } from './config/google-sheets.config';
import { SendFormDto } from './dto/send-form.dto';
import { TelegramBotService } from './telegram-bot.service';

@Injectable()
export class DeliveryMapService {
  private readonly logger = new Logger(DeliveryMapService.name);

  constructor(private readonly telegramBotService: TelegramBotService) {}

  async getLocations(dto: GetLocationsDto): Promise<LocationsResponse> {
    const { date, time, status = 'incomplete' } = dto;
    // Set default date to today if not provided using dayjs
    const today = dayjs().format('YYYY-MM-DD');
    const filterDate = date ? dayjs(date).format('YYYY-MM-DD') : today;

    const sheetLocations = await this.getGoogleSheetsTable();

    // Filter by date - normalize all dates to YYYY-MM-DD format
    let filteredLocations = sheetLocations.filter((loc) => {
      const locationDate = dayjs(loc.date).format('YYYY-MM-DD');
      return locationDate === filterDate;
    });

    // Filter by status
    if (status !== 'all') {
      filteredLocations = filteredLocations.filter(
        (loc) => loc.status === status,
      );
    }

    // Filter by time if provided
    // sample time: 08:00-09:00
    // accepts: 8:00, 8:01, 8:59, 9:00, 9:30, 9:59 (2 hours from start)
    // not accepts: 10:00, 10:01, 10:30, 12:00, etc.
    if (time && time !== 'all') {
      filteredLocations = filteredLocations.filter((loc) => {
        if (!loc.time) return false;

        // Parse the time range (e.g., "08:00-09:00" or "8:00-9:00")
        const timeRangeParts = time.split('-');
        if (timeRangeParts.length !== 2) {
          // If not a range, do exact match
          return loc.time === time;
        }

        // Extract start hour from the range (e.g., "08:00" -> 8)
        const startHourStr = timeRangeParts[0].trim().split(':')[0];
        const startHour = parseInt(startHourStr, 10);

        // Extract hour from location time (e.g., "8:00" -> 8, "8:30" -> 8, "08:00" -> 8)
        const locationTimeStr = loc.time.trim().split(':')[0];
        const locationHour = parseInt(locationTimeStr, 10);

        // Check if location hour is within 2 hours from start hour
        // This means 08:00-09:00 will match 8:00, 8:30, 9:00, 9:59 but NOT 10:00
        return locationHour >= startHour && locationHour < startHour + 2;
      });
    }

    const locationsWithCoordinates = filteredLocations.filter(loc => loc.coordinate[0] !== 0 && loc.coordinate[1] !== 0);
    const locationsWithoutCoordinates = filteredLocations.filter(loc => loc.coordinate[0] === 0 && loc.coordinate[1] === 0);

    return {
      success: true,
      date: filterDate,
      status: status,
      time: dto.time ?? 'all',
      count: filteredLocations.length,
      allDeliveries: sheetLocations.length,
      allCompletedDeliveries: sheetLocations.filter(loc => loc.status === 'completed').length,
      allIncompleteDeliveries: sheetLocations.filter(loc => loc.status === 'incomplete').length,
      locations: locationsWithCoordinates,
      deliveries: locationsWithoutCoordinates,
    };
  }

  /**
   * Sends a form to the API
   * @param dto - SendFormDto
   * @returns void
   */
  async sendForm(dto: SendFormDto): Promise<void> {
    const { orderId, phoneNumber, coordinates } = dto;

    try {
      await this.telegramBotService.sendDeliveryForm(
        orderId,
        phoneNumber,
        coordinates,
      );
    } catch (error) {
      this.logger.error('Error sending form to Telegram:', error);
      throw error;
    }
  }

  /**
   * Fetches all data from Google Sheets
   * @returns Array of orders from Google Sheets
   */
  async getGoogleSheetsTable(): Promise<Order[]> {
    try {
      const sheets = await GoogleSheetsConfig.getSheetsClient();
      const spreadsheetId = GoogleSheetsConfig.getSpreadsheetId();
      const range = GoogleSheetsConfig.getSheetRange();

      this.logger.log(`Fetching data from Google Sheets: ${spreadsheetId}`);

      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range,
      });

      const rows = response.data.values;

      if (!rows || rows.length === 0) {
        this.logger.warn('No data found in Google Sheets');
        return [];
      }

      this.logger.log(`Fetched ${rows.length} rows from Google Sheets`);

      // Map rows to Order interface
      // Assuming columns: A=ID, E=Date, F=Time, H=Product, I=Name, L=Phone, M=Address, V=Status, Y='Latitude, Longitude'
      const orders: Order[] = rows
        .map((row, index) => {
          try {
            // Check if required fields are not empty
            // row[24] = coordinate, row[12] = address, row[11] = receiver
            const hasReceiver = row[11] && row[11].trim() !== '';

            // Skip this row if any required field is empty
            if (!hasReceiver) {
              return null;
            }

            // Convert date from Google Sheets format to 'YYYY-MM-DD'
            let date = '';
            if (row[4]) {
              const rawDate = row[4].toString().trim();
              
              // Check if date is in DD.MM.YYYY format (28.02.2026)
              const ddmmyyyyMatch = rawDate.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
              if (ddmmyyyyMatch) {
                const [, day, month, year] = ddmmyyyyMatch;
                date = `${year}-${month}-${day}`;
              } else {
                // Try parsing with dayjs for other formats
                const parsedDate = dayjs(rawDate);
                if (parsedDate.isValid()) {
                  date = parsedDate.format('YYYY-MM-DD');
                }
              }
            }

            // Parse coordinate from string "41.280373, 69.246750" to array [41.280373, 69.246750]
            let coordinate: [number, number] = [0, 0];
            if (row[24] && typeof row[24] === 'string') {
              const coords = row[24].split(',').map(c => parseFloat(c.trim()));
              if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
                coordinate = [coords[0], coords[1]];
              }
            }

            const status = row[21] == 'FALSE' || row[21] == 'false' || row[21] == '' ? 'incomplete' : 'completed';

            return {
              id: row[0] || ``,
              coordinate: coordinate,
              address: row[12] || '',
              status: status, // boolean value
              date: date || '',
              time: row[5] || '',
              client: row[8] + ' Тел:' + row[10] || '',
              reciever: row[11] || '',
              product: row[7] + ' - ' + row[15] + 'шт' || '',
            };
          } catch (error) {
            this.logger.error(`Error mapping row ${index + 2}:`, error);
            return null;
          }
        })
        .filter((order): order is Order => order !== null);

      return orders;
    } catch (error) {
      this.logger.error('Error fetching Google Sheets data:', error);
      throw error;
    }
  }
}
