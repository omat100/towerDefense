"use client";

import { useState, useEffect } from "react";
import { getSelfBase, Base, Building } from "@/lib/services/base";


const userBase = () => {
    const [base, setBase] = useState<Base | null>(null);

    useEffect(() => {
        async function loadBase() {
            const token = localStorage.getItem("token");

            if (!token) return;

            const data = await getSelfBase(token);
            setBase(data);
        }

        loadBase();
    }, []);

    return (
        <div>
            {base?.buildings.map((building) => (
                <p key={building.building_id}>
                    {building.building_type}
                </p>
            ))}
        </div>
    );
};

export default userBase;