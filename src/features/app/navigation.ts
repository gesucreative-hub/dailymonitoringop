export const NAV_ITEMS = ["Briefing", "Movements", "Timeline", "Risks", "People & Transport", "Sync Log", "Settings"] as const;
export type NavItem = (typeof NAV_ITEMS)[number];
