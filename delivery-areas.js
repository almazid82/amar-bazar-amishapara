// Local fallback for the owner-supplied food and medicine delivery chart.
// Grocery orders also use the area fee, plus Tk 20 per kg for each kg-based grocery line.
const rows = [
  ['10','Amishapara',30],['10','Bihirgaon',30],['10','Bhadgaon',30],['10','Afulshi',40],['10','Bachairgaon',40],['10','Bashukipara',40],['10','Barahinagar',40],['10','Narayan Bhatt',40],['10','Paniyashala',40],['10','South Kaicherbag',40],['10','Keshabpur Mogarjan',50],['10','Dhanupur',50],['10','Manikyanagar',50],['10','Noya Rajarampur',50],['10','Sanarbag',50],['10','Haji Market',50],['10','Noagaon',50],['10','West Keshabpur',50],['10','Baro Gobindapur',60],['10','Kesharkhil',60],['10','Badapara',60],['10','Kanshnagar',60],['10','Padipara',70],['10','Satgharia',70],['10','Betua Bazar',80],['10','It Pukurpar',80],['10','Aichapara',80],['10','Krishnapur',80],['10','Kajirikhil',80],['10','Naudi',80],['10','Taltala',80],['10','Koler Gora',80],['10','Tatharkhil',90],['10','Abirpara',100],['10','Shokarpur',100],['10','Kachihata',120],['10','Batgram',130],
  ['8','West Chandpur',40],['8','Meripara',40],['8','Abdullahpur',40],['8','Dhanyapur',50],['8','Muradpur',50],['8','West Daulatpur',60],['8','Sonapur',60],['8','Hasanpur',70],['8','Tinteri',80],['8','Kalikapur',90],['8','Barahipur',100],['8','Noagaon',100],['8','Hirapur',100],['8','Kotbariya',100],['8','Mahtabpur',110],['8','Badarpur',120],['8','Chandinagar',130],
  ['9','Brajergoun',40],['9','Palpara Doctor Bari Area',40],['9','Palpara Molla Bari Area',40],['9','Samarkhil',40],['9','Duaripara',50],['9','Palpara Chourasta',80],['9','Amirabad',90],['9','Notun Bazar',90],['9','Dewti',90],['9','Durga Daulatpur',90],['9','Muhitkhola',90],['9','Sarkamat',90],['9','Batkhil',100],['9','Muhuriganj',110],['9','Andirpar',110],['9','Birshrestha Ruhul Amin Nagar',110],['9','Nabagram',110],['9','Dumuria',120],['9','Surahali',120],['9','Hatpatish',120],['9','Kumargharia',120],['9','Nandiyapara',120],['9','Ramdebpur',120],['9','Banipur',120],['9','Patish',120],['9','Ghaserkhil',150],['9','Gunshing',150],['9','Pitambaropur',150],
  ['other','Gopalpur',120],['other','Atiyakandi',120],['other','Tulachara',120],['other','Jinu Market',190],['other','Sonaimuri',300],['other','Chowmuhani Chourasta',300]
];

const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const localDeliveryAreas = rows.map(([union,name,fee]) => ({id:slug((union==='other'?'other':'union-'+union)+'-'+name),name,fee,union}));
export const deliveryUnions = [
  {id:'10',label:'10 No. Amishapara Union'},
  {id:'8',label:'8 No. Sonapur Union'},
  {id:'9',label:'9 No. Dewti Union'},
  {id:'other',label:'Other areas'}
];
export function deliveryUnionForName(name) {
  const normalized = String(name||'').toLowerCase().replace(/[^a-z0-9]+/g,'');
  return localDeliveryAreas.find(area=>area.name.toLowerCase().replace(/[^a-z0-9]+/g,'')===normalized)?.union || 'other';
}
