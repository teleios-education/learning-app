const flight = (from,step,hops) => ({from,step,hops});
export const rocket = {
  id:'M04-L015', title:'High-Five and Ten-Step', short:'Count in fives and tens', type:'count-by', art:['🖐️','🚀','🖐️'],
  intro:'Help the rocket fly by counting in fives and tens.',
  model:'One hand has 5 fingers. Two hands have 10. Three hands have 15.',
  teaching:[
    {scene:'hands',title:'Count fingers in fives',text:'One hand has 5 fingers. Two hands have 10. Three hands have 15. Each new hand adds 5.'},
    {scene:'five',title:'Fly from 15',text:'Add one more hand. Count 5 more from 15 to get 20. Add another hand to get 25. The last digit goes 5, 0, 5.'},
    {scene:'back5',title:'Fly back in fives',text:'Start at 25. Hide one hand. Now there are 20 fingers. Hide another hand. We are back at 15.'},
    {scene:'ten',title:'Two hands make 10',text:'A pair of hands has 10 fingers. A bundle has 10 sticks. Count the bundles with me. 10, 20, 30.'},
    {scene:'forward10',title:'Fly from 30',text:'Add a bundle to 30. That makes 40. Another bundle makes 50. A jump to 35 is too small. That adds only 5.'},
    {scene:'back10',title:'Fly back in tens',text:'Take away one bundle at a time. Start at 50. Count back to 40, then 30. Each number ends in 0.'},
  ],
  guided:[flight(15,5,1),flight(20,-5,1),flight(30,10,1),flight(40,-10,1)],
  check:[flight(15,5,3),flight(30,-5,3),flight(30,10,3),flight(60,-10,3),flight(70,10,3)],
  retry:[flight(25,5,3),flight(40,-5,3),flight(40,10,3),flight(70,-10,3),flight(80,10,2)],
};

const build = (count,kind='town',start=0) => ({count,kind,start});
export const city = {
  id:'M04-L016', title:'Build a Number City', short:'Build tens and ones', type:'place-value', art:['🏢','🏠','🏙️'],
  intro:'Build a town with towers and houses.',
  model:'A tower has 10 homes. A little house has 1 home.',
  teaching:[
    {scene:'build',title:'Make 32 sticks',text:'One bundle holds 10 sticks. Count three bundles. 10, 20, 30. Count two more sticks. 31, 32.'},
    {scene:'digits',title:'What does each digit tell us?',text:'The 3 in 32 tells us how many bundles of 10 we have. It goes under Tens. The 2 tells us how many loose sticks we have. It goes under Ones.'},
    {scene:'open',title:'Untie one bundle',text:'We still have all the sticks. Two bundles make 20. The 10 sticks we untied and the other 2 make 12 loose sticks. 20 and 12 still make 32.'},
    {scene:'tie',title:'Tie them up again',text:'Tie 10 of the 12 loose sticks together. Now we have 3 bundles and 2 loose sticks again. We only moved the sticks. We still have 32.'},
    {scene:'town',title:'A town with 32 homes',text:'Each tower has 10 homes. Each little house has 1 home. Three towers and two houses make 32 homes. Two towers and three houses would make only 23.'},
    {scene:'shop',title:'Pack 32 pencils',text:'A pack holds 10 pencils. Three packs hold 30 pencils. Add 2 loose pencils to fill an order for 32.'},
  ],
  guided:[build(14,'sticks'),build(23,'trade'),build(30),build(43,'shop')],
  check:[build(46,'trade'),build(78),build(100,'town',70),build(57,'shop'),build(25,'tie')],
  retry:[build(35,'trade'),build(62),build(100,'town',40),build(64,'shop'),build(37,'tie')],
};
