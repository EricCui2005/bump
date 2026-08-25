import type { IconType } from "react-icons";
import { SiTelegram, SiWhatsapp } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";
import { PiMicrosoftOutlookLogoFill } from "react-icons/pi";

export type ChannelId = "outlook" | "telegram" | "whatsapp" | "linkedin";

export type ChannelDef = {
  id: ChannelId;
  label: string;
  color: string;
  Icon: IconType;
};

export const CHANNELS: ChannelDef[] = [
  { id: "outlook", label: "Outlook", color: "#0078D4", Icon: PiMicrosoftOutlookLogoFill },
  { id: "telegram", label: "Telegram", color: "#26A5E4", Icon: SiTelegram },
  { id: "whatsapp", label: "WhatsApp", color: "#25D366", Icon: SiWhatsapp },
  { id: "linkedin", label: "LinkedIn", color: "#0A66C2", Icon: FaLinkedin },
];

const byId = new Map(CHANNELS.map((c) => [c.id, c]));

export function getChannel(id: string): ChannelDef | undefined {
  return byId.get(id as ChannelId);
}

export function isChannelId(v: unknown): v is ChannelId {
  return typeof v === "string" && byId.has(v as ChannelId);
}
