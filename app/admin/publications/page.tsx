import type {Metadata} from "next";
import {PublicationEditor} from "./publication-editor";
import {PageHeading} from "../../components/page-heading";
export const metadata:Metadata={title:"논문 관리",robots:{index:false,follow:false}};
export default function Page(){return <main><PageHeading title="논문 관리"/><PublicationEditor/></main>;}

