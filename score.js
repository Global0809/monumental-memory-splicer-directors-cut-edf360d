// A director's cue sheet in Blender coordinates. Each setup has a start and a finish.
export const duration=30;
const camera=(target,dir,width,height)=>({target,dir,width,height});
const setup=(at,title,still,from,to)=>({at,title,still,from,to});
export const setups=[
  setup(0,'I. The signal','flight',
    camera([-.86,-.04,1.28],[.40,-1,.08],6.65,2.28),
    camera([-.36,-.04,1.30],[.52,-1,.04],5.55,2.12)),
  setup(3.8,'I. The signal','iris',
    camera([1.77,-.12,1.72],[.96,-.46,.21],1.48,.80),
    camera([1.80,-.12,1.74],[1,-.30,.14],1.18,.70)),
  setup(8.3,'II. A memory passes','film',
    camera([-2.74,-.05,1.79],[-.13,-1,.14],4.15,1.42),
    camera([-1.88,-.07,1.76],[.13,-1,.20],3.25,1.32)),
  setup(12.0,'II. A memory passes','wonder',
    camera([.43,-.12,1.45],[.28,-1,.03],3.62,1.84),
    camera([.66,-.16,1.53],[.58,-1,.05],3.00,1.68)),
  setup(17.6,'III. What he keeps','loupe',
    camera([-.02,-.25,1.34],[-1,-.69,.36],1.32,.78),
    camera([-.05,-.43,1.33],[-1,-.30,.22],.86,.60)),
  setup(22.5,'III. What he keeps','heart',
    camera([1.01,-.10,1.43],[.97,-.37,-.85],4.06,2.40),
    camera([1.07,-.12,1.42],[1.15,-.24,-.95],3.85,2.33)),
  setup(27,'III. What he keeps','flight',
    camera([-.30,-.02,1.25],[.57,-1,-.12],4.80,2.0),
    camera([-1.16,0,1.22],[.45,-1,-.12],7.04,2.28))
];

const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>x*x*(3-2*x);
function rise(t,at,end){return unit((t-at)/(end-at));}
export function performanceAt(t){
  return {
    iris:smooth(rise(t,4.25,6.7))*(1-smooth(rise(t,25.8,28.5))),
    focus:smooth(rise(t,5.9,7.65))*(1-smooth(rise(t,23.9,26))),
    wonder:rise(t,12.35,15.0)*(1-smooth(rise(t,18.2,19.8))),
    loupe:smooth(rise(t,18.05,20.15))*(1-smooth(rise(t,27,28.5))),
    heart:rise(t,22.75,25.65),
  };
}
export function shotAt(t){
  let index=setups.length-1;
  while(index>0&&t<setups[index].at)index--;
  const shot=setups[index];
  const end=setups[index+1]?.at??duration;
  const phase=unit((t-shot.at)/(end-shot.at));
  // A short ease at entry/exit keeps the travel deliberate without stopping its middle.
  return {shot,index,mix:phase*.48+smooth(phase)*.52};
}
export const soundCues=[
  [1.0,'reel'],[4.25,'iris'],[5.90,'focus'],[8.32,'pass'],
  [12.4,'wonder'],[18.05,'loupe'],[20.12,'latch'],[22.85,'heart'],[27.02,'pass']
];
