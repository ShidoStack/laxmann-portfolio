export const projects = [
  {
    id:"fold", name:"Fold", paper:"#FFCF32", ink:"#081E68", accent:"#972D05",
    art:"Street Rotation, a blue and white high-top against torn paper and a yellow crown",
    intro:"A sneaker shop with the energy of a", emphasis:"street poster",
    detail:"Torn paper, hand-drawn marks and a single blue high-top lead the collection.",
    symbol:[100,100,100],
  },
  {
    id:"pulse", name:"Pulse", paper:"#C8E5FF", ink:"#071B44", accent:"#1039CD",
    art:"Find Your Rhythm, an orange smartwatch above a blue mountain range",
    intro:"A watch built for", emphasis:"the next climb",
    detail:"The orange strap cuts through an alpine skyline, drawing the eye straight to the live workout display.",
    symbol:[16,27,88,32,65,19,12],
  },
  {
    id:"assembly", name:"Assembly", paper:"#FFCECF", ink:"#4B0E21", accent:"#8A2740",
    art:"From the stage to the listening room, a chrome microphone against burgundy sound waves",
    intro:"A storefront for", emphasis:"studio sound",
    detail:"A chrome microphone takes centre stage as fine waveforms trace the path from performer to listener.",
    symbol:[26,55,83,44,96,65,40,25],
  },
  {
    id:"orbit", name:"Orbit", paper:"#FFDFBB", ink:"#471C09", accent:"#AC3705",
    art:"High fidelity sound, cream headphones and a pocket player over desert hills",
    intro:"A quieter space for", emphasis:"personal audio",
    detail:"A pair of headphones and a pocket player share the warm colours of a desert sunset.",
    symbol:[100,100],
  },
] as const;
export type Project = typeof projects[number];
