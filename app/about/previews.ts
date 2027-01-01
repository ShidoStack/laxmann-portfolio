export type Project="studio-think"|"kunai"|"ferea"|"crevo"|"kaiseki"|"pawmi"|"prex";
export type Preview={id:Project;name:string;line:string;desktop:string;mobile:string;width:number;height:number;};

export const previews:Preview[]=[
  {id:"studio-think",name:"Studio Think",line:"Design crafted with intention.",desktop:"/about/desktop/studio-think.webp",mobile:"/about/mobile/studio-think.webp",width:1300,height:882},
  {id:"kunai",name:"Kunai",line:"A cut above.",desktop:"/about/projects/kunai.webp",mobile:"/about/mobile/kunai.webp",width:1600,height:1200},
  {id:"ferea",name:"Ferea",line:"Freshly brewed.",desktop:"/about/desktop/ferea.webp",mobile:"/about/mobile/ferea.webp",width:1390,height:893},
  {id:"crevo",name:"Crevo",line:"Great brands deserve great websites.",desktop:"/about/desktop/crevo.webp",mobile:"/about/mobile/crevo.webp",width:1382,height:1011},
  {id:"kaiseki",name:"Kaiseki",line:"Fine dining, crafted around a celebration.",desktop:"/about/desktop/kaiseki.webp",mobile:"/about/mobile/kaiseki.webp",width:1401,height:1106},
  {id:"pawmi",name:"Pawmi",line:"Simple pet care.",desktop:"/about/desktop/pawmi.webp",mobile:"/about/mobile/pawmi.webp",width:1706,height:1235},
  {id:"prex",name:"PREX",line:"Built to flex. Now in double chocolate.",desktop:"/about/desktop/prex.webp",mobile:"/about/mobile/prex.webp",width:1368,height:775},
];

