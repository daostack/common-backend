export function getMessageReactionId({
  userId,
  emoji,
}: {
  userId: string;
  emoji: string;
}) {
  return `${emoji}_${userId}`;
}
