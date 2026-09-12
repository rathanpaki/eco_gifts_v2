const PREFIX = "ecogifts:personalization:";

export function clearOwnerDrafts(ownerId: string) {
  const workingPrefix = PREFIX + "working:" + encodeURIComponent(ownerId) + ":";
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(PREFIX)) continue;
    if (key.startsWith(workingPrefix)) { localStorage.removeItem(key); continue; }
    try {
      const value: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      if (value && typeof value === "object" && "ownerId" in value && value.ownerId === ownerId) {
        localStorage.removeItem(key);
      }
    } catch { /* Do not delete unowned legacy or corrupt data belonging to another browser user. */ }
  }
}
