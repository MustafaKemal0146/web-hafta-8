import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(private readonly config: ConfigService) {}

  async notifyEventCreated(payload: {
    event: 'event.created';
    data: { id: number; title: string; date: string };
  }) {
    const url = this.config.get<string>('GO_WEBHOOK_URL');
    const secret = this.config.get<string>('WEBHOOK_SECRET', 'change-me');
    if (!url) return;

    const body = JSON.stringify(payload);
    const signature = `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;

    try {
      await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Signature': signature,
        },
        body,
      });
    } catch (error) {
      this.logger.warn(`Webhook delivery failed: ${(error as Error).message}`);
    }
  }
}
