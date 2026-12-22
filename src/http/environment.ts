export const MemoryClientEnvironment = {
  Default: 'https://api.kaionis.com',
} as const;

export type MemoryClientEnvironment =
  (typeof MemoryClientEnvironment)[keyof typeof MemoryClientEnvironment];
