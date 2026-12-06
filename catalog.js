// Coordinates match the editable Blender model. Direction points from the subject to the lens.
const entry = (title, summary, detail, target, direction, width, frame) =>
  ({title, summary, detail, target, direction, width, frame});

export const groups = {
  gestures: {title:'Gestures', ids:['wave','wonder','heart','brace']},
  optics: {title:'Optics', ids:['iris','focus','filter']},
  fieldkit: {title:'Field kit', ids:['slate','antenna','loupe']}
};
export const actions = {
  wave: entry('Wave hello','An open-handed greeting','He turns toward you and waves before settling back into flight.',[.83,-.20,1.46],[.57,-1,-.08],3.6,30),
  wonder: entry('Follow a memory','Curiosity','His gaze follows the film as he reaches toward a passing memory.',[.55,-.12,1.47],[.38,-1,.04],3.65,47),
  heart: entry('Hand on heart','Gratitude','He lowers his camera head and draws a gloved hand to his chest.',[.99,-.07,1.38],[1.10,-.18,-1],3.8,49),
  brace: entry('Startle and brace','Surprise','His head recoils and both forearms rise to shield the lens.',[1,-.06,1.40],[1.5,-1,-.10],3.45,39),
  iris: entry('Open the iris','Nine aperture blades','Watch the individual blades move around the amber glass.',[1.84,-.20,1.73],[.92,-.56,.24],1.19,31),
  focus: entry('Pull focus','Telescoping lens','The lens barrel travels along its optical axis.',[1.82,-.18,1.72],[.19,-1,.31],1.42,31),
  filter: entry('Swing the filter','Hinged optical glass','A glass filter swings into the optical path.',[1.83,-.03,1.73],[1,.22,.37],1.55,31),
  slate: entry('Open the slate','Miniature clapperboard','The marked clapper opens on its hinge. Press again to snap it shut.',[.30,.34,1.60],[-.10,1,.13],1.26,31),
  antenna: entry('Raise the antenna','Telescopic receiver','Nested metal tubes extend from the film magazine.',[.56,.31,2.05],[.34,.94,.12],2.06,31),
  loupe: entry('Reveal a print','Illuminated contact viewer','Slide out the lightbox to examine a 1926 photograph of a Harlem library.',[-.045,-.35,1.32],[-1,-.51,.34],.89,31)
};
export const groupFor = id => Object.keys(groups).find(key=>groups[key].ids.includes(id));

