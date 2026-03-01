import { google } from 'googleapis';
import { GoogleAuth } from 'google-auth-library';

export class GoogleSheetsConfig {
  private static sheets = google.sheets('v4');

  static async getAuth(): Promise<GoogleAuth> {
    // Option 1: Service Account (Recommended for production)
    const auth = new google.auth.GoogleAuth({
      keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS, // Path to your service account JSON
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    return auth;
  }
  
  static async getSheetsClient() {
    const auth = await this.getAuth();
    return google.sheets({ version: 'v4', auth });
  }

  static getSpreadsheetId() {
    return process.env.GOOGLE_SHEET_ID || '';
  }

  static getSheetRange() {
    // Default range: A2:Y (starts from row 2, assuming row 1 is headers)
    return process.env.GOOGLE_SHEET_RANGE || 'Sheet1!A2:Y';
  }
}
