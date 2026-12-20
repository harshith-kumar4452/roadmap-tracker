// The subjects the tracker knows about. Each subject's data is its own file, loaded only when
// its page opens, so the first load of the app does not pay for it.
// Add a subject: build its JSON (see scripts/build-system-design.mjs), then list it here.
export const SUBJECTS = [
  {
    id: 'system-design',
    title: 'System Design',
    load: () => import('./system-design.json').then((m) => m.default),
  },
];

export const findSubject = (id) => SUBJECTS.find((s) => s.id === id);
export const storageKey = (id) => `rt:subject:${id}`;
