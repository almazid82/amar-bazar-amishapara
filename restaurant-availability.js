export const RESTAURANT_OPEN_MINUTE=600;
export const RESTAURANT_CLOSE_MINUTE=1440;
const clockFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
export function getDhakaClock(date=new Date()){
 const p=Object.fromEntries(clockFormat.formatToParts(date).map(x=>[x.type,x.value]));
 return {year:+p.year,month:+p.month,day:+p.day,hour:+p.hour,minute:+p.minute,second:+p.second};
}
export function isRestaurantOrderingOpen(date=new Date()){
 const c=getDhakaClock(date), m=c.hour*60+c.minute;
 return m>=RESTAURANT_OPEN_MINUTE&&m<RESTAURANT_CLOSE_MINUTE;
}
export function secondsUntilRestaurantOpens(date=new Date()){
 if(isRestaurantOrderingOpen(date))return 0;
 const c=getDhakaClock(date), target=Date.UTC(c.year,c.month-1,c.day,4,0,0);
 return Math.max(0,Math.floor((target-date.getTime())/1000));
}
export function formatRestaurantCountdown(seconds,locale='en'){
 const safe=Number.isFinite(Number(seconds))?Math.max(0,Math.floor(Number(seconds))):0;
 const values=[Math.floor(safe/3600),Math.floor(safe/60)%60,safe%60];
 const format=new Intl.NumberFormat(locale==='bn'?'bn-BD':'en-BD',{useGrouping:false,minimumIntegerDigits:2});
 return values.map(format.format).join(' : ');
}
