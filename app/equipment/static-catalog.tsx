"use client";
import {useSearchParams} from "next/navigation";
import {EquipmentCatalog} from "./equipment-catalog";
import {equipmentCategories} from "../../lib/site-types";
import type {Equipment} from "../../lib/site-types";
export function StaticCatalog(props:{equipment:Equipment[]}){const params=useSearchParams();return <EquipmentCatalog {...props} initialCategory={equipmentCategories.find(c=>c.id===params.get("category"))?.id??"ndt"}/>;}
