// The kit every image is drawn with: the portfolio's colours, its two faces and its print tricks
// (src/styles/rcverse.css). Lettering is drawn as flat outlines, so GitHub needs no fonts, CSS or scripts.
const fs=require('node:fs');
const path=require('node:path');
const fonts=require('./font-outlines.json');
const art=path.resolve(__dirname,'../../assets/rcverse');
// Spider-Verse violet: violet sheets, violet-black blocks, pale lettering, pink and cyan accents.
const C={violet:'#24154a',ink:'#120a29',paper:'#f6f1ff',soft:'#cdbfee',head:'#ff6fb0',accent:'#ff5ca2',pink:'#ff2f86',button:'#7c3aed',plate:'#17c9f2',lit:'#3d2485',deep:'#180d36',dot:'#a06bff',sky:'#7ee8ff',tint:'#5b30c8',blue:'#5aa0ff',teal:'#2fd3b0'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const n=x=>+x.toFixed(2);
// Comic halftone: dots thinning out from a top right corner, one path for each dot size.
function halftone(right,top,reach){
  const step=13,sizes={};
  for(let row=0;row*step<reach;row++)for(let col=0;col*step<reach;col++){
    const dx=col*step+(row%2?step:step/2),dy=row*step+step/2,width=Math.round(16*(1-Math.hypot(dx,dy)/reach))/2;
    if(width>=1)sizes[width]=(sizes[width]||'')+`M${n(right-dx)} ${n(top+dy)}h.01`;
  }
  return `<g fill="none" stroke="${C.dot}" stroke-opacity=".45" stroke-linecap="round">${Object.entries(sizes).map(([width,d])=>`<path d="${d}" stroke-width="${width}"/>`).join('')}</g>`;
}
// Scales and moves a glyph's absolute path commands, so a whole line merges into one shape.
const place=(d,scale,dx)=>d.replace(/([MLQCHV])([^MLQCHVZ]*)/g,(_,command,list)=>command+list.trim().split(/\s+/).map((v,i)=>Math.round(v*scale+(command==='H'||(command!=='V'&&i%2===0)?dx:0))).join(' '));
function glyph(font,c){
  const found=fonts[font].glyphs[c];
  if(!found)throw Error(`No "${c}" glyph in ${font}`);
  return found;
}
const scenes=JSON.parse(fs.readFileSync(art+'/scenes.json','utf8'));
const uris=new Map();
function uri(file){
  if(!uris.has(file))uris.set(file,`data:image/webp;base64,${fs.readFileSync(path.join(art,file)).toString('base64')}`);
  return uris.get(file);
}
// How often a title tears, and when in that cycle (seconds).
const CYCLE=6.4,TEAR=2.2;

class SVG{
  // A still file (animated=false) carries no <animate>: it is what reduced-motion visitors get.
  constructor(w,h,title,desc,animated,{radius=0}={}){
    Object.assign(this,{w,h,label:title,desc,animated,radius,parts:[],defs:new Map(),words:new Map(),ids:0});
  }
  add(...parts){this.parts.push(...parts);}
  def(id,markup){if(!this.defs.has(id))this.defs.set(id,markup);return `url(#${id})`;}
  id(prefix){return prefix+this.ids++;}

  // ---- lettering ----
  cap(font,size){return fonts[font].cap*size/1000;}
  measure(text,size,font='letter'){return [...String(text)].reduce((w,c)=>w+glyph(font,c)[0],0)*size/1000;}
  // max is the room available: overflowing it is a build error, not a clipped word.
  text(text,x,y,size,{font='letter',color=C.paper,align='start',max,stroke,strokeWidth=0,extra=''}={}){
    const width=this.measure(text,size,font);
    if(max&&width>max+.5)throw Error(`"${text}" is ${Math.ceil(width)} wide, only ${Math.floor(max)} fits`);
    if(align==='end')x-=width;else if(align==='middle')x-=width/2;
    const key=font+'|'+text;
    if(!this.words.has(key)){
      let at=0,d='';
      for(const c of String(text)){const [advance,outline]=glyph(font,c);d+=place(outline,1,at);at+=advance;}
      this.words.set(key,{id:'w'+this.words.size,d});
    }
    const line=stroke?` stroke="${stroke}" stroke-width="${n(strokeWidth*1000/size)}" stroke-linejoin="round" paint-order="stroke"`:'';
    return `<use href="#${this.words.get(key).id}" transform="translate(${n(x)} ${n(y)}) scale(${+(size/1000).toFixed(5)})" fill="${color}"${line}${extra}/>`;
  }
  // Shrinks a single line until it fits its box.
  fit(text,size,max,font='display'){return Math.min(size,size*max/this.measure(text,size,font));}
  wrap(text,size,max,font='letter'){
    const lines=[];
    // A line never starts with a "·" separator.
    for(const word of text.split(/ (?!·)/)){
      const next=lines.length?lines[lines.length-1]+' '+word:word;
      if(lines.length&&this.measure(next,size,font)<=max)lines[lines.length-1]=next;else lines.push(word);
    }
    return lines;
  }
  // Wrapped lines, one under the next. Returns the markup and the baseline after the last.
  para(text,x,y,size,width,{leading=1.45,font='letter',color=C.paper}={}){
    const lines=Array.isArray(text)?text:this.wrap(text,size,width,font);
    return {svg:lines.map((line,i)=>this.text(line,x,y+i*size*leading,size,{font,color,max:width})).join(''),y:y+lines.length*size*leading};
  }

  // ---- motion ----
  anim(attribute,values,dur,{begin=0,keyTimes,mode='discrete'}={}){
    return this.animated?`<animate attributeName="${attribute}" values="${values}"${keyTimes?` keyTimes="${keyTimes}"`:''} calcMode="${mode}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`:'';
  }
  move(type,values,dur,{begin=0,keyTimes,mode='discrete',attribute='transform'}={}){
    return this.animated?`<animateTransform attributeName="${attribute}" type="${type}" values="${values}"${keyTimes?` keyTimes="${keyTimes}"`:''} calcMode="${mode}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`:'';
  }
  // Hard cuts at the given [second, value] steps of a repeating cycle. The first step is at 0.
  cuts(attribute,steps,dur,begin=0){return this.anim(attribute,steps.map(s=>s[1]).join(';'),dur,{begin,keyTimes:steps.map(s=>+(s[0]/dur).toFixed(4)).join(';')});}
  jumps(type,steps,dur,begin=0){return this.move(type,steps.map(s=>s[1]).join(';'),dur,{begin,keyTimes:steps.map(s=>+(s[0]/dur).toFixed(4)).join(';')});}

  // ---- art ----
  image(file,x,y,w,h,extra=''){return `<image href="${uri(file)}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="none"${extra}/>`;}
  round(x,y,w,h,r,content){
    const id=this.id('r');
    this.def(id,`<clipPath id="${id}"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}"/></clipPath>`);
    return `<g clip-path="url(#${id})">${content}</g>`;
  }
  // One of the site's 3D views, with RC playing on top. crop is [x, y, width, height] in the view's own pixels.
  scene(name,{x=0,y=0,w,h},crop,{over='',hero=true,delay=0,sway}={}){
    const [vw,vh]=scenes[name].view;
    return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${crop.join(' ')}" preserveAspectRatio="xMidYMid slice">${this.image(name+'.webp',0,0,vw,vh)}${over}${hero?this.swung(this.hero(name,delay),sway):''}</svg>`;
  }
  // sway is [pivot x, pivot y, degrees, seconds].
  swung(content,sway){
    if(!sway||!this.animated)return content;
    const [px,py,deg,dur]=sway;
    return `<g>${content}${this.move('rotate',`${-deg} ${px} ${py};${deg} ${px} ${py};${-deg} ${px} ${py}`,dur,{mode:'spline'}).replace('calcMode="spline"','calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"')}</g>`;
  }
  // RC, captured from the live model: a strip of drawings played back and forth, with his own glitch now and then.
  hero(name,delay=0){
    const rc=scenes[name].rc;
    if(!rc)return '';
    if(!this.animated)return this.image(name+'-rc-still.webp',rc.x,rc.y,rc.w,rc.h);
    const up=Array.from({length:rc.frames},(_,i)=>i),loop=[...up,...up.slice(1,-1).reverse()];
    const order=[...loop,...loop];
    order.splice(loop.length+4,0,rc.frames,rc.frames+1,rc.frames);
    const strip=this.image(name+'-rc.webp',0,0,rc.w*(rc.frames+rc.glitches),rc.h).replace('/>','>')+this.move('translate',order.map(i=>`${n(-i*rc.w)} 0`).join(';'),n(order.length*.125),{begin:-delay})+'</image>';
    return `<svg x="${rc.x}" y="${rc.y}" width="${rc.w}" height="${rc.h}" viewBox="0 0 ${rc.w} ${rc.h}">${strip}</svg>`;
  }

  // ---- the site's furniture ----
  // A violet sheet with the cyan plate slipping out from under it: a diagonal fade, a pink bleed and halftone
  // dots from the top right. No filters or blends, which stall the moving images. A side off the page stays square.
  sheet(x,y,w,h,{off,r=22,slip=8}={}){
    const shape=(dx,dy)=>{
      const l=off==='left'?0:r,right=off==='right'?0:r,X=x+dx,Y=y+dy;
      return `M${n(X+l)} ${n(Y)}H${n(X+w-right)}Q${n(X+w)} ${n(Y)} ${n(X+w)} ${n(Y+right)}V${n(Y+h-right)}Q${n(X+w)} ${n(Y+h)} ${n(X+w-right)} ${n(Y+h)}H${n(X+l)}Q${n(X)} ${n(Y+h)} ${n(X)} ${n(Y+h-l)}V${n(Y+l)}Q${n(X)} ${n(Y)} ${n(X+l)} ${n(Y)}Z`;
    };
    const body=shape(0,0),clip=this.id('s');
    this.def(clip,`<clipPath id="${clip}"><path d="${body}"/></clipPath>`);
    this.def('violet',`<linearGradient id="violet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.lit}"/><stop offset=".5" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.deep}"/></linearGradient>`);
    this.def('bleed',`<radialGradient id="bleed" cx="1" cy="0" r="1"><stop offset="0" stop-color="${C.pink}" stop-opacity=".38"/><stop offset=".65" stop-color="${C.pink}" stop-opacity="0"/></radialGradient>`);
    return `<path d="${shape(off==='right'?-slip:slip,5)}" fill="${C.plate}"/><path d="${body}" fill="url(#violet)"/><path d="${body}" fill="url(#bleed)"/><g clip-path="url(#${clip})">${halftone(x+w,y,Math.min(w*.45,h*1.1,300))}</g>`;
  }
  // The button violet, lit from the top left.
  shine(){
    this.def('shine',`<linearGradient id="shine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a66cff"/><stop offset="1" stop-color="#5a1fd0"/></linearGradient>`);
    return 'url(#shine)';
  }
  icon(spec,x,y,size,color){
    return `<svg x="${n(x)}" y="${n(y)}" width="${size}" height="${size}" viewBox="${spec.box||'0 0 24 24'}" color="${color}" fill="${spec.fill||'none'}"${spec.stroke?` stroke="${spec.stroke}" stroke-width="${spec.sw||2}" stroke-linecap="round" stroke-linejoin="round"`:''}>${spec.body}</svg>`;
  }
  // The site's button: a coloured block with a picture, and the words on their own label inside it.
  chip(label,x,y,size,{icon,tone='red',font='display',anchor='start'}={}){
    const h=n(size*2.2),block=icon?h:0,pad=size*.7,w=n(block+this.measure(label,size,font)+pad*2+4);
    if(anchor==='end')x-=w;
    const [outer,inner,words]=tone==='red'?[this.shine(),C.ink,C.paper]:[C.ink,C.paper,C.ink];
    const left=x+(block||4);
    const picture=icon?this.icon(icon,x+h*.27,y+h*.27,n(h*.46),C.paper):'';
    const svg=`<rect x="${n(x)}" y="${n(y)}" width="${w}" height="${h}" rx="${n(h*.22)}" fill="${outer}"/>${picture}<rect x="${n(left)}" y="${n(y+4)}" width="${n(x+w-left-4)}" height="${n(h-8)}" rx="${n(h*.17)}" fill="${inner}"/>${this.text(label,left+(x+w-left-4)/2,y+h/2+this.cap(font,size)/2,size,{font,color:words,align:'middle'})}`;
    return {svg,w,h};
  }
  // The masthead lettering: two neon plates off register, an ink block, running striped inks, and slices that tear
  // out for a moment. words[0] takes the red inks, words[1] the pale ones, unless tone (0 or 1) picks one for both.
  inked(words,x,y,size,{rotate=-1.5,align='start',delay=0,fit,tone}={}){
    let at=0;
    const paths=words.map((word,w)=>{
      let d='';
      if(w)at+=glyph('display',' ')[0];
      [...word].forEach((c,i)=>{const scale=i?1:1.16,[advance,outline]=glyph('display',c);d+=place(outline,scale,at);at+=(advance+55)*scale;});
      at+=50;
      return d;
    });
    if(fit)size=Math.min(size,fit*1000/(at-105));
    const width=(at-105)*size/1000;
    if(align==='end')x-=width;else if(align==='middle')x-=width/2;
    const id=this.id('t'),cap=fonts.display.cap*1.16,top=-cap-60,height=cap+170;
    this.def(id,`<path id="${id}" d="${paths.join('')}"/>`);
    paths.forEach((d,i)=>this.def(id+'-'+i,`<path id="${id}-${i}" d="${d}"/>`));
    for(const [i,file] of ['ink-rc.webp','ink-verse.webp'].entries())this.def('ink'+i,`<pattern id="ink${i}" patternUnits="userSpaceOnUse" y="-1100" width="5600" height="1400">${this.image(file,0,0,5600,1400)}${this.animated?this.move('translate','0 0;-5600 0',36,{mode:'linear',attribute:'patternTransform'}):''}</pattern>`);
    const use=(extra,href=id,children='')=>`<use href="#${href}" ${extra}>${children}</use>`;
    const neon=(color,still,drift,fade,dur)=>{
      const moving=this.move('translate',drift,dur,{mode:'linear'})+this.anim('opacity',fade,dur,{mode:'linear'});
      return use(`fill="${color}" stroke="${color}" stroke-width="75" stroke-linejoin="round" transform="translate(${still})"`,id,moving);
    };
    const start=TEAR+delay;
    const slices=(color,list)=>list.map(([above,below,dx],i)=>{
      const clip=this.id('s'),from=start+i*.109;
      this.def(clip,`<clipPath id="${clip}"><rect x="-300" y="${n(top+height*above/100)}" width="${n(at+600)}" height="${n(height*(100-above-below)/100)}"/></clipPath>`);
      return use(`fill="${color}" clip-path="url(#${clip})" transform="translate(${dx} 0)" opacity="0"`,id,this.cuts('opacity',[[0,0],[from,1],[from+.109,0]],CYCLE));
    }).join('');
    const block=[[36,48],[24,32],[12,16]].map(([dx,dy])=>use(`fill="${C.ink}" transform="translate(${dx} ${dy})"`)).join('')+use(`fill="${C.ink}" stroke="${C.ink}" stroke-width="70" stroke-linejoin="round"`);
    const inks=paths.map((_,i)=>use(`fill="url(#ink${tone??i})"`,`${id}-${i}`)).join('');
    const knock=this.jumps('translate',[[0,'0 0'],[start,'18 0'],[start+.109,'-24 8'],[start+.218,'12 -6'],[start+.33,'0 0']],CYCLE);
    const svg=`<g transform="translate(${n(x)} ${n(y)}) scale(${+(size/1000).toFixed(5)}) rotate(${rotate} ${n(at/2)} ${n(-cap/2)})">${neon(C.plate,'-40 -12','-45 -14;-22 20;-45 -14','1;.55;1',10.4)}${neon(C.pink,'45 22','20 -12;48 24;20 -12','.5;1;.5',13.6)}<g>${block}${inks}${knock}</g>${this.animated?slices(C.plate,[[14,68,-110],[52,34,80],[30,62,-60]])+slices(C.pink,[[60,22,100],[22,66,-90],[74,12,60]]):''}</g>`;
    return {svg,width,size};
  }
  // The page misprint: bands tear sideways into cyan and magenta for a moment, in step with the titles.
  misprint(w,h,delay=0){
    if(!this.animated)return '';
    this.def('tear',`<linearGradient id="tear"><stop offset="0" stop-color="#00aeef" stop-opacity=".5"/><stop offset="1" stop-color="#ec008c" stop-opacity=".5"/></linearGradient>`);
    const start=TEAR+delay;
    return [[.12,.035,46],[.41,.07,-60],[.66,.016,34],[.83,.045,-28]].map(([at,tall,dx])=>`<rect x="0" y="${n(h*at)}" width="${w}" height="${n(h*tall)}" fill="url(#tear)" opacity="0" style="mix-blend-mode:difference">${this.cuts('opacity',[[0,0],[start,1],[start+.3,0]],CYCLE)}${this.jumps('translate',[[0,`${dx} 0`],[start+.1,`${n(-dx*.6)} 0`],[start+.2,`${n(dx*.3)} 0`]],CYCLE)}</rect>`).join('');
  }
  finish(){
    const words=[...this.words.values()].map(w=>`<path id="${w.id}" d="${w.d}"/>`).join('');
    const body=this.radius?this.round(0,0,this.w,this.h,this.radius,this.parts.join('')):this.parts.join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-labelledby="title desc"><title id="title">${esc(this.label)}</title><desc id="desc">${esc(this.desc)}</desc><!-- Lettering is drawn as flat outlines. No external fonts, CSS or scripts. --><defs>${[...this.defs.values()].join('')}${words}</defs>${body}</svg>\n`;
  }
}
module.exports={SVG,C,n,scenes,CYCLE,TEAR};
