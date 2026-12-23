import { BOOKING_STRINGS, CHAT_STRINGS, VISITOR_REGIONS, type VisitorRegion } from "@/constants/index";

export interface ChatLead {
  name: string;
  email: string;
  region: VisitorRegion;
}

export type ChatRole = typeof CHAT_STRINGS.ROLE_BOT | typeof CHAT_STRINGS.ROLE_USER;

export type ChatAction = typeof BOOKING_STRINGS.ACTION_BOOKING;

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  action?: ChatAction;
}

export interface ChatReply {
  text: string;
  action?: ChatAction;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const mentions = (text: string, words: readonly string[]) => {
  const lower = text.toLowerCase();
  return words.some((word) => lower.includes(word));
};

export async function submitLead(lead: ChatLead): Promise<void> {
  await wait(CHAT_STRINGS.REPLY_DELAY_MS / 3);
  void lead;
}

export async function requestReply(message: string, lead: ChatLead): Promise<ChatReply> {
  await wait(CHAT_STRINGS.REPLY_DELAY_MS);
  const { KEYWORDS, REPLIES } = CHAT_STRINGS;
  if (mentions(message, KEYWORDS.PRICING)) {
    return { text: lead.region === VISITOR_REGIONS.NATIONAL ? REPLIES.PRICING_NATIONAL : REPLIES.PRICING_INTERNATIONAL };
  }
  if (mentions(message, KEYWORDS.BOOKING)) return { text: REPLIES.BOOKING, action: BOOKING_STRINGS.ACTION_BOOKING };
  if (mentions(message, KEYWORDS.TIMELINE)) return { text: REPLIES.TIMELINE };
  if (mentions(message, KEYWORDS.SERVICES)) return { text: REPLIES.SERVICES };
  return { text: REPLIES.FALLBACK(lead.email) };
}
