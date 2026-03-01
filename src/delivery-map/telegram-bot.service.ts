import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { TelegramConfig } from './config/telegram.config';

@Injectable()
export class TelegramBotService implements OnModuleInit {
  private readonly logger = new Logger(TelegramBotService.name);
  private bot: any;

  onModuleInit() {
    try {
      // Get bot instance with polling enabled for receiving messages
      const token = process.env.TELEGRAM_BOT_TOKEN;
      
      if (!token) {
        this.logger.warn('TELEGRAM_BOT_TOKEN not found. Bot listener will not start.');
        return;
      }

      // Import TelegramBot dynamically
      const TelegramBot = require('node-telegram-bot-api');
      this.bot = new TelegramBot(token, { polling: true });

      this.logger.log('Telegram bot listener started');
      this.setupMessageHandlers();
    } catch (error) {
      this.logger.error('Failed to initialize Telegram bot:', error);
    }
  }

  private setupMessageHandlers() {
    // Handle text messages (coordinates)
    this.bot.on('message', async (msg: any) => {
      // Only respond to private chats, ignore group messages
      if (msg.chat.type !== 'private') {
        return;
      }

      // Handle location messages
      if (msg.location) {
        await this.handleLocationMessage(msg);
        return;
      }

      // Handle text messages (potential coordinates)
      if (msg.text) {
        await this.handleTextMessage(msg);
        return;
      }

      // Ignore all other message types (files, photos, etc.)
    });

    this.logger.log('Message handlers setup complete');
  }

  private async handleLocationMessage(msg: any) {
    try {
      const { latitude, longitude } = msg.location;
      const chatId = msg.chat.id;

      // Send coordinates as text with monospace formatting
      const coordinatesText = `📍 Координаты:\nШирота: ${latitude}\nДолгота: ${longitude}\n\nФормат:\n\`${latitude}, ${longitude}\``;
      
      await this.bot.sendMessage(chatId, coordinatesText, { parse_mode: 'Markdown' });
      
      this.logger.log(`Sent coordinates to user ${chatId}: ${latitude}, ${longitude}`);
    } catch (error) {
      this.logger.error('Error handling location message:', error);
    }
  }

  private async handleTextMessage(msg: any) {
    try {
      const text = msg.text.trim();
      const chatId = msg.chat.id;

      // Check if the text is coordinates (format: "41.280373, 69.246750")
      const coordinatePattern = /^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/;
      const match = text.match(coordinatePattern);

      if (match) {
        const latitude = parseFloat(match[1]);
        const longitude = parseFloat(match[2]);

        // Validate coordinate ranges
        if (latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180) {
          // Send location pin
          await this.bot.sendLocation(chatId, latitude, longitude);
          
          this.logger.log(`Sent location to user ${chatId}: ${latitude}, ${longitude}`);
        } else {
          // Invalid coordinate ranges
          await this.bot.sendMessage(
            chatId, 
            '❌ Неверные координаты. Широта должна быть от -90 до 90, долгота от -180 до 180.'
          );
        }
      }
      // If not coordinates, ignore (don't respond)
    } catch (error) {
      this.logger.error('Error handling text message:', error);
    }
  }

  // Method to send delivery form (used by DeliveryMapService)
  async sendDeliveryForm(orderId: string, phoneNumber: string, coordinates: string) {
    try {
      const chatId = TelegramConfig.getChatId();
      let formattedPhoneNumber = phoneNumber.replace('+', '');
      if (formattedPhoneNumber.length === 9) {
        formattedPhoneNumber = '998' + formattedPhoneNumber;
      }
      formattedPhoneNumber = formattedPhoneNumber.replace(/\s/g, '');
      formattedPhoneNumber = formattedPhoneNumber.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');

      // Format the delivery message
      const message = `Доставка от "LETÕ" - ${orderId}

📞 Номер ресторана:
+998 99 070 22 77

💰 Оплата по кредиту

📱 Номер клиента:
+${formattedPhoneNumber}

Точка Б: локация

🕒 Время: ближ`;

      // Send the formatted message
      await this.bot.sendMessage(chatId, message);

      // Parse and send coordinates
      const coordParts = coordinates.split(',').map((c) => c.trim());
      if (coordParts.length === 2) {
        const latitude = parseFloat(coordParts[0]);
        const longitude = parseFloat(coordParts[1]);

        if (!isNaN(latitude) && !isNaN(longitude)) {
          await this.bot.sendLocation(chatId, latitude, longitude);
          this.logger.log(`Delivery form sent to Telegram for order ${orderId}`);
        } else {
          throw new Error('Invalid coordinates format');
        }
      } else {
        throw new Error('Invalid coordinates format');
      }
    } catch (error) {
      this.logger.error('Error sending delivery form:', error);
      throw error;
    }
  }
}
