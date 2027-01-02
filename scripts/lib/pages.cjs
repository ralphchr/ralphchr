// The README: the earlier profile's sections in their earlier order, dressed as the portfolio at
// ralphchr.vercel.app, with RC in his city, navy sheets over the cyan plate, and title lettering that tears.
const fs=require('node:fs');
const path=require('node:path');
const {SVG,C,n,scenes,CYCLE,TEAR}=require('./svg.cjs');
const icons=require('../../assets/rcverse/icons.json');
const stack=path.resolve(__dirname,'../../assets/stack');

const line=body=>({stroke:'currentColor',sw:2,body});
const GO=line('<path d="M7 17 17 7M8 7h9v9"/>');
const BRACES=line('<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>');
const SPARK=line('<path d="m12 3 2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>');
const WAVES=line('<path d="M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4"/>');
const MESSAGE=line('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM7 8h10M7 12h6"/>');
// The tool marks the earlier README used, without their tiles, so they take any colour.
const tool=name=>{
  const [,transform,body]=fs.readFileSync(`${stack}/${name}.svg`,'utf8').match(/<g transform="([^"]+)" fill="[^"]+">([\s\S]*?)<\/g>/);
  return {box:'11 11 26 26',fill:'currentColor',body:`<g transform="${transform}">${body}</g>`};
};

// ---- Shared pieces ----
// Where RC is inside each captured frame, as left, top, right and bottom fractions of it. His scarf trails outside.
const POSE={day:[.378,.03,.983,.917],night:[.408,.024,.98,.684],swing:[.612,0,.924,.946],fall:[0,0,1,1],tumble:[0,0,1,1],'phone-day':[.092,.013,.984,.985]};
// RC alone, `height` tall, with his left edge at x and his top at y.
function figure(s,pose,x,y,height,sway){
  const rc=scenes[pose].rc,[left,top,,bottom]=POSE[pose],k=height/((bottom-top)*rc.h);
  return `<g transform="translate(${n(x-(rc.x+left*rc.w)*k)} ${n(y-(rc.y+top*rc.h)*k)}) scale(${n(k)})">${s.swung(s.hero(pose),sway)}</g>`;
}
// The cyan and pink plates show behind some lettering for a moment, in step with the titles.
const glitch=(s,draw,delay)=>s.animated?[[C.plate,-4],[C.echo,4]].map(([color,dx],i)=>`<g opacity="0" transform="translate(${dx} 0)">${draw(color)}${s.cuts('opacity',[[0,0],[TEAR+delay+i*.08,1],[TEAR+delay+.3,0]],CYCLE)}</g>`).join(''):'';
// Lit for one beat out of `count`, in turn.
const turn=(s,i,count,beat)=>s.cuts('opacity',i?[[0,0],[i*beat,1],[(i+1)*beat,0]]:[[0,1],[beat,0]],n(count*beat));
const bob=(s,content,dx,dy,dur,begin=0)=>`<g>${content}${s.move('translate',`0 0;${dx} ${dy};0 0`,dur,{mode:'linear',begin})}</g>`;
// A small ink label with paper lettering: it reads on GitHub's light page and on its dark one.
function label(s,text,x,y,size){
  const width=n(s.measure(text,size,'bold')+size*1.4),height=n(size*1.9);
  return `<rect x="${x+5}" y="${y+4}" width="${width}" height="${height}" fill="${C.plate}"/><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${C.ink}"/>${s.text(text,x+size*.7,n(y+height/2+s.cap('bold',size)/2),size,{font:'bold',color:C.paper})}`;
}

// ---- Banner: noon over the city in GitHub's light theme, night in its dark one. RC sits on the portfolio link. ----
function cover(mobile,animated,night){
  const view=(mobile?'phone-':'')+(night?'night':'day'),pose=night?'night':'day';
  const [w,h]=mobile?[600,540]:[1200,480];
  const s=new SVG(w,h,'RC_: Ralph Christian Borbon',`Always becoming, always building. A creative mind. A problem-solving spirit. Cebu, Philippines. Portfolio: https://ralphchr.vercel.app/`,animated,{radius:20});
  const bar=(y,height,edge)=>`<rect y="${y}" width="${w}" height="${height}" fill="${C.ink}"/><rect y="${edge}" width="${w}" height="5" fill="${C.plate}"/>`;
  const put=(text,x,y,size,options={})=>s.text(text,x,y,size,{font:'bold',color:C.paper,...options});
  s.add(s.scene(view,{w,h},mobile?[0,180,600,540]:[0,140,1280,512],{hero:false}));
  // A blue wash so the sky matches the sheets. RC and the lettering go on top of it.
  s.add(`<rect width="${w}" height="${h}" fill="${night?C.tint:C.button}" opacity="${night?.25:.45}"/>`);
  const side=mobile?22:40;
  s.add(bar(0,64,64),put('RC_',side,47,mobile?38:42,{font:'display'}),put('RALPH CHRISTIAN BORBON',side+(mobile?96:118),41,mobile?19:21),put('@RALPHCHR',w-side,41,mobile?19:21,{color:C.plate,align:'end'}));
  const linkTop=mobile?352:326;
  const url=mobile?'ralphchr.vercel.app':'https://ralphchr.vercel.app/';
  s.add(s.sheet(mobile?14:40,linkTop,mobile?570:1120,mobile?104:98),
    put('EXPLORE MY PORTFOLIO',mobile?38:72,linkTop+34,mobile?19:18,{color:C.soft}),
    put(url,mobile?38:72,linkTop+(mobile?82:78),36,{color:C.paper,max:mobile?350:600}));
  if(!mobile)s.add(bob(s,s.chip('ENTER',1136,349,24,{icon:GO,anchor:'end'}).svg,6,0,1.6));
  const height=mobile?180:night?220:250,sits=night?(mobile?.9:.96):.64;
  s.add(figure(s,pose,mobile?400:night?750:740,n(linkTop-sits*height),height));
  const room=mobile?550:690;
  const first=s.inked(['ALWAYS','BECOMING,'],mobile?22:40,mobile?152:180,mobile?78:108,{tone:1,fit:room});
  s.add(first.svg,s.inked(['ALWAYS','BUILDING'],mobile?22:40,mobile?232:282,first.size,{tone:0,delay:.12}).svg);
  if(mobile){
    s.add(bar(472,68,467),put('CEBU, PHILIPPINES',22,500,19),put('A creative mind. A problem-solving spirit.',22,526,19,{color:C.plate}));
  }else s.add(bar(442,38,437),put('CEBU, PHILIPPINES',40,467,18),put('A creative mind. A problem-solving spirit.',1160,467,18,{align:'end'}));
  s.add(s.misprint(w,h));
  return s.finish();
}

// Items joined with red slashes and wrapped to the room.
function slashed(s,items,x,y,size,room){
  let cx=x,svg='';
  items.forEach((item,i)=>{
    const width=s.measure(item,size),gap=size*1.1;
    if(cx>x&&cx+width>x+room){cx=x;y+=size*1.55;}
    svg+=s.text(item,cx,y,size,{color:C.soft,max:room});
    cx+=width;
    if(i<items.length-1){
      if(cx+gap<x+room)svg+=s.text('/',cx+gap/2,y,size,{color:C.accent,align:'middle'});
      cx+=gap;
    }
  });
  return {svg,y};
}

// ---- Intro ----
const LINE='I write code, shape visual identities, and build interactive experiences.';
const INTERESTS=['Software development','Design','AI','Games','Cybersecurity'];
function intro(mobile,animated){
  const w=mobile?600:1200,x=mobile?54:74,room=w-x-34;
  const s=new SVG(w,0,'UP Cebu · Computer Science - II',`Based in Cebu, Philippines. ${LINE} Interests: ${INTERESTS.join(', ')}.`,animated);
  const kicker='UP CEBU · COMPUTER SCIENCE - II',size=s.fit(kicker,mobile?27:28,room,'bold');
  const draw=color=>s.text(kicker,x,54,size,{font:'bold',color});
  const words=s.para(LINE,x,106,mobile?27:30,room,{font:'bold'});
  const tags=slashed(s,INTERESTS,x,words.y+10,mobile?21:23,room);
  s.h=Math.ceil(tags.y+36);
  s.add(s.sheet(4,4,w-16,s.h-14),`<rect x="${mobile?26:38}" y="30" width="7" height="${s.h-62}" rx="3.5" fill="${C.accent}"/>`,glitch(s,draw,0),draw(C.head),words.svg,tags.svg);
  return s.finish();
}

// ---- Section headings, each with RC beside it. ----
// figure is [x, y, height] on a wide page, phone the same on a narrow one. mid is where, across the frame, the circle
// behind him centres when that is not the middle of the pose: his swing travels, and his scarf trails.
const HEADINGS={
  build:{kicker:'IDEAS GIVEN FORM',words:['THE BUILD','LOG'],alt:'The build log / ideas given form',pose:'tumble',mid:.47,figure:[1006,2,170],phone:[468,16,130],drift:[0,10,4]},
  toolkit:{kicker:'CODE / SYSTEMS / DESIGN',words:['INSTRUMENTS','OF CRAFT'],alt:'Instruments of craft / code, systems, design',pose:'fall',mid:.47,figure:[1018,1,170],phone:[471,23,134],drift:[0,12,3.6]},
  traces:{kicker:'GITHUB / LEETCODE / HACKERRANK / MONKEYTYPE',words:['TRACES OF','PROGRESS'],alt:'Traces of progress / GitHub, LeetCode, HackerRank, Monkeytype',pose:'swing',figure:[1085,-62,219],phone:[526,-16,160],sway:[347.5,0,4,3.6],mid:.68},
  channel:{kicker:'FIND ME ON THE OTHER SIDE',words:['OPEN A','CHANNEL'],alt:'Open a channel / find me on the other side',pose:'phone-day',mid:.61,figure:[990,6,170],phone:[466,30,134],drift:[6,0,1.8]}
};
function heading(key,mobile,animated){
  const {words,kicker,alt,pose,drift,sway,mid,...at}=HEADINGS[key],delay=Object.keys(HEADINGS).indexOf(key)*.1;
  const [w,h]=mobile?[600,178]:[1200,184];
  const s=new SVG(w,h,words.join(' '),alt,animated);
  const [x,y,height]=mobile?at.phone:at.figure;
  const rc=figure(s,pose,x,y,height,sway);
  // A pale sticker behind him, so the black hoodie reads on a dark page. No SVG filter here: an outline drawn
  // with one rendered these headings at a frame a second.
  const [left,top,right,bottom]=POSE[pose],frame=scenes[pose].rc;
  const cx=n(x+((mid??(left+right)/2)-left)*frame.w*height/((bottom-top)*frame.h)),cy=mobile?100:96,radius=mobile?56:76;
  const disc=`<circle cx="${n(cx+7)}" cy="${cy+5}" r="${radius}" fill="${C.echo}"/><circle cx="${cx}" cy="${cy}" r="${radius}" fill="${C.sky}"/>`;
  s.add(label(s,kicker,10,8,mobile?18:20),disc,drift?bob(s,rc,...drift):rc);
  s.add(s.inked(words,16,mobile?136:146,mobile?70:96,{delay,fit:mobile?444:900}).svg);
  s.add(`<path d="M20 ${h-10}l${mobile?150:210} -4" stroke="${C.echo}" stroke-width="7" stroke-linecap="round"/>`);
  return s.finish();
}

// ---- The build log: one row a project. The lit row steps down the list and its name tears. ----
const PROJECTS=[
  ['Kanto Life','Games',['Godot 4','C++','GDExtension']],
  ['dfCTF','Cybersecurity',['Next.js','TypeScript','PostgreSQL']],
  ['DSAster','AI & web',['React','TypeScript','Gemini API']],
  ['RELAYA','Communication / AI',['AI','Speech recognition','NLP']],
  ['LazyFill','Google Forms autofill extension',['React','TypeScript','Manifest V3']],
  ['Albularyo’s Apprentice','Cozy commerce PH tradition game',['Godot 4','C++','GDExtension']]
];
const MARKS={'Godot 4':'godotengine','C++':'cplusplus',React:'react',TypeScript:'typescript','Next.js':'nextdotjs'};
const DRAWN={AI:SPARK,'Gemini API':SPARK,'Speech recognition':WAVES,NLP:MESSAGE};
function chips(s,tech,x,y,size,room){
  let cx=x,cy=y,svg='';
  const height=n(size*2);
  for(const name of tech){
    const width=n(s.measure(name,size)+size*2.6);
    if(cx>x&&cx+width>x+room){cx=x;cy+=height+8;}
    const mark=MARKS[name]?tool(MARKS[name]):DRAWN[name]||BRACES;
    svg+=`<rect x="${n(cx)}" y="${n(cy)}" width="${width}" height="${height}" rx="8" fill="${C.paper}" fill-opacity=".07" stroke="${C.paper}" stroke-opacity=".28" stroke-width="1.5"/>${s.icon(mark,cx+size*.6,cy+(height-size)/2,size,C.paper)}${s.text(name,cx+size*1.95,cy+(height+s.cap('letter',size))/2,size,{color:C.paper})}`;
    cx+=width+10;
  }
  return {svg,bottom:cy+height};
}
function projects(mobile,animated){
  const w=mobile?600:1200,x=mobile?30:46,beat=1.2;
  const s=new SVG(w,0,'The build log',PROJECTS.map(([name,domain,tech])=>`${name} (${domain}): ${tech.join(', ')}.`).join(' '),animated);
  const head=(text,left)=>s.text(text,left,42,mobile?19:17,{font:'bold',color:C.plate});
  let body=mobile?head('IDEAS / IN THE WILD',x):head('PROJECT / DOMAIN',x)+head('STACK / APPROACH',640);
  let y=62;
  PROJECTS.forEach(([name,domain,tech],i)=>{
    const size=mobile?40:38;
    const title=color=>s.text(name,x,y+(mobile?48:42),size,{font:'display',color,max:mobile?540:560});
    const stacked=chips(s,tech,mobile?x:640,y+(mobile?98:28),mobile?20:19,w-(mobile?x:640)-28);
    const height=mobile?stacked.bottom+16-y:94;
    if(animated)body+=`<g opacity="0"><rect x="4" y="${n(y)}" width="${w-16}" height="${n(height)}" fill="${C.accent}" opacity=".16"/><rect x="4" y="${n(y)}" width="9" height="${n(height)}" fill="${C.accent}"/>${turn(s,i,PROJECTS.length,beat)}</g>`;
    body+=`<path d="M${x} ${n(y)}H${w-40}" stroke="${C.paper}" stroke-opacity=".16" stroke-width="2"/>`;
    body+=glitch(s,title,i*beat%(CYCLE-TEAR-.4))+title(C.paper);
    body+=s.text(domain.toUpperCase(),x,y+(mobile?84:78),mobile?19:16,{font:'bold',color:C.plate,max:mobile?540:560})+stacked.svg;
    y+=height;
  });
  s.h=Math.ceil(y+28);
  s.add(s.sheet(4,4,w-16,s.h-14),body);
  return s.finish();
}

// ---- Instruments of craft: the earlier README's six shelves of tool marks. ----
const TOOLS=[
  ['Languages',[['c','C'],['cplusplus','C++'],['css','CSS'],['haskell','Haskell'],['html5','HTML'],['javascript','JavaScript'],['kotlin','Kotlin'],['python','Python'],['typescript','TypeScript']]],
  ['Frameworks & libraries',[['expo','Expo'],['nextdotjs','Next.js'],['react','React'],['react','React Native'],['tailwindcss','Tailwind CSS']]],
  ['Development tools',[['cplusplus','C++ GDExtension'],['git','Git'],['github','GitHub'],['godotengine','Godot 4']]],
  ['Security exploration',[['burpsuite','Burp Suite'],['linux','Linux'],['wireshark','Wireshark']]],
  ['Design tools',[['adobeillustrator','Illustrator'],['adobeindesign','InDesign'],['adobelightroom','Lightroom'],['adobephotoshop','Photoshop'],['canva','Canva'],['figma','Figma']]],
  ['Video & motion',[['adobeaftereffects','After Effects'],['adobepremierepro','Premiere Pro']]]
];
function skills(mobile,animated){
  const w=mobile?600:1200,tile=mobile?56:54,gap=mobile?10:8,perRow=mobile?4:9;
  const s=new SVG(w,0,'Instruments of craft',TOOLS.map(([title,list])=>`${title}: ${list.map(t=>t[1]).join(', ')}`).join('. ')+'.',animated);
  const lefts=mobile?[30,318]:[46,656],room=mobile?254:550;
  const count=TOOLS.reduce((sum,[,list])=>sum+list.length,0);
  let y=32,lit=0,body='';
  // Two shelves to a row: the first of each pair on the left.
  for(let row=0;row<TOOLS.length;row+=2){
    let bottom=y;
    TOOLS.slice(row,row+2).forEach(([title,list],column)=>{
      const left=lefts[column],text=title.toUpperCase();
      body+=s.text(text,left,y+26,s.fit(text,30,room),{font:'display',color:C.head});
      list.forEach(([mark],i)=>{
        const x=left+(i%perRow)*(tile+gap),top=y+40+Math.floor(i/perRow)*(tile+gap);
        const shape=`x="${x}" y="${top}" width="${tile}" height="${tile}" rx="12"`;
        body+=`<rect x="${x+4}" y="${top+4}" width="${tile}" height="${tile}" rx="12" fill="${C.plate}"/><rect ${shape} fill="${C.ink}"/>`;
        if(animated)body+=`<rect ${shape} fill="${C.button}" opacity="0">${turn(s,lit,count,.45)}</rect>`;
        body+=s.icon(tool(mark),x+(tile-28)/2,top+(tile-28)/2,28,C.paper);
        bottom=Math.max(bottom,top+tile);lit++;
      });
    });
    y=bottom+30;
  }
  s.h=Math.ceil(y+8);
  s.add(s.sheet(4,4,w-16,s.h-14),body);
  return s.finish();
}

// ---- Parallel pursuits ----
const PURSUITS=[
  ['Marketing Director','UP Computer Science Guild'],
  ['Seasonal Tutor','Calculus / programming'],
  ['Graphic Designer','Freelance / Pubmats / VFX'],
  ['Esports Player']
];
function pursuits(mobile,animated){
  const [w,h]=mobile?[600,338]:[1200,196];
  const s=new SVG(w,h,'Parallel pursuits',PURSUITS.map(p=>p.join(', ')).join('. ')+'.',animated);
  s.add(label(s,'PARALLEL PURSUITS',10,6,mobile?18:20));
  PURSUITS.forEach(([role,place],i)=>{
    const x=mobile?4+(i%2)*296:4+i*299,y=mobile?58+Math.floor(i/2)*140:62;
    const width=mobile?284:286,room=width-34;
    const text=role.toUpperCase(),size=s.fit(text,mobile?32:34,room);
    const title=color=>s.text(text,x+18,y+52,size,{font:'display',color});
    let card=s.sheet(x,y,width,120,{r:16,slip:6})+glitch(s,title,i*.3)+title(C.head);
    if(place)card+=s.para(place,x+18,y+84,17,room,{leading:1.3,font:'bold',color:C.soft}).svg;
    s.add(bob(s,card,0,-4,2.8,-i*.7));
  });
  return s.finish();
}

// ---- One button per channel, each its own link in the README. ----
function stamp(animated,title,handle,delay){
  const s=new SVG(268,88,title+': '+handle,title+': '+handle,animated);
  const icon=title==='Gmail'?icons.email:icons.socials[title],name=title.toUpperCase();
  const draw=color=>s.text(name,84,40,29,{font:'display',color});
  // The same sheet as the panels, with a thin rule between the mark and the words.
  const face=`${s.sheet(4,4,252,76,{r:16,slip:6})}<path d="M70 20v44" stroke="${C.plate}" stroke-opacity=".4" stroke-width="2"/>${s.icon(icon,23,28,28,C.paper)}${glitch(s,draw,delay)}${draw(C.paper)}${s.text(handle,84,64,s.fit(handle,15,158,'letter'),{color:C.soft})}`;
  s.add(bob(s,face,0,-3,2.4,-delay));
  return s.finish();
}

module.exports={cover,intro,heading,projects,skills,pursuits,stamp};
