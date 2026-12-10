"use client";
import {useSearchParams} from "next/navigation";
import {ProjectCatalog} from "./project-catalog";
import {projectSectors,type ProjectSector} from "../../lib/site-types";
import type {Project} from "../../lib/site-types";
export function StaticCatalog(props:{projects:Project[]}){const params=useSearchParams();return <ProjectCatalog {...props} initialSector={Object.hasOwn(projectSectors,params.get("sector")??"")?params.get("sector") as ProjectSector:"all"}/>;}
