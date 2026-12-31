import {spawnSync} from "node:child_process";
import {cpSync,existsSync,mkdirSync,renameSync,rmSync} from "node:fs";
import path from "node:path";
import {writeSitemap} from "./write-sitemap.mjs";
const root=process.cwd();
function remove(name){const target=path.resolve(root,name);if(!target.startsWith(root+path.sep))throw Error("Invalid build path");rmSync(target,{recursive:true,force:true});}
remove("_site");mkdirSync("_site");
for(const language of ["ko","en"]){
 remove(".next");remove("out");
 const result=spawnSync(process.execPath,["node_modules/next/dist/bin/next","build"],{stdio:"inherit",env:{...process.env,LAB_STATIC_LANGUAGE:language}});
 if(result.status)process.exit(result.status);
 if(language==="ko")cpSync("out","_site",{recursive:true});
 else {mkdirSync("_site/en",{recursive:true});for(const name of ["_next","404.html","index.html","index.txt","about","admin","awards","contact","equipment","gallery","join","news","people","projects","publications","research","search"])if(existsSync("out/"+name))cpSync("out/"+name,"_site/en/"+name,{recursive:true});}
}

console.log("Sitemap pages: "+writeSitemap("_site"));
