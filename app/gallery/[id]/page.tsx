import {getActivityAlbums} from "../../../lib/public-activity-albums";
import {StaticRedirect} from "../../components/static-redirect";
export async function generateStaticParams(){return (await getActivityAlbums(false)).map(a=>({id:a.id}));}
export default async function Page({params}:{params:Promise<{id:string}>}){return <StaticRedirect href={"/news/"+(await params).id}/>;}
