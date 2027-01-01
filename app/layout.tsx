import "@fontsource/bebas-neue/latin-400.css";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/quicksand/index.css";
import "./style.css";
import "./smoothui/effects.css";
import "./pets/header.css";
import "./contact/enquiry.css";
import "./appearance.css";
import {Companion} from "./pets/Companion";
import {Header} from "./components/Header";

export const metadata = {
  title: "Laxman Joshi • Creative Developer & Designer",
  description: "Interactive portfolio of Laxman Joshi — Creative Developer & Designer.",
};

export default function Layout({children}:{children:React.ReactNode}){
  return (
    <html lang="en" data-scheme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html:'try{if(localStorage.getItem("lj.portfolio.theme")==="dark")document.documentElement.dataset.scheme="dark"}catch{}'}}/>
      </head>
      <body>
        <Header/>
        {children}
        <Companion/>
      </body>
    </html>
  );
}
