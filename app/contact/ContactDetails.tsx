"use client";
import ButtonCopy from "../smoothui/button-copy";
export const address="laxmanjoc1234@gmail.com";
export const socials=[
  {name:"LinkedIn",href:"https://www.linkedin.com/in/lakshman-j07/"},
  {name:"GitHub",href:"https://github.com/ShidoStack"},
  {name:"Instagram",href:"https://www.instagram.com/lakshman_719/"},
  {name:"X",href:"https://x.com/josi_laxman8719"},
  {name:"Substack",href:"https://substack.com/@laxmansnv"},
];

export function EmailRow(){
  return <div className="contact-email-line">
    <a href={"mailto:"+address}>{address}</a>
    <ButtonCopy aria-label="Copy email" text={address}/>
  </div>;
}
