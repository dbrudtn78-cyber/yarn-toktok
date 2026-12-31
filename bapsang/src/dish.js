/* Draws a dish seen from above: its vessel, the food surface and what lies on top. Everything is seeded by the
   recipe id, so a dish always looks the same. Shared gradients live in the page (#dSh, #dIn, #dGl). */
const Dish=(()=>{
const rng=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const mix=(a,b,t)=>{const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const f=n=>+n.toFixed(1);
/* a wobbly closed outline around the origin */
function blob(R,r,jit,n){
  const p=[];for(let i=0;i<n;i++){const a=i/n*6.283,d=r*(1-jit+R()*jit*2);p.push([Math.cos(a)*d,Math.sin(a)*d])}
  let s='';for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];s+=(i?'Q':'M'+f((p[n-1][0]+a[0])/2)+' '+f((p[n-1][1]+a[1])/2)+'Q')+f(a[0])+' '+f(a[1])+' '+f(m[0])+' '+f(m[1])}
  return s+'Z';
}
const wave=(R,len,amp)=>{let s='M'+f(-len/2)+' 0';const k=3;for(let i=1;i<=k;i++)s+='Q'+f(-len/2+len*(i-.5)/k)+' '+f((i%2?1:-1)*amp*(.6+R()*.8))+' '+f(-len/2+len*i/k)+' 0';return s};

/* z: 0 lies in the food, 1 chunks, 2 whole pieces, 3 sprinkles. n: how many, r: room each needs. whole: laid out by hand */
const P={
 noodle:{z:0,n:1,r:0,d:(R,c)=>{const col=mix(c,'#fff6da',.55),ed=mix(c,'#6b4a1e',.35);let s='';for(let i=0;i<13;i++){const a=R()*6.283,rx=18+R()*34,ry=10+R()*26,x=(R()-.5)*38,y=(R()-.5)*38;const e=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${f(a*57.3)} ${f(x)} ${f(y)})" fill="none"`;s+=e+` stroke="${ed}" stroke-width="5.4" opacity=".5"/>`+e+` stroke="${col}" stroke-width="3.8"/>`}return s}},
 rice:{z:0,n:1,r:0,d:(R,c)=>{const col=mix(c,'#ffffff',.6),ed=mix(c,'#8a7a55',.3);let s='';for(let i=0;i<120;i++){const a=R()*6.283,d=Math.sqrt(R())*62,x=Math.cos(a)*d,y=Math.sin(a)*d;s+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.6" ry="2.1" transform="rotate(${f(R()*180)} ${f(x)} ${f(y)})" fill="${col}" stroke="${ed}" stroke-width=".5"/>`}return s}},
 miyeok:{z:0,n:8,r:9,d:R=>`<path d="${wave(R,30,7)}" fill="none" stroke="#243d22" stroke-width="6.5" stroke-linecap="round"/><path d="${wave(R,26,5)}" fill="none" stroke="#3f6336" stroke-width="2" stroke-linecap="round" opacity=".7"/>`},
 greens:{z:1,n:9,r:8,d:R=>`<path d="${wave(R,28,8)}" fill="none" stroke="#2f6b2c" stroke-width="6" stroke-linecap="round"/><path d="${wave(R,22,5)}" fill="none" stroke="#63a64b" stroke-width="2" stroke-linecap="round"/>`},
 sprout:{z:1,n:14,r:5,d:R=>{const p=wave(R,26,5);return`<path d="${p}" fill="none" stroke="#cfc49a" stroke-width="3.6" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#fbf5df" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="14" cy="0" rx="3.6" ry="2.8" fill="#f2cc4d" stroke="#c9a030" stroke-width=".6"/>`}},
 onion:{z:1,n:8,r:7,d:R=>`<path d="M-11 3Q0 ${f(-9-R()*4)} 11 3" fill="none" stroke="#d9c79a" stroke-width="5" stroke-linecap="round"/><path d="M-11 3Q0 ${f(-9-R()*4)} 11 3" fill="none" stroke="#fbf3dc" stroke-width="3.2" stroke-linecap="round"/>`},
 cabbage:{z:1,n:6,r:11,d:R=>`<path d="${blob(R,11,.22,7)}" fill="#d6e8ad" stroke="#a9c77c" stroke-width="1"/><path d="M-7 1Q0 -2 7 1" fill="none" stroke="#f4f9e2" stroke-width="1.8" stroke-linecap="round"/>`},
 kimchi:{z:1,n:6,r:11,d:R=>`<path d="${blob(R,11,.25,7)}" fill="#d8502a" stroke="#a8331a" stroke-width="1"/><path d="M-6 2Q0 -3 6 1" fill="none" stroke="#f3a47a" stroke-width="2" stroke-linecap="round"/>`},
 meat:{z:1,n:6,r:11,d:R=>`<path d="${blob(R,11,.25,7)}" fill="#8b5233" stroke="#5f3420" stroke-width="1"/><path d="M-6 -2Q0 ${f(2+R()*3)} 6 -1" fill="none" stroke="#c99a76" stroke-width="2.2" stroke-linecap="round"/>`},
 chicken:{z:1,n:5,r:12,d:R=>`<path d="${blob(R,12,.2,7)}" fill="#dcab66" stroke="#a97633" stroke-width="1"/><ellipse cx="${f(-3+R()*6)}" cy="${f(-2+R()*4)}" rx="5" ry="3" fill="#b9792f" opacity=".7"/><ellipse cx="-4" cy="-4" rx="3" ry="1.4" fill="#f4d9a6" opacity=".8"/>`},
 ham:{z:1,n:6,r:10,d:()=>`<rect x="-9" y="-6.5" width="18" height="13" rx="3.2" fill="#ee8f86" stroke="#c9645d" stroke-width="1"/><rect x="-6" y="-4" width="8" height="2.2" rx="1.1" fill="#f8c3ba"/>`},
 tofu:{z:1,n:5,r:11,d:()=>`<rect x="-10" y="-7.5" width="20" height="15" rx="3" fill="#d9cfb2"/><rect x="-10" y="-9" width="20" height="15" rx="3" fill="#fdf9ec" stroke="#e4dbc0" stroke-width=".8"/>`},
 potato:{z:1,n:5,r:11,d:R=>`<path d="${blob(R,10.5,.16,6)}" fill="#ecd48d" stroke="#c9a955" stroke-width="1"/><ellipse cx="-3" cy="-3" rx="3.4" ry="1.8" fill="#f8ebbd"/>`},
 radish:{z:1,n:6,r:10,d:()=>`<rect x="-8" y="-8" width="16" height="16" rx="3" fill="#fbf8ec" stroke="#ddd6bd" stroke-width="1"/><path d="M-4 0H4" stroke="#ece6cf" stroke-width="1.4" stroke-linecap="round"/>`},
 zucchini:{z:1,n:6,r:10,d:()=>`<path d="M-10 0A10 10 0 0 1 10 0Z" fill="#e4eeb4" stroke="#4f8f35" stroke-width="2.2" stroke-linejoin="round"/><path d="M-10 0H10" stroke="#e4eeb4" stroke-width="2.4"/><circle cx="-3" cy="-4" r="1" fill="#c4d58a"/><circle cx="3" cy="-3.5" r="1" fill="#c4d58a"/>`},
 cucumber:{z:1,n:7,r:9,d:()=>`<circle r="8" fill="#e3f0bb" stroke="#4c963a" stroke-width="2"/><circle r="3.4" fill="#d0e39b"/>`},
 carrot:{z:1,n:6,r:8,d:()=>`<circle r="7" fill="#ef8a2b" stroke="#c96614" stroke-width="1"/><circle r="3" fill="#f6ab58"/>`},
 tomato:{z:1,n:5,r:11,d:()=>`<path d="M-11 0A11 11 0 0 1 11 0Z" fill="#df4630" stroke="#b02c1b" stroke-width="1"/><path d="M-6 -1.6A6 5.6 0 0 1 6 -1.6Z" fill="#f28d70"/>`},
 mushroom:{z:1,n:5,r:10,d:()=>`<rect x="-3" y="-1" width="6" height="10" rx="2.6" fill="#f3e8cf" stroke="#cdbb94" stroke-width=".8"/><path d="M-10 0A10 8.5 0 0 1 10 0Q0 3-10 0Z" fill="#b98e62" stroke="#8c6843" stroke-width="1"/>`},
 fishcake:{z:1,n:5,r:11,d:R=>`<path d="M-11 6L0 -9L11 6Q0 ${f(8+R()*3)} -11 6Z" fill="#e6b872" stroke="#b9853d" stroke-width="1" stroke-linejoin="round"/><path d="M-5 3L0 -4" stroke="#f3d7a2" stroke-width="1.6" stroke-linecap="round"/>`},
 tteok:{z:1,n:6,r:10,d:()=>`<rect x="-12" y="-5" width="24" height="10" rx="5" fill="#fdf8ea" stroke="#dcd2b5" stroke-width="1"/><rect x="-8" y="-3" width="9" height="2" rx="1" fill="#fff"/>`},
 shrimp:{z:1,n:5,r:11,d:()=>`<path d="M7 -5A9 9 0 1 0 8 5" fill="none" stroke="#e8704a" stroke-width="7.5" stroke-linecap="round"/><path d="M7 -5A9 9 0 1 0 8 5" fill="none" stroke="#f9a77f" stroke-width="4.5" stroke-linecap="round"/><path d="M8 5L13 9M8 5L12 3" stroke="#e8704a" stroke-width="2" stroke-linecap="round"/>`},
 squid:{z:1,n:6,r:9,d:()=>`<circle r="7" fill="none" stroke="#d9b7c0" stroke-width="5.4"/><circle r="7" fill="none" stroke="#fbf4ee" stroke-width="3.6"/>`},
 clam:{z:1,n:5,r:11,d:()=>`<path d="M0 9L-11 -1A11.5 11.5 0 0 1 11 -1Z" fill="#e7d8bd" stroke="#a8946f" stroke-width="1" stroke-linejoin="round"/><path d="M0 8L-6 -5M0 8L0 -8M0 8L6 -5" stroke="#bfa980" stroke-width="1"/>`},
 dumpling:{z:1,n:5,r:13,d:()=>`<path d="M-13 3A13 12 0 0 1 13 3Q0 9-13 3Z" fill="#f6ead0" stroke="#cdb98c" stroke-width="1"/><path d="M-9 -2L-7 2M-4 -5L-3 0M1 -6L1 -1M6 -4L5 1" stroke="#cdb98c" stroke-width="1.1" stroke-linecap="round"/>`},
 egg:{z:1,n:6,r:10,d:R=>`<path d="${blob(R,10,.3,7)}" fill="#f7d35a" stroke="#dcb238" stroke-width=".8"/><path d="${blob(R,4.5,.3,5)}" fill="#fdf2c4" transform="translate(${f(-2+R()*4)} ${f(-2+R()*4)})"/>`},
 'egg-half':{z:2,n:3,r:13,d:()=>`<ellipse rx="10" ry="12.5" fill="#fffdf6" stroke="#e0d9c3" stroke-width="1"/><circle cy="1.5" r="5.6" fill="#f6b62f"/><circle cx="-1.6" cy="0" r="1.6" fill="#fbd56f"/>`},
 cheese:{z:2,n:3,r:16,d:R=>`<path d="${blob(R,15,.28,8)}" fill="#ffd45e" stroke="#e7b338" stroke-width=".8" opacity=".95"/><path d="M-6 -3Q0 -7 6 -3" fill="none" stroke="#fff0b0" stroke-width="2" stroke-linecap="round"/>`},
 butter:{z:2,n:1,r:10,d:()=>`<rect x="-8" y="-6" width="16" height="13" rx="2.4" fill="#e9c653"/><rect x="-8" y="-8" width="16" height="13" rx="2.4" fill="#ffe680" stroke="#e9c653" stroke-width=".8"/><rect x="-5" y="-6" width="7" height="2" rx="1" fill="#fff5c4"/>`},
 scallion:{z:3,n:11,r:4,d:()=>`<ellipse rx="4.6" ry="3.4" fill="none" stroke="#3f8f33" stroke-width="2.6"/><ellipse rx="4.6" ry="3.4" fill="none" stroke="#9ed06e" stroke-width="1"/>`},
 'chili-red':{z:3,n:7,r:4,d:()=>`<ellipse rx="5.4" ry="2.7" fill="#d93a2b" stroke="#a62217" stroke-width=".8"/><circle cx="-1.6" r=".9" fill="#f7d7a0"/><circle cx="1.6" r=".9" fill="#f7d7a0"/>`},
 'chili-green':{z:3,n:7,r:4,d:()=>`<ellipse rx="5.4" ry="2.7" fill="#4c9a3a" stroke="#2f6b25" stroke-width=".8"/><circle cx="-1.6" r=".9" fill="#e8efb7"/><circle cx="1.6" r=".9" fill="#e8efb7"/>`},
 corn:{z:3,n:22,r:2,d:()=>`<rect x="-2.6" y="-2.2" width="5.2" height="4.4" rx="1.6" fill="#f7cf3d" stroke="#d9a520" stroke-width=".6"/>`},
 seaweed:{z:3,n:18,r:2,d:()=>`<rect x="-5" y="-1.2" width="10" height="2.4" rx=".8" fill="#18231c"/>`},
 sesame:{z:3,n:20,r:1,d:()=>`<ellipse rx="2" ry="1.2" fill="#f5e6b3" stroke="#c9b06a" stroke-width=".4"/>`},
 flake:{z:3,n:26,r:1,d:R=>`<rect x="-1.4" y="-1" width="${f(2+R()*1.6)}" height="1.9" rx=".7" fill="#c02a1b"/>`},
 /* whole pieces */
 'egg-fried':{z:2,whole:1,d:(R)=>{const one=(x,y)=>`<g transform="translate(${x} ${y})"><path d="${blob(R,34,.16,9)}" fill="#fffdf7" stroke="#e9e2cd" stroke-width="1.2"/><circle r="14" fill="#f5b22a"/><circle r="14" fill="none" stroke="#e39a17" stroke-width="1.2"/><ellipse cx="-4.6" cy="-4.8" rx="4.6" ry="3" fill="#fbd873"/></g>`;return one(f(-6+R()*12),f(-6+R()*12))}},
 'egg-roll':{z:2,whole:1,d:R=>{let s='';for(let i=0;i<5;i++){const x=-46+i*23;s+=`<g transform="translate(${x} ${f(-2+R()*4)}) rotate(${f(-5+R()*10)})"><rect x="-11" y="-17" width="22" height="34" rx="6" fill="#f4c443" stroke="#d29a1e" stroke-width="1.2"/><path d="M-5 -10Q6 -11 5 0Q4 9-3 8Q-7 6-5 0Q-3-4 1-3" fill="none" stroke="#fbe38d" stroke-width="2" stroke-linecap="round"/><circle cx="-4" cy="11" r="1.3" fill="#4c9a3a"/><circle cx="5" cy="-12" r="1.3" fill="#ef8a2b"/><circle cx="6" cy="9" r="1.2" fill="#4c9a3a"/></g>`}return s}},
 gimbap:{z:2,whole:1,d:R=>{let s='';const fill=['#f2c230','#ef8a2b','#4c9a3a','#ee8f86','#fbf3dc'];for(let i=0;i<8;i++){const x=-39+(i%4)*26,y=i<4?-15:15;s+=`<g transform="translate(${x} ${y}) rotate(${f(R()*360)})"><circle r="12.5" fill="#18231c"/><circle r="10.4" fill="#fdfbf4"/>`;for(let k=0;k<5;k++){const a=k*1.2566;s+=`<circle cx="${f(Math.cos(a)*3.6)}" cy="${f(Math.sin(a)*3.6)}" r="2.7" fill="${fill[k]}"/>`}s+='</g>'}return s}},
 jeon:{z:2,whole:1,d:(R,c)=>{const g=mix(c,'#e2a63a',.5);let s=`<path d="${blob(R,57,.07,12)}" fill="${g}" stroke="${mix(g,'#7a4a12',.45)}" stroke-width="2"/>`;for(let i=0;i<9;i++){const a=R()*6.283,d=Math.sqrt(R())*44;s+=`<path d="${blob(R,5+R()*6,.3,6)}" transform="translate(${f(Math.cos(a)*d)} ${f(Math.sin(a)*d)})" fill="#a8641c" opacity=".45"/>`}return s+`<path d="M-52 -18L52 18M-18 52L18 -52" stroke="${mix(g,'#7a4a12',.6)}" stroke-width="1.4" opacity=".55"/>`}},
 cutlet:{z:2,whole:1,d:R=>{let s=`<path d="${blob(R,1,0,3)}" fill="none"/><rect x="-46" y="-26" width="92" height="52" rx="20" fill="#c98b3a" stroke="#96611f" stroke-width="1.6"/>`;for(let i=0;i<40;i++)s+=`<circle cx="${f(-40+R()*80)}" cy="${f(-20+R()*40)}" r="${f(1+R()*1.4)}" fill="${R()<.5?'#e2ad5e':'#a8701f'}"/>`;for(let i=1;i<6;i++)s+=`<path d="M${-46+i*15.3} -25V25" stroke="#7d4f17" stroke-width="1.3" opacity=".7"/>`;return s}},
 steak:{z:2,whole:1,d:R=>{let s=`<path d="${blob(R,1,0,3)}" fill="none"/><rect x="-44" y="-24" width="88" height="48" rx="21" fill="#6f3c27" stroke="#4a2415" stroke-width="1.6"/>`;for(let i=0;i<5;i++)s+=`<path d="M${-34+i*15} -18L${-22+i*15} 18" stroke="#3b1c10" stroke-width="3" stroke-linecap="round" opacity=".75"/>`;return s+`<ellipse cx="-22" cy="-12" rx="12" ry="3" fill="#9a5b3e" opacity=".6"/>`}},
 fish:{z:2,whole:1,d:R=>{const one=(y,r)=>`<g transform="translate(0 ${y}) rotate(${r})"><path d="M-50 0Q-28 -19 14 -13Q36 -9 50 -17Q45 0 50 17Q36 9 14 13Q-28 19-50 0Z" fill="#c08a3e" stroke="#7d5420" stroke-width="1.5" stroke-linejoin="round"/><path d="M-36 -5Q-10 -12 22 -7" fill="none" stroke="#6d7f8c" stroke-width="5" stroke-linecap="round" opacity=".55"/><path d="M-22 -9L-16 9M-6 -11L0 10M10 -10L16 9" stroke="#5a3a12" stroke-width="2" stroke-linecap="round" opacity=".7"/><circle cx="-39" cy="-2" r="2" fill="#2b1e10"/></g>`;return one(-17,f(-4+R()*4))+one(19,f(R()*5))}},
 salmon:{z:2,whole:1,d:R=>{const one=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-29" y="-12" width="58" height="24" rx="10" fill="#f08a5a" stroke="#c9623a" stroke-width="1.4"/><path d="M-15 -10q5 10 0 20M-1 -10q5 10 0 20M13 -10q5 10 0 20" fill="none" stroke="#fbd3bd" stroke-width="2.6" stroke-linecap="round"/></g>`;return one(-4,-25,f(-10+R()*6))+one(3,0,f(-4+R()*6))+one(-3,25,f(2+R()*6))}},
 toast:{z:2,whole:1,d:R=>{const one=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-30 26L30 26L30 -30Z" fill="#c98b3a" stroke="#96611f" stroke-width="1.6" stroke-linejoin="round" transform="translate(0 2)"/><path d="M-22 22L26 22L26 -22Z" fill="#f2d391"/><path d="M-9 16L20 16L20 -9Z" fill="#e7bd68" opacity=".7"/></g>`;return one(-20,4,f(-8+R()*6))+one(22,-2,f(172+R()*8))}},
 'sauce-red':{z:2,n:1,r:0,d:R=>`<path d="M-42 ${f(-16+R()*6)}Q-28 -30-14 -14T14 -12T42 -10M-36 14Q-22 0-8 16T22 14T40 18" fill="none" stroke="#b9281a" stroke-width="3.4" stroke-linecap="round"/>`},
 'sauce-white':{z:2,n:1,r:0,d:R=>`<path d="M-42 ${f(-16+R()*6)}Q-28 -30-14 -14T14 -12T42 -10M-36 14Q-22 0-8 16T22 14T40 18" fill="none" stroke="#fff8e4" stroke-width="3.4" stroke-linecap="round"/>`},
 'sauce-brown':{z:2,n:1,r:0,d:R=>`<path d="M-42 ${f(-16+R()*6)}Q-28 -30-14 -14T14 -12T42 -10M-36 14Q-22 0-8 16T22 14T40 18" fill="none" stroke="#5b331e" stroke-width="3.4" stroke-linecap="round"/>`}
};
/* points in a disc that keep their distance; later tries accept closer neighbours so it always finishes */
function scatter(R,n,rad,gap,taken){
  const out=[];for(let i=0;i<n;i++){let best=null;for(let t=0;t<26;t++){const a=R()*6.283,d=Math.sqrt(R())*rad,p=[Math.cos(a)*d,Math.sin(a)*d];let m=1e9;for(const q of taken)m=Math.min(m,Math.hypot(p[0]-q[0],p[1]-q[1])-q[2]);if(m>=gap){best=p;break}if(!best||m>best[3]){best=p;best[3]=m}}
    out.push(best);taken.push([best[0],best[1],gap])}
  return out;
}
const V={
 ttukbaegi:{r:69,cx:100,cy:100,v:()=>`<rect x="3" y="84" width="26" height="32" rx="9" fill="#262422"/><rect x="171" y="84" width="26" height="32" rx="9" fill="#262422"/><circle cx="100" cy="100" r="87" fill="#34312e"/><circle cx="100" cy="100" r="85" fill="none" stroke="#56514b" stroke-width="2.4"/><circle cx="100" cy="100" r="75" fill="#1b1a18"/>`},
 pot:{r:69,cx:100,cy:100,v:()=>`<rect x="1" y="82" width="30" height="36" rx="10" fill="#8f979d"/><rect x="169" y="82" width="30" height="36" rx="10" fill="#8f979d"/><circle cx="9" cy="100" r="2.4" fill="#5f666b"/><circle cx="191" cy="100" r="2.4" fill="#5f666b"/><circle cx="100" cy="100" r="87" fill="#cdd3d7"/><circle cx="100" cy="100" r="83" fill="none" stroke="#f1f3f4" stroke-width="2.4"/><circle cx="100" cy="100" r="75" fill="#8d969c"/>`},
 pan:{r:60,cx:90,cy:90,v:()=>`<rect x="146" y="80" width="64" height="20" rx="10" transform="rotate(42 90 90)" fill="#2d2f33"/><rect x="186" y="86" width="10" height="8" rx="4" transform="rotate(42 90 90)" fill="#5a5d63"/><circle cx="90" cy="90" r="76" fill="#3a3d42"/><circle cx="90" cy="90" r="74" fill="none" stroke="#5d6168" stroke-width="2"/><circle cx="90" cy="90" r="66" fill="#24262a"/>`},
 bowl:{r:67,cx:100,cy:100,v:()=>`<circle cx="100" cy="100" r="87" fill="#fdfcf8" stroke="#e2dfd3" stroke-width="1.4"/><circle cx="100" cy="100" r="81" fill="none" stroke="#7fa7c4" stroke-width="2"/><circle cx="100" cy="100" r="75" fill="#ebe8dd"/>`},
 plate:{r:56,cx:100,cy:100,blob:1,v:()=>`<circle cx="100" cy="100" r="91" fill="#fdfcf8" stroke="#e2dfd3" stroke-width="1.4"/><circle cx="100" cy="100" r="67" fill="#f6f4ec" stroke="#eae7dc" stroke-width="1.6"/>`},
 dish:{r:54,cx:100,cy:100,v:()=>`<circle cx="100" cy="100" r="74" fill="#b7d8c6" stroke="#93bfa7" stroke-width="1.6"/><circle cx="100" cy="100" r="68" fill="none" stroke="#d9ece1" stroke-width="2"/><circle cx="100" cy="100" r="60" fill="#9cc5ae"/>`},
 board:{r:50,cx:96,cy:100,blob:1,v:()=>`<rect x="8" y="40" width="184" height="120" rx="22" fill="#c8985f" stroke="#a37440" stroke-width="1.6"/><path d="M22 66H150M30 100H140M22 134H156" stroke="#b78750" stroke-width="2" stroke-linecap="round" opacity=".7"/><circle cx="174" cy="100" r="7" fill="#a37440"/>`}
};
function svg(look,id,cls){
  const R=rng(hash(id||'x')),v=V[look.vessel]||V.bowl,tops=(look.tops||[]).filter(t=>P[t]),k=v.r/70,base=look.base||'#ddd';
  const whole=tops.find(t=>P[t].whole),bare=v.blob&&whole;
  let s=`<svg class="${cls||'dish'}" viewBox="0 0 200 200" role="img" aria-hidden="true">${look.vessel==='board'?'<rect x="10" y="47" width="184" height="120" rx="22" fill="#0b2417" opacity=".16"/>':`<circle cx="${v.cx}" cy="${v.cy+5}" r="${look.vessel==='dish'?80:look.vessel==='pan'?82:96}" fill="url(#dSh)"/>`}${v.v()}`;
  s+=`<g transform="translate(${v.cx} ${v.cy})">`;
  if(!bare)s+=v.blob?`<path d="${blob(R,v.r,.1,11)}" fill="${base}" stroke="${mix(base,'#3a2410',.3)}" stroke-width="1.2"/>`:`<circle r="${v.r}" fill="${base}"/><circle r="${v.r}" fill="url(#dIn)"/>`;
  const order=[...tops].sort((a,b)=>P[a].z-P[b].z),taken=[],scale=tops.length<3?1.2:tops.length===3?1:.85;
  let body='';
  for(const t of order){const p=P[t];
    if(p.whole||!p.r){body+=`<g transform="scale(${f(p.whole?(v.blob?1.14:k):k)})">${p.d(R,base)}</g>`;if(p.whole)taken.push([0,0,30*k]);continue}
    const ps=p.z===3?1.5:1.3,n=Math.max(1,Math.round(p.n*scale*(p.z===3?.8:v.blob?.7:.85))),rad=(v.r-p.r*k*ps-2)*(bare&&p.z===3?.85:1);
    for(const q of scatter(R,n,rad,p.r*k*ps*(p.z===3?1.7:1.6),p.z===3?[]:taken))body+=`<g transform="translate(${f(q[0])} ${f(q[1])}) rotate(${f(R()*360)}) scale(${f(k*ps*(.92+R()*.16))})">${p.d(R,base)}</g>`;
  }
  s+=body;
  if(!v.blob)s+=`<circle r="${v.r}" fill="url(#dGl)"/>`;
  return s+'</g></svg>';
}
const defs=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="dSh"><stop offset=".78" stop-color="#0b2417" stop-opacity=".26"/><stop offset="1" stop-color="#0b2417" stop-opacity="0"/></radialGradient><radialGradient id="dIn"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></radialGradient><radialGradient id="dGl" cx=".32" cy=".26" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs></svg>`;
return{svg,defs,tops:Object.keys(P),vessels:Object.keys(V)};
})();
