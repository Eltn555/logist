# Google Sheets Integration Setup

## 📋 Prerequisites

1. **Google Cloud Project** with Sheets API enabled
2. **Service Account** credentials JSON file
3. **Google Sheet** with delivery data

## 🔧 Setup Steps

### 1. Create Google Cloud Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google Sheets API
4. Create a Service Account:
   - Go to "IAM & Admin" → "Service Accounts"
   - Click "Create Service Account"
   - Give it a name (e.g., "delivery-map-service")
   - Grant it "Viewer" role
   - Create and download JSON key

### 2. Share Your Google Sheet

1. Open your Google Sheet
2. Click "Share" button
3. Add the service account email (found in JSON key file)
4. Give it "Viewer" permissions

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
# Google Sheets Configuration
GOOGLE_SHEET_ID=your_spreadsheet_id_here
GOOGLE_SHEET_RANGE=Sheet1!A2:Y
GOOGLE_APPLICATION_CREDENTIALS=./config/service-account-key.json

# Server Configuration
PORT=3000
```

**How to get GOOGLE_SHEET_ID:**
- From your Google Sheet URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`
- Copy the {SHEET_ID} part

### 4. Place Service Account Key

1. Create a `config` folder in project root
2. Place your downloaded JSON key file as `service-account-key.json`
3. **Important:** Add this to `.gitignore` to keep it secure!

## 📊 Google Sheet Structure

Your sheet should have these columns (A-Y):

| Column | Field | Description | Example |
|--------|-------|-------------|---------|
| A | ID | Order ID | L001 |
| B | Latitude | Coordinate lat | 41.3316 |
| C | Longitude | Coordinate lng | 69.5984 |
| D | Address | Delivery address | Yunusobod district |
| E | Status | Order status | incomplete/completed |
| F | Date | Delivery date | 2026-02-28 |
| G | Time | Time slot | 09:00-10:00 |
| H | Name | Customer name | John Doe |
| I | Phone | Customer phone | +998901234567 |
| J-Y | Extra | Additional fields | (optional) |

**Note:** Row 1 should contain headers. Data starts from row 2.

## 🚀 Usage in Code

```typescript
// Fetch all data from Google Sheets
const orders = await this.deliveryMapService.getGoogleSheetsTable();

// The service will automatically:
// - Fetch all rows (up to 1000 rows easily handled)
// - Parse and map to Order interface
// - Log success/errors
```

## 🔒 Security Notes

1. **Never commit** service account JSON to git
2. Add to `.gitignore`:
   ```
   .env
   config/service-account-key.json
   ```
3. Use environment variables for sensitive data
4. Grant minimal permissions (Viewer only)

## ❗ Troubleshooting

**Error: "Unable to read spreadsheet"**
- Check if service account email has access to the sheet
- Verify GOOGLE_SHEET_ID is correct

**Error: "Authentication failed"**
- Check if service account JSON path is correct
- Verify file exists and is valid JSON

**Empty data returned**
- Check GOOGLE_SHEET_RANGE matches your sheet name
- Ensure data starts from row 2 (row 1 = headers)
