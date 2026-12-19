// The message dialog posts here. It's a route of its own because the board layout has no path,
// so a POST to /board goes to the board's index page, which has no action, and fails with a 405.
import type { RgbColor } from '@/app/components/board/utils';

import { BOARD_HEIGHT, BOARD_WIDTH, hexToRgb } from '@/app/components/board/utils';
import config from '@/config';
import { ZSubmittedMessageData } from '@/types/board';

import type { Route } from './+types/message';

type MessageData = {
  action: 'message';
  token: string;
  type?: 'pixel' | 'text';
  pixels?: ({ x: number; y: number; r: number; g: number; b: number })[];
  message?: string;
  messageColor?: RgbColor | null;
};

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const values = Object.fromEntries(formData.entries());
  // console.log('values', values);

  const validatedData = ZSubmittedMessageData.safeParse(values);

  if (!validatedData.success) {
    return { ok: false };
  }

  console.log('formData', formData);

  const messageData: MessageData = {
    action: 'message',
    token: config.SERVER_TOKEN as string,
  };

  if (validatedData.data.mode === 'freestyle') {
    const pixels = validatedData.data.pixels;
    const paintedPixels = typeof pixels === 'string' ? JSON.parse(pixels) : [];

    const convertedPixels = [];

    for (let row = 0; row < BOARD_HEIGHT; row += 1) {
      for (let column = 0; column < BOARD_WIDTH; column += 1) {
        const matchingPixel = paintedPixels[row * BOARD_WIDTH + column];

        if (!matchingPixel) {
          continue;
        }

        const convertedColor = hexToRgb(matchingPixel);

        if (!convertedColor) {
          continue;
        }

        convertedPixels.push({ ...convertedColor, x: column, y: row });
      }
    }

    messageData.type = 'pixel';
    messageData.pixels = convertedPixels;
  }
  else {
    const message = validatedData.data.text;

    messageData.type = 'text';
    messageData.message = message || '';
    messageData.messageColor = hexToRgb(validatedData.data.textColor) || null;
  }

  // console.log(messageData);

  try {
    const response = await fetch(`${config.HEHER_SERVER_URL}/board`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(messageData),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error(`Heher-Server rejected the message: ${response.status}`);
      return { ok: false };
    }
  }
  catch (error) {
    console.error('Couldn\'t reach Heher-Server to send the message:', error);
    return { ok: false };
  }

  // console.log(response);

  return { ok: true };
}
