// File: lib/i18n/server.js
// Purpose: i18n server helpers.
// What this code does: Internationalization (language/translation) helper code.
import { cookies } from "next/headers";
import { messages } from "./messages";

export async function getLang() {
  const cookieStore = await cookies();
  const lang = cookieStore.get("freshy-lang")?.value;
  return messages[lang] ? lang : "en";
}

export function getT(lang = "en") {
  const dict = messages[lang] || messages.en;
  return (key) => dict[key] ?? messages.en[key] ?? key;
}
