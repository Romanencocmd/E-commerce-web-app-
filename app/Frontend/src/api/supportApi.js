import { requestJson } from "./apiClient.js";


export async function submitSupportTicket(payload) {
  return requestJson("/support/tickets", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
