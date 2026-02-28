import { Injectable, Logger } from '@nestjs/common';
import { GetLocationsDto } from './dto/get-locations.dto';
import dayjs from 'dayjs';
import {
  LocationsResponse,
  Order,
} from './interfaces/delivery-map.interface';
import { GoogleSheetsConfig } from './config/google-sheets.config';

@Injectable()
export class DeliveryMapService {
  private readonly logger = new Logger(DeliveryMapService.name);
  private readonly mockLocations: Order[] = [
    {
      coordinate: [41.3316, 69.5984],
      address: 'Yunusobod',
      id: 'L001',
      status: 'incomplete',
      date: '2026-02-28',
      time: '09:00-10:00',
      name: 'John Doe',
      phone: '+998901234567',
    },
    {
      coordinate: [41.3698, 69.6047],
      address: 'Chilonzor',
      id: 'L002',
      status: 'completed',
      date: '2026-02-28',
      time: '10:00-11:00',
      name: 'Jane Doe',
      phone: '+998901234568',
    },
    {
      coordinate: [41.3861, 69.2389],
      address: 'Olmazor',
      id: 'L003',
      status: 'incomplete',
      date: '2026-02-28',
      time: '11:00-12:00',
      name: 'John Doe',
      phone: '+998901234569',
    },
    {
      coordinate: [41.3947, 69.2361],
      address: 'Uchtepa',
      id: 'L004',
      status: 'completed',
      date: '2026-02-28',
      time: '12:00-13:00',
      name: 'John Doe',
      phone: '+998901234570',
    },
    {
      coordinate: [41.3425, 69.2850],
      address: 'Chilonzor - 2',
      id: 'L005',
      status: 'incomplete',
      date: '2026-02-28',
      time: '13:00-14:00',
      name: 'John Doe',
      phone: '+998901234571',
    }
  ];

  getLocations(dto: GetLocationsDto): LocationsResponse {
    // Set default date to today if not provided using dayjs
    const today = dayjs().format('YYYY-MM-DD');
    const filterDate = dto.date ? dayjs(dto.date).format('YYYY-MM-DD') : today;
    const status = dto.status || 'incomplete';

    // Filter by date - normalize all dates to YYYY-MM-DD format
    let filteredLocations = this.mockLocations.filter((loc) => {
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
    if (dto.time) {
      filteredLocations = filteredLocations.filter(
        (loc) => loc.time === dto.time,
      );
    }

    return {
      success: true,
      date: filterDate,
      status: status,
      time: dto.time || 'all',
      count: filteredLocations.length,
      locations: filteredLocations,
    };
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
      // Assuming columns: A=ID, B=Latitude, C=Longitude, D=Address, E=Status, F=Date, G=Time, H=Name, I=Phone
      const orders: Order[] = rows.map((row, index) => {
        try {
          return {
            id: row[0] || `ORDER-${index + 1}`,
            coordinate: [
              parseFloat(row[1]) || 0,
              parseFloat(row[2]) || 0,
            ] as [number, number],
            address: row[3] || '',
            status: row[4] || 'incomplete',
            date: row[5] || dayjs().format('YYYY-MM-DD'),
            time: row[6] || '',
            name: row[7] || '',
            phone: row[8] || '',
          };
        } catch (error) {
          this.logger.error(`Error mapping row ${index + 1}:`, error);
          return null;
        }
      }).filter((order): order is Order => order !== null);

      return orders;
    } catch (error) {
      this.logger.error('Error fetching Google Sheets data:', error);
      throw error;
    }
  }
}
