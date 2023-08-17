// excluding event owner (message creator, etc) from userFilter so she wouldn't get notified
export const excludeOwner = (membersId: string[], ownerId: string): string[] =>
  membersId.filter((memberId) => memberId !== ownerId);
