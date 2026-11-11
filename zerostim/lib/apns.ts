import "server-only";
import { connect, type ClientHttp2Session } from "node:http2";
import { createPrivateKey, sign } from "node:crypto";

// Native iPhone notifications through Apple Push Notification service (APNs).
// Needs an APNs key from the Apple Developer account:
//   APNS_KEY_ID, APNS_TEAM_ID, APNS_KEY (the .p8 file contents), APNS_BUNDLE_ID.
// APNS_SANDBOX=1 sends to Apple's test server (apps run straight from Xcode).
// TestFlight and App Store builds use the normal server.

export const apnsConfigured = () =>
  Boolean(process.env.APNS_KEY_ID && process.env.APNS_TEAM_ID && process.env.APNS_KEY && process.env.APNS_BUNDLE_ID);

let jwt: { token: string; at: number } | null = null;

function b64url(v: Buffer | string) {
  return Buffer.from(v).toString("base64url");
}

/** Apple's provider token. Reused for 50 minutes (Apple allows up to 60). */
function providerToken(): string {
  if (jwt && Date.now() - jwt.at < 50 * 60 * 1000) return jwt.token;
  const header = b64url(JSON.stringify({ alg: "ES256", kid: process.env.APNS_KEY_ID }));
  const iat = Math.floor(Date.now() / 1000);
  const claims = b64url(JSON.stringify({ iss: process.env.APNS_TEAM_ID, iat }));
  // Env vars often store the key's line breaks as "\n".
  const key = createPrivateKey(process.env.APNS_KEY!.replace(/\\n/g, "\n"));
  const sig = sign("sha256", Buffer.from(`${header}.${claims}`), { key, dsaEncoding: "ieee-p1363" });
  jwt = { token: `${header}.${claims}.${b64url(sig)}`, at: Date.now() };
  return jwt.token;
}

export type ApnsResult = { ok: true } | { ok: false; status: number; reason: string; gone: boolean };

function host() {
  return process.env.APNS_SANDBOX === "1" ? "https://api.sandbox.push.apple.com" : "https://api.push.apple.com";
}

function send(session: ClientHttp2Session, deviceToken: string, payload: string): Promise<ApnsResult> {
  return new Promise((resolve) => {
    const req = session.request({
      ":method": "POST",
      ":path": `/3/device/${deviceToken}`,
      authorization: `bearer ${providerToken()}`,
      "apns-topic": process.env.APNS_BUNDLE_ID!,
      "apns-push-type": "alert",
      "apns-priority": "10",
      "apns-expiration": String(Math.floor(Date.now() / 1000) + 60 * 60 * 12),
      "content-type": "application/json",
    });
    let status = 0;
    let body = "";
    req.on("response", (h) => (status = Number(h[":status"])));
    req.setEncoding("utf8");
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      if (status === 200) return resolve({ ok: true });
      let reason = "";
      try { reason = JSON.parse(body).reason ?? ""; } catch {}
      // The app was deleted or the token is stale: forget this device.
      const gone = status === 410 || reason === "BadDeviceToken" || reason === "Unregistered" || reason === "DeviceTokenNotForTopic";
      resolve({ ok: false, status, reason, gone });
    });
    req.on("error", (e) => resolve({ ok: false, status: 0, reason: String(e), gone: false }));
    req.setTimeout(10_000, () => { req.close(); resolve({ ok: false, status: 0, reason: "timeout", gone: false }); });
    req.end(payload);
  });
}

/** Sends one alert to each device token over a single connection. */
export async function sendApns(
  tokens: string[],
  msg: { title: string; body: string; url?: string; tag?: string },
): Promise<Map<string, ApnsResult>> {
  const results = new Map<string, ApnsResult>();
  if (!apnsConfigured() || tokens.length === 0) return results;
  const payload = JSON.stringify({
    aps: { alert: { title: msg.title, body: msg.body }, sound: "default", "thread-id": msg.tag ?? "zerostim" },
    url: msg.url ?? "/",
  });
  const session = connect(host());
  session.on("error", () => {});
  try {
    await Promise.all(tokens.map(async (t) => results.set(t, await send(session, t, payload))));
  } finally {
    session.close();
  }
  return results;
}
