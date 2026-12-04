export type BuildingType =
    | "Wall"
    | "Cannon"
    | "Tower"
    | "GoldMine"
    | "GoldStorage"
    | "ElixirMine"
    | "ElixirStorage";

export interface BuildingMeta {
    label: string;
    letter: string;
    color: string;
    description: string;
}

export const TOWN_HALL_META: BuildingMeta = {
    label: "Town Hall",
    letter: "TH",
    color: "#d9b24a",
    description: "The heart of your base. Protect it."
};

export const BUILDING_META: Record<BuildingType, BuildingMeta> = {
    Wall: {
        label: "Wall",
        letter: "W",
        color: "#9ca3af",
        description: "A cheap blocker that slows attackers down."
    },
    Cannon: {
        label: "Cannon",
        letter: "C",
        color: "#ef4444",
        description: "A short-range defense that punishes nearby attackers."
    },
    Tower: {
        label: "Tower",
        letter: "T",
        color: "#3b82f6",
        description: "A long-range defense that picks off attackers from afar."
    },
    GoldMine: {
        label: "Gold Mine",
        letter: "g",
        color: "#b08d3f",
        description: "A gold production site. Turns ore into spendable gold."
    },
    GoldStorage: {
        label: "Gold Storage",
        letter: "G",
        color: "#8a6f2f",
        description: "A reinforced vault for holding gold."
    },
    ElixirMine: {
        label: "Elixir Mine",
        letter: "e",
        color: "#7d6b9e",
        description: "An elixir production site. Extracts elixir from the ground."
    },
    ElixirStorage: {
        label: "Elixir Storage",
        letter: "E",
        color: "#5f527a",
        description: "A sealed tank for holding elixir."
    }
};

export const BUILDING_TYPES: BuildingType[] = [
    "Wall",
    "Cannon",
    "Tower",
    "GoldMine",
    "GoldStorage",
    "ElixirMine",
    "ElixirStorage"
];

export function isBuildingType(value: string): value is BuildingType {
    return BUILDING_TYPES.includes(value as BuildingType);
}

export function getBuildingMeta(type: string): BuildingMeta {
    if (type === "TownHall") {
        return TOWN_HALL_META;
    }

    if (isBuildingType(type)) {
        return BUILDING_META[type];
    }

    return {
        label: type,
        letter: type.charAt(0).toUpperCase() || "?",
        color: "#6b7280",
        description: ""
    };
}
