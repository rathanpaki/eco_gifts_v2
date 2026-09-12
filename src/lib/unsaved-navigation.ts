type Guard = { ask: () => Promise<boolean>; discard: () => void };
const guards = new Set<Guard>();
let approvedTraversal: string | undefined;
let approval: Promise<boolean> | undefined;

type NavigationEvent = Event & {
  navigationType: string; hashChange: boolean;
  destination: { key: string; url: string; sameDocument: boolean };
};
type Navigation = EventTarget & { traverseTo: (key: string) => { finished: Promise<unknown> } };
function navigation() { return (window as unknown as { navigation?: Navigation }).navigation; }

export function confirmUnsavedNavigation(): Promise<boolean> {
  if (approval) return approval;
  approval = (async () => {
    const active = [...guards];
    for (const guard of active) if (!await guard.ask()) return false;
    for (const guard of active) guard.discard();
    return true;
  })().finally(() => { approval = undefined; });
  return approval;
}

function beforeUnload(event: BeforeUnloadEvent) {
  if (!guards.size || approvedTraversal) return;
  event.preventDefault();
  event.returnValue = ""; // Browser-controlled confirmation; custom text is not supported.
}

function traverse(raw: Event) {
  const event = raw as NavigationEvent;
  if (event.navigationType !== "traverse" || event.hashChange || !event.cancelable || !event.destination.sameDocument) return;
  if (approvedTraversal === event.destination.key) { approvedTraversal = undefined; return; }
  const next = new URL(event.destination.url);
  if (next.pathname === location.pathname && next.search === location.search) return;
  event.preventDefault();
  void confirmUnsavedNavigation().then(allowed => {
    if (!allowed) return;
    approvedTraversal = event.destination.key;
    void navigation()?.traverseTo(approvedTraversal).finished.catch(() => { approvedTraversal = undefined; });
  });
}

export function registerUnsavedGuard(guard: Guard) {
  if (!guards.size) {
    window.addEventListener("beforeunload", beforeUnload);
    navigation()?.addEventListener("navigate", traverse);
  }
  guards.add(guard);
  return () => {
    guards.delete(guard);
    if (!guards.size) {
      window.removeEventListener("beforeunload", beforeUnload);
      navigation()?.removeEventListener("navigate", traverse);
      approvedTraversal = undefined;
    }
  };
}
