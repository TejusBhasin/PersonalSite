import { base44 } from "@/api/base44Client";

// Every /visits action goes through one password-checked function, so the passcode never grants
// direct entity access from the browser.
export async function callAdmin(code, payload) {
  try {
    const response = await base44.functions.invoke("visitsAdmin", { code, ...payload });
    const data = response?.data ?? response;
    if (!data || data.error) throw new Error(data?.error || "Request failed");
    return data;
  } catch (error) {
    // A rejected status arrives as a transport error, so the function's own message (wrong
    // password, bad feed URL, too many attempts) has to be pulled back out of the response.
    const message = error?.response?.data?.error || error?.message || "Request failed";
    throw new Error(message);
  }
}