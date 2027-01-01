import Image from "next/image";
import type {Preview,Project} from "./previews";

// The phone is a miniature responsive page. Only the hero illustration
// comes from the original artboard, never its desktop UI.
const layouts={
  "studio-think":<>
    <b>Design<br/><mark>crafted</mark><br/>with intention</b>
    <small>Where ideas begin on paper</small>
    <span>Small steps · Big results</span>
  </>,
  kunai:<>
    <small>一刀両断</small>
    <b>A CUT<br/>ABOVE<em>.</em></b>
    <span>Precision. Focus. Design.</span>
  </>,
  ferea:<>
    <b>FRESHLY<br/><em>BREWED</em></b>
    <span>ORDER NOW</span>
  </>,
  crevo:<>
    <b>CR<em>E</em>VO<sup>®</sup></b>
    <small>Transforming ideas into<br/>visual masterpieces.</small>
    <span>Get started</span>
  </>,
  kaiseki:<>
    <small>PRIVATE SUSHI CHEF EXPERIENCE</small>
    <b>FINE DINING<br/>CRAFTED AROUND<br/>YOUR CELEBRATION</b>
    <span>Book your chef</span>
  </>,
  pawmi:<>
    <b>Simple<br/>pet <em>care</em></b>
    <small>Pet grooming · Vet support</small>
    <span>Contact now</span>
  </>,
  prex:<>
    <small>NEW FLAVOR</small>
    <b>BUILT TO FLEX.<br/>NOW IN DOUBLE<br/>CHOCOLATE.</b>
    <span>Shop now</span>
  </>,
} satisfies Record<Project,React.ReactNode>;

export function MobilePreview({item}:{item:Preview}){
  return <div className="mobile-page" data-preview={item.id}>
    <div className="mobile-mast"><strong>{item.name}</strong><i/></div>
    <Image src={item.mobile} fill unoptimized loading="eager" decoding="sync" alt="" draggable={false}/>
    {layouts[item.id]}
  </div>;
}
