"use client";
import {useSearchParams} from "next/navigation";
import {NewsFeed} from "./news-feed";
import {newsCategory} from "../../lib/activity-categories";
import type {NewsItem} from "./news-feed";
export function StaticCatalog(props:{items:NewsItem[];legacyError:boolean}){const params=useSearchParams();return <NewsFeed {...props} initialCategory={newsCategory(params.get("category"))??"conferences"}/>;}
