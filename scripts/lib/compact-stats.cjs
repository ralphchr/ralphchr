// Four linked stat sheets and the contribution chart, redrawn by the stats workflow. No pictures in these:
// the workflow commits them every 12 hours, so they stay small.
const fs=require('node:fs');
const path=require('node:path');
const {SVG,C,n,CYCLE,TEAR}=require('./svg.cjs');
const root=path.resolve(__dirname,'../..');
const read=name=>JSON.parse(fs.readFileSync(root+'/assets/data/'+name+'.json','utf8'));

// Monday-Sunday streaks; an unfinished current week has a grace period.
function weekly(data){
  const weeks=new Map();
  for(const d of data.days){const date=new Date(d.date+'T00:00:00Z');date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);const monday=date.toISOString().slice(0,10);weeks.set(monday,(weeks.get(monday)||0)+d.count);}
  const values=[...weeks.values()];
  let longest=0,run=0;
  for(const v of values){run=v>0?run+1:0;longest=Math.max(longest,run);}
  let index=values.length-1,current=0;
  if(values[index]===0)index--;
  for(;index>=0&&values[index]>0;index--)current++;
  return {current,longest};
}

// A violet sheet on the cyan plate, with the headline number printed slightly off register.
function card(name,desc,animated,delay){
  const s=new SVG(400,300,name+' / public statistics',desc,animated);
  s.add(s.sheet(4,4,388,289),s.text(name.toUpperCase(),28,54,40,{font:'display',color:C.head,max:340}),`<path d="M29 68l70-3" stroke="${C.pink}" stroke-width="7" stroke-linecap="round"/>`);
  s.say=(t,x,y,size=15,options={})=>s.add(s.text(t,x,y,size,{color:C.soft,max:346,...options}));
  s.big=(value,unit)=>{
    const number=(color,x)=>s.text(value,x,146,80,{font:'display',color,max:260});
    const plate=(color,dx)=>`<g transform="translate(${dx} 0)">${number(color,28)}${s.jumps('translate',[[0,`${dx} 0`],[TEAR+delay,`${dx*4} 0`],[TEAR+delay+.1,`${-dx*3} 0`],[TEAR+delay+.22,`${dx} 0`]],CYCLE)}</g>`;
    s.add(plate(C.plate,-3),plate(C.pink,3),number(C.paper,28),s.text(unit,44+s.measure(value,80,'display'),144,20,{font:'bold',color:C.head,max:120}));
  };
  return s;
}
const stamp=(s,date)=>{s.say('As of '+date+' UTC',28,278,12);return s.finish();};

function consistency(animated){
  const data=read('github'),week=weekly(data),days=data.days.slice(-31);
  const total=data.days.reduce((sum,d)=>sum+d.count,0),recent=days.reduce((sum,d)=>sum+d.count,0),peak=Math.max(1,...days.map(d=>d.count));
  const s=card('GitHub',`${total} contributions from ${data.days[0].date} to ${data.through}. ${recent} in the last 31 days. Current weekly streak ${week.current}, best ${week.longest} within this window.`,animated,0);
  s.big(String(total),'total');
  s.say('Contributions / calendar',28,170);
  days.forEach((d,i)=>{
    const h=Math.max(3,d.count/peak*38),top=d.count===peak;
    s.add(`<rect x="${28+i*11}" y="${n(218-h)}" width="8" height="${n(h)}" rx="2" fill="${top?C.accent:C.paper}" fill-opacity="${d.count?1:.2}"><title>${d.date}: ${d.count}</title>${top?s.anim('fill',`${C.accent};${C.blue};${C.accent}`,1.2):''}</rect>`);
  });
  s.say(recent+' in 31 days',28,240,15,{color:C.paper});
  s.say(`${week.current}W streak · ${week.longest}W best`,28,260,15,{color:C.paper});
  return stamp(s,data.through);
}

function leetcode(animated){
  const data=read('leetcode');
  const s=card('LeetCode',`${data.solved} solved; rank ${data.ranking}. Difficulty bars show the share of solved problems, not completion of the full problem set.`,animated,.2);
  s.big(String(data.solved),'solved');
  Object.entries(data.difficulties).forEach(([name,d],i)=>{
    const y=180+i*27,width=Math.max(6,176*d.solved/Math.max(1,data.solved)),color=[C.teal,C.blue,C.accent][i];
    s.say(name[0].toUpperCase()+name.slice(1),28,y,15,{color:C.paper,max:100});
    s.add(`<rect x="134" y="${y-12}" width="176" height="12" rx="6" fill="${C.paper}" opacity=".14"/><rect x="134" y="${y-12}" width="${n(width)}" height="12" rx="6" fill="${color}">${s.anim('width',`6;${n(width)};${n(width)}`,6,{begin:i*.2,keyTimes:'0;.18;1',mode:'linear'})}</rect>`);
    s.add(s.text(String(d.solved),366,y+1,28,{font:'display',align:'end'}));
  });
  s.say('Rank #'+data.ranking.toLocaleString('en-US'),366,260,14,{align:'end'});
  return stamp(s,data.updated);
}

function hackerrank(animated){
  const data=read('hackerrank');
  const s=card('HackerRank',data.tracks.map(t=>`${t.name}: ${t.solved} solved; rank ${t.rank}`).join('. ')+'. Track totals are not summed.',animated,.4);
  const shown=data.tracks.slice(0,4);
  s.big(String(data.tracks.length),'tracks');
  shown.forEach((t,i)=>{
    const y=174+i*25,size=14.5;
    if(animated)s.add(`<rect x="22" y="${y-18}" width="350" height="24" rx="8" fill="${C.plate}" opacity="0">${s.anim('opacity',shown.map((_,j)=>j===i?.28:0).join(';'),shown.length*.8)}</rect>`);
    s.say(t.name,28,y,size,{color:C.paper,max:250});
    const from=n(38+s.measure(t.name,size));
    if(from<320)s.add(`<path d="M${from} ${y-3}H324" stroke="${C.paper}" stroke-opacity=".35" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`);
    s.add(s.text(String(t.solved),366,y+1,27,{font:'display',align:'end'}));
  });
  s.say('Solved per track',366,278,12,{align:'end'});
  return stamp(s,data.updated);
}

function monkeytype(animated){
  const data=read('monkeytype'),[best,other]=data.personalBests;
  const s=card('Monkeytype',data.personalBests.map(p=>`${p.seconds}s English personal best: ${p.wpm} WPM, ${p.accuracy}% accuracy`).join('. ')+`. ${data.completedTests} completed tests.`,animated,.6);
  const wpm=best.wpm.toFixed(2);
  s.big(wpm,'WPM');
  if(animated)s.add(`<rect x="${n(52+s.measure(wpm,80,'display')+s.measure('WPM',20,'bold'))}" y="94" width="6" height="52" rx="3" fill="${C.accent}">${s.anim('opacity','1;0',1)}</rect>`);
  s.say(`${best.seconds}s best · ${best.accuracy.toFixed(2)}% accuracy`,28,176);
  if(other){
    s.add(`<rect x="24" y="190" width="346" height="44" rx="10" fill="${C.ink}"/>`);
    s.say(`${other.seconds}s · ${other.accuracy.toFixed(2)}%`,38,217,14,{color:C.paper,max:180});
    s.add(s.text(other.wpm.toFixed(2)+' WPM',356,222,28,{font:'display',color:C.plate,align:'end'}));
  }
  s.say(`${data.completedTests} tests · ${(data.timeTyping/60).toFixed(1)} min typing`,28,258,15,{color:C.paper});
  return stamp(s,data.updated);
}

// The chart is printed on a violet sheet, in pink with cyan points.
function activity(mobile,animated){
  const data=read('github'),days=data.days.slice(-31),w=mobile?600:1200,h=mobile?400:340,p=mobile?30:44,size=mobile?19:15;
  const total=days.reduce((sum,d)=>sum+d.count,0),peak=Math.max(1,...days.map(d=>d.count)),faint=C.soft;
  const s=new SVG(w,h,'Contribution signal / last 31 days',`Daily GitHub contributions, ${days[0].date} to ${data.through}. ${total} contributions. Exact counts are in point titles.`,animated);
  s.add(s.sheet(4,4,w-12,h-11));
  const head=(color,dx)=>s.text('LAST 31 DAYS',p+dx,62,mobile?44:48,{font:'display',color});
  s.add(head(C.plate,-3),head(C.pink,3),head(C.paper,0));
  s.add(s.text(total+' contributions',mobile?p:w-p-8,mobile?94:58,mobile?20:21,{font:'bold',color:C.plate,align:mobile?'start':'end'}));
  const left=p+(mobile?52:44),right=w-p-14,top=mobile?148:106,bottom=h-84,max=Math.max(4,Math.ceil(peak/4)*4);
  const points=days.map((d,i)=>[n(left+i*(right-left)/30),n(bottom-d.count/max*(bottom-top))]);
  for(let i=0;i<=4;i++){
    const y=top+i*(bottom-top)/4;
    s.add(`<path d="M${left} ${y}H${right}" stroke="${C.paper}" stroke-opacity=".14" stroke-dasharray="2 8" stroke-width="2"/>`,s.text(String(Math.round(max*(1-i/4))),left-12,y+6,size,{color:faint,align:'end'}));
  }
  const trace=points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');
  s.add(`<path d="${trace}L${right} ${bottom}H${left}Z" fill="${C.accent}" opacity=".28"/><path d="${trace}" fill="none" stroke="${C.accent}" stroke-width="4" stroke-linejoin="round"/>`);
  points.forEach(([x,y],i)=>s.add(`<circle cx="${x}" cy="${y}" r="${mobile?3.5:4.5}" fill="${C.ink}" stroke="${C.plate}" stroke-width="2.5"><title>${days[i].date}: ${days[i].count} contributions</title></circle>`));
  if(animated)s.add(`<circle r="9" fill="${C.paper}" stroke="${C.pink}" stroke-width="4" cx="${points[0][0]}" cy="${points[0][1]}">${s.anim('cx',points.map(q=>q[0]).join(';'),7.75)}${s.anim('cy',points.map(q=>q[1]).join(';'),7.75)}</circle>`);
  // The busiest day gets a starburst beside its point.
  const at=days.findIndex(d=>d.count===peak),[px]=points[at],bx=n(px+(px>w/2?-52:52)),by=top+4;
  const star=Array.from({length:24},(_,i)=>{const r=i%2?24:36,a=i*Math.PI/12;return `${n(bx+r*Math.cos(a))},${n(by+r*Math.sin(a))}`;}).join(' ');
  s.add(`<g><polygon points="${star}" fill="${C.sky}"/>${s.text(String(peak),bx,by+10,30,{font:'display',color:C.ink,align:'middle'})}${s.move('rotate',`0 ${bx} ${by};7 ${bx} ${by};-5 ${bx} ${by}`,1.5)}</g>`);
  for(let i=0;i<31;i+=10)s.add(s.text(days[i].date.slice(5),points[i][0],bottom+32,size,{color:faint,align:i===30?'end':i?'middle':'start'}));
  s.add(s.text(days[0].date+' to '+data.through,p,h-30,size-1,{color:faint}));
  return s.finish();
}
module.exports={consistency,activity,leetcode,hackerrank,monkeytype};
