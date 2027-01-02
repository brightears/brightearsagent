import Link from "next/link";
import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {artistJsonLd,artistSearchCopy} from "@/lib/agency/artist-search";
import {getPublicArtists,heroArtists} from "@/lib/agency/roster";
import {jsonLdHtml,pageMeta} from "@/lib/marketing/site";
import {getRequestLocale} from "@/lib/i18n/server";
import {ArtistProfile} from "@/components/artist-profile";
import styles from "../../agency.module.css";
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{const {id}=await params;const a=(await getPublicArtists()).find(a=>a.id===id);if(!a)return {title:"Artist — Bright Ears"};const {title,description}=artistSearchCopy(a,await getRequestLocale());return {...pageMeta(title,description),alternates:{canonical:`/artists/${encodeURIComponent(a.id)}`}};}
export default async function ArtistPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const roster=await getPublicArtists();const artist=roster.find(a=>a.id===id);if(!artist){if(!roster.length)return <div className={styles.accountPage}><h1>Artist profiles are temporarily unavailable.</h1><Link href="/artists">Back to the roster ↗︎</Link></div>;notFound();}
 const locale=await getRequestLocale();const photo=heroArtists.find(a=>a.id===id)?.image||artist.image;
 const related=roster.filter(a=>a.id!==id&&a.genres.some(g=>artist.genres.includes(g))).slice(0,4);
 return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLdHtml(artistJsonLd(artist,locale,photo))}}/><ArtistProfile artist={artist} related={related} th={locale==="th"}/></>;
}
