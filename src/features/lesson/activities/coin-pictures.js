// CBN reference pairs, https://www.cbn.gov.ng/currency/legaltender.html
// File, source width and height, face width and height, front/back left and top.
export const faces={
  5:['N5',424,173,199,112,7,39,209,39],
  10:['N10',421,141,196,93,11,29,214,29],
  20:['N20',439,147,200,97,5,37,211,38],
  50:['N50',430,146,200,88,6,41,211,40],
  100:['N100_new',428,153,201,98,5,41,211,42],
  200:['N200',448,149,209,94,5,40,221,41],
  500:['N500',435,156,200,105,6,36,212,35],
  1000:['N1000',423,144,196,97,6,35,207,35],
  alt200:['N200_redesigned',432,109,210,103,3,2,218,2],
  alt500:['N500_redesigned',420,103,204,97,3,2,213,2],
  alt1000:['N1000_redesigned',410,101,200,95,2,2,206,2],
  classic:['N100_old',459,152,209,97,6,36,224,40],
};
export const noteFiles=Object.values(faces).map(([name])=>'coins/'+name+'.png');
// CBN reference pairs, https://www.cbn.gov.ng/currency/legaltender.html
// Source width, height, face width, value-side x, other-side x, top.
const pictures={
  '1k':['1_Kobo',762,390,372,6,386,9],
  '10k':['10_Kobo',757,377,374,2,380,2],
  '50k':['50_Kobo',312,197,143,6,149,36],
  '₦1':['1_Naira',1040,491,488,0,490,0],
  '₦2':['N2',323,197,141,151,10,41],
};
export const coinFiles=Object.values(pictures).map(([name])=>'coins/'+name+'.png').concat(noteFiles);
export const words=value=>value.startsWith('₦')?value.slice(1)+' naira':value.slice(0,-1)+' kobo';
export function picture(value,back=false,angle=0){
  const [name,w,h,d,x,other,y]=pictures[value];
  const style=`background-image:url("./coins/${name}.png");background-size:${100*w/d}% ${100*h/d}%;background-position:${100*(back?other:x)/(w-d)}% ${100*y/(h-d)}%;transform:rotate(${angle}deg)`;
  return `<span class="ng-photo" style='${style}' role="img" aria-label="${back?'Coat of arms':words(value)}"></span>`;
}
