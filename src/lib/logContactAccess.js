import { base44 } from "@/api/base44Client";
import { getDeviceId } from "@/lib/deviceId";
import { fetchPublicIp } from "@/lib/publicIp";

const KEY = "tb_contact_logged";

// One row per browser session: who unlocked the contact details, and which ones were on screen.
// The IP and device id come along so the same visitor can be blocked from /visits.
export async function logContactAccess(user, contacts) {
  if (!user?.email) return;
  try {
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, "1");
    const clientIp = await fetchPublicIp();
    await base44.entities.ContactAccess.create({
      email: user.email,
      contacts,
      client_ip: clientIp || "",
      device_id: getDeviceId(),
      page: window.location.pathname,
    });
  } catch {
    sessionStorage.removeItem(KEY);
  }
}