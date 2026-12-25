// Run with Node 20+. All lettering is outlined; no npm dependencies required.
// --stats-only redraws what the workflow refreshes; --leetcode-only redraws one card.
const fs=require('node:fs');
const path=require('node:path');
const stats=require('./lib/compact-stats.cjs');
const assets=path.resolve(__dirname,'../assets');
const flag=name=>process.argv.includes('--'+name);

// Every image has a moving version and a still one for reduced motion, and phone layouts where needed.
function write(stem,render,{phone=true,suffix=''}={}){
  for(const mobile of phone?[false,true]:[false])for(const animated of [false,true]){
    const file=stem+(mobile?'-mobile':'')+(animated?'-animated':'')+suffix+'.svg';
    fs.writeFileSync(path.join(assets,file),render(mobile,animated));
  }
}
const card=render=>(mobile,animated)=>render(animated);

write('leetcode',card(stats.leetcode),{phone:false});
if(!flag('leetcode-only')){
  for(const name of ['consistency','monkeytype','hackerrank'])write(name,card(stats[name]),{phone:false});
  write('activity',stats.activity);
}
if(!flag('stats-only')&&!flag('leetcode-only')){
  const pages=require('./lib/pages.cjs');
  write('cover',(mobile,animated)=>pages.cover(mobile,animated,true));
  write('cover',(mobile,animated)=>pages.cover(mobile,animated,false),{suffix:'-light'});
  write('intro',pages.intro);
  for(const key of ['build','toolkit','traces','channel'])write('heading-'+key,(mobile,animated)=>pages.heading(key,mobile,animated));
  write('projects',pages.projects);
  write('skills',pages.skills);
  write('pursuits',pages.pursuits);
  [['Facebook','@ralphchrr'],['LinkedIn','Ralph Christian Borbon'],['Gmail','borbon.rchr@gmail.com'],['Discord','@haiseieie']].forEach(([title,handle],i)=>
    write('contact-'+title.toLowerCase(),(mobile,animated)=>pages.stamp(animated,title,handle,i*.3),{phone:false}));
}
console.log('Built the profile artwork, with still versions for reduced motion.');
