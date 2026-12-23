const groups = [
  {id:'riders', icon:'➜', en:'Rider Portal', bn:'রাইডার পোর্টাল', descEn:'Order collection and delivery', descBn:'অর্ডার সংগ্রহ ও পৌঁছে দেওয়া'},
  {id:'business', icon:'▥', en:'Business Administration Portal', bn:'ব্যবসা প্রশাসন পোর্টাল', descEn:'Planning and daily operations', descBn:'পরিকল্পনা ও দৈনন্দিন কার্যক্রম'},
  {id:'technology', icon:'⌘', en:'Technology Portal', bn:'প্রযুক্তি পোর্টাল', descEn:'Website and technology support', descBn:'ওয়েবসাইট ও প্রযুক্তি সহায়তা'},
];
const members = [
  ['shamsul-al-mazid','Shamsul Al Mazid','শামসুল আল মাজিদ','technology','Chief Technology Officer (CTO)','প্রধান প্রযুক্তি কর্মকর্তা (CTO)','Leads technology planning, website development and technical reliability.','প্রযুক্তির পরিকল্পনা, ওয়েবসাইট উন্নয়ন ও কারিগরি নির্ভরযোগ্যতা দেখেন।','Amarbazar-2027-07'],
  ['fojla-rabby','Fojla Rabby','ফজলা রাব্বী','business','Business & Digital Operations Manager','ব্যবসা ও ডিজিটাল কার্যক্রম ব্যবস্থাপক','Coordinates business activities and digital operations.','ব্যবসায়িক কার্যক্রম ও ডিজিটাল অপারেশনের সমন্বয় করেন।','Amarbazar-2027-08'],
  ['yeasin-arafat','Yeasin Arafat (USA)','ইয়াসিন আরাফাত (যুক্তরাষ্ট্র)','business','Adviser & Strategic Support','উপদেষ্টা ও কৌশলগত সহায়তা','Provides advice and strategic support for business planning.','ব্যবসার পরিকল্পনায় পরামর্শ ও কৌশলগত সহায়তা দেন।','Amarbazar-2027-05'],
  ['fakhrul-islam','Fakhrul Islam','ফখরুল ইসলাম','business','Operating Manager','অপারেটিং ম্যানেজার','Coordinates day-to-day operations and follows up on service work.','দৈনন্দিন কার্যক্রমের সমন্বয় ও সেবার কাজের খোঁজ রাখেন।','Amarbazar-2027-06'],
  ['mehedi-hasan-bishal','Mehedi Hasan Bishal','মেহেদী হাসান বিশাল','riders','Delivery Rider','ডেলিভারি রাইডার','Collects prepared orders and delivers them to customers.','প্রস্তুত অর্ডার সংগ্রহ করে গ্রাহকের কাছে পৌঁছে দেন।','Amarbazar2027-01'],
  ['fardin-islam-rifat','Fardin Islam Rifat','ফারদিন ইসলাম রিফাত','riders','Delivery Rider','ডেলিভারি রাইডার','Collects orders from shops and delivers them to the customer’s address.','দোকান থেকে অর্ডার সংগ্রহ করে গ্রাহকের ঠিকানায় পৌঁছে দেন।','Amarbazar-2027-02'],
  ['faridul-islam-forid','Faridul Islam Forid','ফরিদুল ইসলাম ফরিদ','riders','Delivery Rider','ডেলিভারি রাইডার','Handles order pickup and delivery to customers.','অর্ডার সংগ্রহ ও গ্রাহকের কাছে পৌঁছে দেওয়ার কাজ করেন।','Amarbazar-2027-03'],
  ['fazaed-uddin-sohan','Fazaed Uddin Sohan','ফাজায়েদ উদ্দিন সোহান','riders','Delivery Rider','ডেলিভারি রাইডার','Collects and delivers customer orders from local shops.','স্থানীয় দোকান থেকে গ্রাহকের অর্ডার সংগ্রহ করে পৌঁছে দেন।','Amarbazar-2027-04']
];
function renderTeam(){
  const host=document.querySelector('#amarTeamDirectory');if(!host)return;
  const bn=document.documentElement.lang==='bn';
  host.innerHTML='<h3>'+(bn?'আমার বাজার টিম':'Meet the Amar Bazar team')+'</h3><p>'+(bn?'আমাদের সেবা এগিয়ে নিতে যাঁরা কাজ করছেন।':'The people helping move Amar Bazar forward.')+'</p>'+groups.map(group=>`
    <section class="team-group"><div class="team-group-heading"><span aria-hidden="true">${group.icon}</span><div><h4>${bn?group.bn:group.en}</h4><small>${bn?group.descBn:group.descEn}</small></div></div>
    <div class="team-grid">${members.filter(m=>m[3]===group.id).map(m=>`<article class="team-card"><img src="assets/team/${m[0]}.jpg" alt="" loading="lazy" width="420" height="420"><div><h5>${bn?m[2]:m[1]}</h5><b>${bn?m[5]:m[4]}</b><p>${bn?m[7]:m[6]}</p><small>${bn?'টিম আইডি':'Team ID'} · ${m[8]}</small></div></article>`).join('')}</div></section>`).join('');
}
renderTeam();
window.addEventListener('amar-language-change',renderTeam);
