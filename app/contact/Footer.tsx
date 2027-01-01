import {address,socials} from "./ContactDetails";
import {Wordmark} from "../components/Wordmark";
import Image from "next/image";

export function Footer(){
  return <footer id="footer">
    <div className="footer-links">
      <div>
        <h2>Laxman Joshi<br/>Designer &amp; developer</h2>
        <a className="footer-mail" href={"mailto:"+address}>{address}</a>
      </div>
      <nav aria-label="Footer">
        <span>Navigation</span>
        {["Home","About","Work","Play","Contact"].map(label=>
          <a href={"#"+label.toLowerCase()} key={label}>{label}</a>)}
      </nav>
      <div>
        <span>Social</span>
        {socials.map(({name,href})=>
          <a key={name} href={href} target="_blank" rel="noopener noreferrer">{name}</a>)}
      </div>
    </div>
    <div className="footer-signature">
      <Wordmark/>
      <Image src="/portfolio/silhouette.webp" width={1536} height={1024} unoptimized alt=""/>
    </div>
  </footer>;
}
