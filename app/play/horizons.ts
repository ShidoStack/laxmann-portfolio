import photos from "./gallery.json" with {type:"json"};

type Horizon = {
  id:string;
  category:"Sunrise"|"Sunset"|"Moon at night"|"Half moon"|"Crescent moon"|"Full moon";
  src:string;
  alt:string;
  thumb?:string;
  caption?:string;
  width?:number;
  height?:number;
  demo?:boolean;
};

function sunrise(id:string):Horizon {
  const photo=photos.find(photo=>photo.id===id);
  if(!photo)throw new Error("Missing sunrise credit for "+id);
  const {full:src,alt,width,height,thumb}=photo;
  return {id,category:"Sunrise",src,alt,width,height,thumb};
}

// Replace these AI-generated studies with approved photographs as they become available.
function study(id:string,category:Horizon["category"],alt:string,width:number,height:number):Horizon{
  const path="/play/horizon/"+id;
  return {id,category,alt,src:path+".webp",thumb:path+"-sm.webp",width,height,demo:true};
}

export const horizons:Horizon[]=[
  sunrise("ama-dablam-sunrise"),
  sunrise("dawn13695377"),
  sunrise("dawn9448651"),
  sunrise("dawn7192047"),
  study("sunset","Sunset","An orange disc sinks behind blue ridgelines under coral clouds.",1536,1024),
  study("night","Moon at night","The moon casts a silver reflection on a lake below snow-covered peaks.",1122,1402),
  study("half","Half moon","Crater shadows along the boundary between day and night on a half moon.",1254,1254),
  study("crescent","Crescent moon","A thin crescent suspended in the lavender light of dusk above the pines.",1024,1536),
  study("full","Full moon","A warm full moon rises over a jagged ridge in the blue hour.",1536,1024),
];
