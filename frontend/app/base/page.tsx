"use client";

import { useState, useEffect } from "react";
import { getSelfBase, Base, Building } from "@/lib/services/base";


const userBase = () => {
    const [base, setBase] = useState<Base | null>(null);
    const [error, setError] = useState("");
    const [buildingType, setBuildingType] = useState("")
    async function addBlock(token:string, block: string, positionx: number, positiony: number) {

    }
    useEffect(() => {
        async function loadBase() {
            const token = localStorage.getItem("token");

            if (!token) return;
            try{
                const data = await getSelfBase(token);
                setBase(data);
            } catch (err){
                setError(err instanceof Error ? err.message : "Failed to fetch data");
            }

        }

        loadBase();
    }, []);

    return (
        <div>
            <button>Add block +</button>
            <input type="text" onClick={()=>addBlock}></input>
            <select
                value={buildingType}
                onChange={(e) => setBuildingType(e.target.value)}
            >
                <option value="Wall">Wall</option>
                <option value="Cannon">Cannon</option>
                <option value="Tower">Tower</option>
            </select>
            {base?.buildings.map((building) => (
                <p key={building.building_id}>
                    {building.building_type}
                </p>
            ))}
        </div>
    );
};

export default userBase;