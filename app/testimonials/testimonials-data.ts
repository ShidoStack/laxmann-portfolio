export type Testimonial={
  id:string;
  quote:string;
  name:string;
  role:string;
  initials:string;
  project:string;
  sample?:boolean;
};

// Remove sample:true when replacing a demo record with a genuine testimonial.
export const testimonials=[
  {id:"cafe-identity",quote:"The new identity feels as warm and welcoming as the café itself.",name:"Mira K.",role:"Sample café founder",initials:"MK",project:"Brand identity",sample:true},
  {id:"cafe-site",quote:"The menu, hours and table details are all easy to find on a phone.",name:"Arun D.",role:"Sample café owner",initials:"AD",project:"Café website",sample:true},
  {id:"gym-brand",quote:"The visual system feels focused, confident and full of movement.",name:"Nisha R.",role:"Sample fitness founder",initials:"NR",project:"Fitness branding",sample:true},
  {id:"gym-booking",quote:"Finding a class and booking a place takes only a few clear steps.",name:"Kabir S.",role:"Sample gym manager",initials:"KS",project:"Gym website",sample:true},
  {id:"product-ux",quote:"A complicated product now has a much calmer and clearer rhythm.",name:"Tara P.",role:"Sample product lead",initials:"TP",project:"UI/UX design",sample:true},
  {id:"onboarding",quote:"Every screen feels connected, from the first hello to the account area.",name:"Dev M.",role:"Sample startup founder",initials:"DM",project:"Product design",sample:true},
  {id:"full-stack",quote:"The product pages and account tools finally feel like one experience.",name:"Asha L.",role:"Sample project lead",initials:"AL",project:"Full-stack build",sample:true},
  {id:"interface-detail",quote:"The small details make the interface feel thoughtful without getting in the way.",name:"Rohan B.",role:"Sample designer",initials:"RB",project:"UI/UX design",sample:true},
  {id:"automation-flow",quote:"The handoffs are easier to follow now that the repetitive steps are connected.",name:"Leena T.",role:"Sample operations lead",initials:"LT",project:"Automation",sample:true},
  {id:"automation-ops",quote:"A clear workflow took a lot of follow-up work off our everyday list.",name:"Ishan G.",role:"Sample studio owner",initials:"IG",project:"Workflow automation",sample:true},
  {id:"brand-system",quote:"The brand system gave our launch a voice that feels like our own.",name:"Sana W.",role:"Sample founder",initials:"SW",project:"Brand identity",sample:true},
  {id:"responsive-build",quote:"The website is straightforward to use and simple to keep up to date.",name:"Neel C.",role:"Sample business owner",initials:"NC",project:"Website development",sample:true},
] satisfies readonly Testimonial[];
