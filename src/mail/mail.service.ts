import { Injectable, InternalServerErrorException } from '@nestjs/common';
import nodemailer from 'nodemailer';
import type { SendMailDto } from './dto/send-mail.dto';

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  return 'SMTP send failed';
}

function getErrorProp(err: unknown, key: string): unknown {
  return typeof err === 'object' && err !== null && key in err
    ? (err as Record<string, unknown>)[key]
    : undefined;
}

@Injectable()
export class MailService {
  private transporter = nodemailer.createTransport({
    host: process.env.MS_SMTP_HOST || 'smtp.office365.com',
    port: Number(process.env.MS_SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.MS_SMTP_USER,
      pass: process.env.MS_SMTP_PASS,
    },
    requireTLS: true,
    logger: true,
    debug: true,
  });

  async send(dto: SendMailDto) {
    try {
      const info = await this.transporter.sendMail({
        from: `"Lifescape" <${process.env.MS_SMTP_USER}>`,
        to: dto.to,
        subject: dto.subject,
        html: dto.html,
        headers: dto.traceId ? { 'X-Trace-Id': dto.traceId } : undefined,
      });

      return {
        ok: true,
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected,
      };
    } catch (err: unknown) {
      throw new InternalServerErrorException({
        ok: false,
        provider: 'microsoft_smtp',
        message: getErrorMessage(err),
        code: getErrorProp(err, 'code'),
        response: getErrorProp(err, 'response'),
      });
    }
  }
}
