const words=["Tickle","Hehe!","Again?","Boop!"];
export function reactions(announce:(message:string)=>void){
  let index=0,expiry:ReturnType<typeof setTimeout>|undefined;
  const cancel=()=>clearTimeout(expiry);
  return {
    cancel,
    clear(){cancel();announce("")},
    press(){
      cancel();announce(words[index]);index=(index+1)%words.length;
      expiry=setTimeout(()=>announce(""),1450);
    }
  };
}
