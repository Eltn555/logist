# Telegram Bot Integration Setup

## 📋 Overview

This guide will help you set up a Telegram bot to receive delivery notifications in your Telegram group.

## 🤖 Step 1: Create a Telegram Bot

1. Open Telegram and search for **@BotFather**
2. Start a chat and send `/newbot`
3. Follow the instructions:
   - Choose a name for your bot (e.g., "LETÕ Delivery Bot")
   - Choose a username (must end in 'bot', e.g., "leto_delivery_bot")
4. **Save the API Token** - You'll receive something like:
   ```
   123456789:ABCdefGHIjklMNOpqrsTUVwxyz1234567890
   ```

## 📱 Step 2: Get Your Group Chat ID

### Method 1: Using Bot

1. Create a Telegram group (or use existing one)
2. Add your bot to the group
3. Make the bot an **admin** (required to send messages)
4. Send any message in the group
5. Visit this URL in your browser (replace YOUR_BOT_TOKEN):
   ```
   https://api.telegram.org/botYOUR_BOT_TOKEN/getUpdates
   ```
6. Look for `"chat":{"id":-1001234567890` in the response
7. **Copy the chat ID** (including the minus sign if present)

### Method 2: Using @userinfobot

1. Add @userinfobot to your group
2. It will automatically show you the group ID
3. Copy the ID (e.g., `-1001234567890`)

## ⚙️ Step 3: Configure Environment Variables

Add these variables to your `.env` file:

```env
# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz1234567890
GROUP_ID=-1001234567890
```

**Important Notes:**
- Keep these values **SECRET** - never commit to git!
- The chat ID for groups usually starts with `-100`
- Make sure the bot is an **admin** in the group

## 📝 Step 4: Test the Integration

### Using cURL:

```bash
curl -X POST http://localhost:3000/delivery-map/send-form \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "L60-310",
    "phoneNumber": "+998901234567",
    "coordinates": "41.280373, 69.246750"
  }'
```

### Using JavaScript (Frontend):

```javascript
const response = await fetch('/delivery-map/send-form', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    orderId: 'L60-310',
    phoneNumber: '+998901234567',
    coordinates: '41.280373, 69.246750'
  })
});

const result = await response.json();
console.log(result); // { success: true, message: '...' }
```

## 📬 What Gets Sent to Telegram

When you call the `/send-form` endpoint, the bot will send:

### 1. Message:
```
Доставка от "LETÕ" - L60-310

📞 Номер ресторана:
+998 99 070 22 77

💰 Оплата по кредиту

📱 Номер клиента:
+998901234567

Точка Б: локация

🕒 Время: ближ
```

### 2. Location Pin:
- The bot will then send a map location using the provided coordinates
- This opens in Telegram's map view

## 🔧 API Endpoint Details

**Endpoint:** `POST /delivery-map/send-form`

**Request Body:**
```json
{
  "orderId": "L60-310",              // Required: Order ID
  "phoneNumber": "+998901234567",    // Required: Client phone number
  "coordinates": "41.280373, 69.246750"  // Required: Latitude, Longitude
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Delivery form sent to Telegram successfully"
}
```

**Error Response (400/500):**
```json
{
  "statusCode": 400,
  "message": ["orderId should not be empty"],
  "error": "Bad Request"
}
```

## ❗ Troubleshooting

### Bot doesn't send messages:
- ✅ Check if bot is added to the group
- ✅ Make sure bot is an **admin** in the group
- ✅ Verify TELEGRAM_BOT_TOKEN is correct
- ✅ Verify GROUP_ID is correct (including minus sign)

### "Chat not found" error:
- The chat ID is wrong or the bot was removed from the group
- Try getting the chat ID again

### Invalid coordinates:
- Coordinates must be in format: `"latitude, longitude"`
- Example: `"41.280373, 69.246750"`
- Latitude: -90 to 90
- Longitude: -180 to 180

### API Token invalid:
- Create a new bot with @BotFather
- Get a fresh token

## 🔒 Security Notes

1. **Never commit** your bot token to git
2. Add to `.gitignore`:
   ```
   .env
   ```
3. Use different tokens for development and production
4. Regenerate token if compromised (via @BotFather)

## 🤖 Bot Listener Feature

The bot automatically listens for messages from private users and responds intelligently:

### 📍 Send Coordinates → Get Location Pin

**You send (text):**
```
41.280373, 69.246750
```

**Bot responds:**
- Sends a location pin on the map

### 🗺️ Send Location → Get Coordinates

**You send:**
- Share your location using Telegram's location feature

**Bot responds (text):**
```
📍 Координаты:
Широта: 41.280373
Долгота: 69.246750

Формат: 41.280373, 69.246750
```

### ℹ️ Other Messages

- Photos, files, videos, stickers → **Ignored** (no response)
- Random text → **Ignored** (no response)
- Group messages → **Ignored** (only responds to private chats)

### ✅ Valid Coordinate Formats

```
41.280373, 69.246750    ✅
41.280373,69.246750     ✅
-41.280373, -69.246750  ✅
41.280373 , 69.246750   ✅ (spaces are fine)
```

### ❌ Invalid Formats

```
41.280373               ❌ (missing longitude)
41.280373/69.246750     ❌ (wrong separator)
91.280373, 69.246750    ❌ (latitude out of range)
41.280373, 181.246750   ❌ (longitude out of range)
```

## 📚 Additional Resources

- [Telegram Bot API Documentation](https://core.telegram.org/bots/api)
- [BotFather Commands](https://core.telegram.org/bots#botfather)
- [node-telegram-bot-api](https://github.com/yagop/node-telegram-bot-api)
