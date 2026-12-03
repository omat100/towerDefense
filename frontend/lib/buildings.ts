export type BuildingType = "Wall" | "Cannon" | "Tower";

export interface BuildingMeta {
    label: string;
    letter: string;
    color: string;
    description: string;
}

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
    }
};

export const BUILDING_TYPES: BuildingType[] = ["Wall", "Cannon", "Tower"];

export function isBuildingType(value: string): value is BuildingType {
    return BUILDING_TYPES.includes(value as BuildingType);
}

export function getBuildingMeta(type: string): BuildingMeta {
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
