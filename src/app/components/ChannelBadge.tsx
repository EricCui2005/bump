import { getChannel } from "@/lib/channels";

export function ChannelBadge({ channel, size = 14 }: { channel: string; size?: number }) {
  const def = getChannel(channel);
  if (!def) {
    return (
      <span className="text-xs text-neutral-500 dark:text-neutral-400">via {channel}</span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-300">
      <def.Icon aria-hidden size={size} style={{ color: def.color }} />
      <span>{def.label}</span>
    </span>
  );
}
