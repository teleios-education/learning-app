const sale=(before,sold,claim)=>({before,sold,claim});
const delivery=(before,goal)=>({before,goal});

export const shop={
  id:'M06-L053',title:'Check the Shop Count',short:'Check the Shop Count',type:'shop-check',art:['🏪','🥖','🧺'],
  intro:'Help Ada count the rolls in her shop.',
  model:'Ada sold three of ten rolls. Seven are left. Put the three back to check. There are ten again.',
  teaching:[
    {scene:'open',title:'Welcome to Ada’s shop',text:'Ada baked 10 rolls. She sells 3. Will there be more rolls on the tray or fewer?'},
    {scene:'sold',title:'Pack the order',text:'Put 3 rolls in the bag. The tray has fewer rolls now. Use minus. Ten minus three makes seven.'},
    {scene:'claim',title:'Can Ada sell 8 more?',text:'Ada thinks she has 8 left. Count just the rolls on the tray. There are 7. She needs one more to fill an order for 8.'},
    {scene:'back',title:'Put them back to check',text:'Put the 3 rolls back with the 7. Seven plus three makes ten. We have all 10 again. Our count was right!'},
    {scene:'order',title:'A new order',text:'Ada needs 9 rolls. She has 4. Match each roll with a space in the order. How many spaces are still empty?'},
    {scene:'more',title:'Fill the empty spaces',text:'Count the yellow spaces. Five more rolls will fill them. Use plus to add the new rolls. Four plus five makes nine.'},
    {scene:'undo',title:'Check the delivery',text:'Take away the 5 new rolls. We have 4 again. That is how many we had at the start.'},
  ],
  guided:[sale(9,3,7),delivery(4,9),sale(18,7)],
  check:[sale(14,6,9),delivery(5,11),sale(18,8)],
  retry:[sale(12,5,8),delivery(6,13),sale(16,7)],
};
