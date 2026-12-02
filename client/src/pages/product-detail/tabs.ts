export const TAB_VALUES = ["reviews", "specs", "policies"] as const;
export type TabValue = (typeof TAB_VALUES)[number];

export const isTabValue = (value: string | null): value is TabValue =>
  value !== null && (TAB_VALUES as readonly string[]).includes(value);
