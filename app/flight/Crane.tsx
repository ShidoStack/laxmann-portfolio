import Image from "next/image";
import socket from "./crane-socket.json";

export function Crane(){
  return <div className="flight-crane" aria-hidden="true">
    <div className="crane-rig">
      <Image src="/flight/tower-crane.webp" width={2460} height={2394}
        alt="" unoptimized draggable={false}/>
      <span className="trolley-anchor" style={{left:socket.x*100+"%",top:socket.y*100+"%"}}/>
    </div>
  </div>;
}
