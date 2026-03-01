import * as TelegramBot from 'node-telegram-bot-api';

export class TelegramConfig {
  private static bot: TelegramBot | null = null;

  static getBot(): TelegramBot {
    if (!this.bot) {
      const token = process.env.TELEGRAM_BOT_TOKEN;
      
      if (!token) {
        throw new Error('TELEGRAM_BOT_TOKEN is not defined in environment variables');
      }

      // @ts-ignore - CommonJS module import
      this.bot = new TelegramBot(token, { polling: false });
    }

    return this.bot;
  }

  static getChatId(): string {
    const chatId = process.env.GROUP_ID;
    
    if (!chatId) {
      throw new Error('GROUP_ID is not defined in environment variables');
    }

    return chatId;
  }
}
