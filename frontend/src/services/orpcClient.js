import { createORPCClient } from '@orpc/client';
import { RPCLink } from '@orpc/client/fetch';
import { env } from '../config/env.js';

const link = new RPCLink({
  url: env.orpcUrl,
});

/**
 * Shared oRPC client communicating with the Express + oRPC backend router.
 */
export const orpcClient = createORPCClient(link);

/**
 * Formats a Celsius temperature into °C or °F for display.
 */
export function formatTemperature(tempC, unit = 'C') {
  if (tempC === null || tempC === undefined || Number.isNaN(tempC)) {
    return '--';
  }
  const value = unit === 'F' ? (tempC * 9) / 5 + 32 : tempC;
  return `${Math.round(value)}°${unit}`;
}
