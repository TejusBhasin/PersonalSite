import { base44 } from "@/api/base44Client";

// Every /visits action goes through one password-checked function, so the passcode never grants
// direct entity access from the browser.
export async function callAdmin(code, payload) {
  const response = await base44.functions.invoke("visitsAdmin", { code, ...payload });
  const data = response?.data ?? response;
  if (!data || data.error) throw new Error(data?.error || "Request failed");
  return data;
}