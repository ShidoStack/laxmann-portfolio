import photosJson from "../play/gallery.json";
import Link from "next/link";

type CreditPhoto={id:string;title:string;credit:string;source:string;license:string;licenseUrl:string;full:string;};
const photos=photosJson as CreditPhoto[];

export const metadata={title:"Image credits • Laxman Joshi",robots:{index:true,follow:true}};

export default function CreditsPage(){
  return <main className="play-credits-page">
    <p className="play-credits-kicker">LJ &nbsp;/&nbsp; OFF THE CLOCK</p>
    <h1>Image credits</h1>
    <p className="play-credits-intro">The gallery keeps its source and licence details here. Locally stored thumbnails are optimized for browsing; full-resolution images load when opened.</p>
    <ol>
      {photos.map(photo=><li key={photo.id} id={photo.id} style={{scrollMarginTop:"100px"}}>
        <h2>{photo.title}</h2>
        <p>Creator: {photo.credit}</p>
        <p>{photo.source.startsWith("https:")?<a href={photo.source} target="_blank" rel="noreferrer">Original source</a>:`Source: ${photo.source}`}</p>
        <p>Licence: {photo.licenseUrl.startsWith("https:")?<a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a>:photo.license}</p>
      </li>)}
    </ol>
    <p className="play-credits-intro">The distant ridges use a monochrome crop of Marek Piwnicki’s Before the sun. The summit and backpacker are AI-generated scene artwork. The foreground pass was rendered in Blender. The sunset and lunar studies in the sun viewer are AI-generated demonstration artwork.</p>
    <Link className="play-credits-back" href="/#play">Back to Play</Link>
  </main>;
}
