export const RESTAURANT_OPEN_MINUTE=0;
export const RESTAURANT_CLOSE_MINUTE=1440;
const clockFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
export function getDhakaClock(date=new Date()){
 const p=Object.fromEntries(clockFormat.formatToParts(date).map(x=>[x.type,x.value]));
 return {year:+p.year,month:+p.month,day:+p.day,hour:+p.hour,minute:+p.minute,second:+p.second};
}
export function isRestaurantOrderingOpen(){ return true; }
export function secondsUntilRestaurantOpens(){ return 0; }
export function formatRestaurantCountdown(seconds,locale='en'){
 const safe=Number.isFinite(Number(seconds))?Math.max(0,Math.floor(Number(seconds))):0;
 const values=[Math.floor(safe/3600),Math.floor(safe/60)%60,safe%60];
 const format=new Intl.NumberFormat(locale==='bn'?'bn-BD':'en-BD',{useGrouping:false,minimumIntegerDigits:2});
 return values.map(format.format).join(' : ');
}

// Advance requests are available during the overnight window in Bangladesh.
export function isRestaurantPreorderWindow(date=new Date()) {
 const {hour}=getDhakaClock(date);
 return hour>=22 || hour<10;
}
export function secondsUntilRestaurantDaytime(date=new Date()) {
 const {hour,minute,second}=getDhakaClock(date);
 if(!isRestaurantPreorderWindow(date)) return 0;
 return ((10-hour+24)%24)*3600-minute*60-second;
}
