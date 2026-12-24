import { networkInterfaces } from "node:os";

/**
 * This laptop's address on the home Wi-Fi, in development only. A phone
 * cannot open the laptop's localhost, so the QR codes need it.
 */
export function lanHost(): string | null {
  if (process.env.NODE_ENV !== "development") return null;
  const nets = networkInterfaces();
  const addresses = [...(nets.en0 ?? []), ...Object.values(nets).flatMap((n) => n ?? [])];
  return (
    addresses.find(
      (a) => a.family === "IPv4" && !a.internal && /^(192\.168|10)\./.test(a.address),
    )?.address ?? null
  );
}
