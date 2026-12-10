import people from "../content/people-static.json";
import {isSupabaseConfigured, supabase} from './supabase';
export type Research = {id:string; title:string; description:string; sort_order:number};
export type Person = {id:string; name:string; role:string; department:string; bio:string; photo_url:string; sort_order:number; email:string; research_topic:string;member_status:"current"|"alumni";graduation_year:number|null; person_type:"professor"|"student"|"alumni"; education:string; experience:string; research_interests:string; selected_publications:string; honors:string; office:string; website:string};
export const defaultResearch:Research[] = [
  {id:'ndt',title:'Nondestructive Testing',description:'Advanced sensing and nondestructive assessment of civil infrastructure, including radar-based inspection.',sort_order:1},
  {id:'robotics',title:'Autonomous Robotics',description:'Mobile robotic platforms and navigation technologies for infrastructure inspection and field data acquisition.',sort_order:2},
  {id:'intelligent',title:'Intelligent Infrastructure Inspection',description:'Sensor fusion, intelligent data processing, and AI-supported evaluation of infrastructure conditions.',sort_order:3},
];
export async function getResearch():Promise<Research[]> {
 if(!isSupabaseConfigured) return defaultResearch;
 try {const {data,error}=await supabase.from('research').select('id,title,description,sort_order').order('sort_order',{ascending:true}); if(error) throw error; return data ?? [];} catch(err){ console.error('Research query failed',err);return defaultResearch; }
}
export async function getPeople():Promise<Person[]>{return people as Person[];}
