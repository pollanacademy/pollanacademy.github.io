/** Import this before anything else: the test then runs in the small town of before, as with ?island=0. */
(globalThis as { location?: unknown }).location = { search: '?island=0', pathname: '/', hostname: 'localhost' };
export {};
