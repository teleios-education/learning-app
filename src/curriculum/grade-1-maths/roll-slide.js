const step=(title,text,scene)=>({title,text,scene});
const choose=(kind,prompt,options)=>({kind,prompt,options});
const explain=(shape,prompt,options)=>({kind:'why',shape,prompt,options});
export const rollSlide={
  id:'M13-L118',title:'Roll, Slide and Stack',short:'Roll, Slide and Stack',type:'roll-slide',art:['⚽','🥫','🧱'],
  intro:'Help Chidi test his toys.',model:'Look at the part touching the ramp or table.',
  teaching:[
    step('Watch the star','A ramp is a sloping path. Tap Push. The ball rolls down. Watch the star turn as the ball moves.','ball'),
    step('A sliding box','What will the star do this time? Tap Push. The box slides on its flat face. The star stays the same way up.','box'),
    step('One tin, two ways','A tin can roll on its curved side. Tap Push. Then stand the same tin on a flat end on the table. Will it stay still?','tin'),
    step('Build a tower','Stack means put one thing on top of another. Tap Stack. The big box has a flat top for the little box to sit on.','tower'),
    step('A tricky tip','This pyramid stands on its flat bottom. Can it stand on its tip? Tap Turn it over. A point is too small to hold it steady.','tip'),
    step('Wheels for Chidi','Square wheels get stuck. What could help the car roll? Tap Change wheels. The round wheels turn on their curved edges.','car'),
  ],
  guided:[
    choose('ramp','Which toy can roll down the ramp? Try one.',['box','ball']),
    explain('ball','Why can the ball roll?',['curved','flat']),
    choose('slide','Which toy can slide down on a flat face?',['ball','cube']),
    choose('stand','Stand the milk tin on the table so it will stay still. Choose a picture.',['side','tin']),
    choose('tower','Help Chidi stack his little box. Which piece has a flat top?',['pyramid','box','ball']),
    choose('wheel','Which wheel will help Chidi’s car roll?',['round','square']),
  ],
  check:[
    choose('stand','Help Zainab put the paint tin on the table. Which way will keep it still?',['paint','paintSide']),
    choose('tower','Build a tower for Zainab. Choose a piece that can hold the small box on top.',['ball','cube','tin']),
    choose('ramp','Which one will roll down the ramp?',['cube','pyramid','side']),
    explain('side','Why did the tin roll down the ramp?',['flat','curved']),
  ],
  retry:[
    choose('stand','Stand a cardboard tube on the table. Which way will stop it rolling?',['tubeSide','tube']),
    choose('tower','Choose a bottom piece for a new tower. It needs a flat top.',['box','pyramid','side']),
    choose('ramp','Which one will roll down this ramp?',['tubeSide','box']),
    explain('tubeSide','Why can the tube roll on its side?',['curved','flat']),
  ],
};
