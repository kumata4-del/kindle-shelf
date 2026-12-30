import{C as ni,D as Ti,E as fu,O as pu,S as i,T as a,_ as o,a as s,b as c,c as l,d as u,f as d,g as f,h as p,i as m,k as h,l as g,m as _,n as v,o as y,p as b,r as x,s as S,t as C,u as w,v as T,w as E,x as D,y as O}from"./index-BvqpUmOJ.js";var k=22050,A=e=>440*2**((e-69)/12),j=()=>Math.random()*2-1;function M(e,t){let n=Math.min(e.length,k*.4),r=Math.floor(e.length*.25),i=0;for(let t=0;t<n;t++)i+=e[t]**2;let a=t/Math.sqrt(i/n);for(let t=0;t<e.length;t++)e[t]*=a*Math.min(1,(e.length-1-t)/r);return e}function*N(e,t,n,r=0){let i=new Float32Array(Math.ceil(t*k));for(let[t,r,a]of n)if(!(e*t>7e3))for(let[n,o,s]of[[.9997,.62,.6],[1.0004,.38,1.5]]){let c=2*Math.PI*e*t*n/k,l=Math.exp(-1/(a*s*k)),u=2*l*Math.cos(c),d=l*l,f=0,p=r*o*l*Math.sin(c);for(let e=1;e<i.length;e++){i[e]+=p;let t=u*p-d*f;f=p,p=t}yield}let a=0,o=0;for(let e=0;e<k*.2;e++)a+=(j()-a)*.12,o+=(a-o)*.03,i[e]=i[e]*(1-Math.exp(-e/(.004*k)))+(a-o)*r*Math.exp(-e/(.018*k));return[M(i,.16)]}function*P(e,t,n,r,i){let a=new Float32Array(Math.ceil(t*k)),o=Math.min(.24,1/(e*(2*Math.PI*e/k)**2)),s=.5-Math.sqrt(.25-o),c=k/e-s,l=Math.floor(c-.2),u=c-l,d=(1-u)/(1+u),f=10**(-3/(e*r)),p=Float64Array.from({length:l},(e,t)=>(t<l*.2?.8:-.2)+j()*.12);for(let e=0,t=0;e<l*4;e++)p[e%l]=t+=(p[e%l]-t)*(1-n);let m=p.reduce((e,t)=>e+t,0)/l;for(let e=0;e<l;e++)p[e]-=m;let h=0,g=0,_=0;for(let e=0;e<a.length;e++){let t=e%l,n=p[t],r=(1-s)*n+s*h;h=n,_=d*r+g-d*_,g=r,p[t]=_*f,a[e]=n}yield;let v=a.slice();for(let e of i){let t=Math.exp(-1/(.02*k)),n=2*t*Math.cos(2*Math.PI*e/k),r=0,i=0;for(let e=0;e<a.length;e++){let o=v[e]*.006+n*i-t*t*r;r=i,i=o,a[e]+=i}yield}for(let e=0;e<60;e++)a[e]*=e/60;return[M(a,.16)]}function*F(e,t,n){let r=2**17,i=new Float64Array(r),a=new Float64Array(r);for(let o=1;e*o<5e3;o++){let s=e*o*r/k,c=Math.max(.6,s*(2**(t/1200)-1)),l=n(o,e*o)/Math.sqrt(c);i[Math.round(s)]+=n(o,e*o)*(o%2?1.7:-1.7);for(let e=Math.ceil(s-c*3);e<=s+c*3;e++){let t=Math.random()*2*Math.PI,n=l*Math.exp(-(((e-s)/c)**2)/2);i[e]+=n*Math.cos(t),a[e]+=n*Math.sin(t)}o%8==0&&(yield)}for(let e=1,t=0;e<r;e++){e%3e4==0&&(yield);let n=r>>1;for(;t&n;n>>=1)t^=n;t^=n,e<t&&([i[e],i[t]]=[i[t],i[e]],[a[e],a[t]]=[a[t],a[e]])}yield;for(let e=1,t=0;e<r;e*=2){let n=Math.cos(Math.PI/e),o=Math.sin(Math.PI/e);for(let s=0,c=1,l=0;s<e;s++){for(let t=s;t<r;t+=e*2){let n=t+e,r=i[n]*c-a[n]*l,o=i[n]*l+a[n]*c;i[n]=i[t]-r,a[n]=a[t]-o,i[t]+=r,a[t]+=o}let u=c*n-l*o;l=c*o+l*n,c=u,(t+=r/e)>4e4&&(t=0,yield)}}let o=0;for(let e=0;e<r;e++)o+=i[e]**2;let s=.16/Math.sqrt(o/r);yield;let c=new Float32Array(r),l=new Float32Array(r);for(let e=0;e<r;e++)c[e]=l[(e+r/2)%r]=i[e]*s;return[c,l]}function*I(e,t){let n=Math.floor(e*k),r=2*k,i=new Float32Array(n);for(let e=0;e<n+r;e++){let a=t();e<n?i[e]=a*(e<r?Math.sin(e/r*Math.PI/2):1):i[e-n]+=a*Math.cos((e-n)/r*Math.PI/2),e%2e4==0&&(yield)}return[i]}function*ee(e,t,n){let r=0,i=0;return[M(Float32Array.from({length:Math.ceil((e+t*5)*k)},(a,o)=>{r+=(j()-r)*n,i+=(r-i)*.12;let s=o/k;return(r-i)*(s<e?Math.sin(s/e*Math.PI/2)**2:Math.exp((e-s)/t))}),.1)]}var te=e=>(e/(e+90))**1.6,L={piano:{attack:.006,release:.3,bright:3e3,draw:e=>{let t=A(e),n=3.4*(220/t)**.5;return N(t,Math.min(7,2.2+n*1.1),Array.from({length:14},(e,r)=>{let i=r+1;return[i*Math.sqrt(1+4e-4*i*i),i**-1.1*te(t*i)*Math.exp(-t*i/3e3)*(.4+.6*Math.abs(Math.sin(i*.42))),n/(1+.3*r)]}),.5)}},rhodes:{attack:.008,release:.22,bright:2600,draw:e=>{let t=A(e),n=2.6*(220/t)**.4;return N(t,Math.min(6,1.5+n*1.2),[[1,1,n],[2,.5,n*.65],[3,.24,n*.45],[4,.14,n*.35],[5,.09,n*.25],[Math.round(2100/t)+.13,.1,.09]],.2)}},bell:{attack:.02,release:.8,bright:2600,draw:e=>N(A(e),5,[[1,1,1.8],[2.004,.24,1],[3.01,.1,.5],[4.2,.04,.2]])},bass:{attack:.012,release:.1,bright:1300,draw:e=>N(A(e),2.8,Array.from({length:9},(t,n)=>[n+1,(n+1)**-1*te(A(e)*(n+1))*Math.exp(-A(e)*n/900),1.1/(1+.35*n)]),.35)},guitar:{attack:.007,release:.3,bright:3400,draw:e=>P(A(e),5,.55,8,[104,205])},ukulele:{attack:.006,release:.2,bright:3600,draw:e=>P(A(e),3.2,.45,5,[270,430])},pad:{attack:2.4,release:1.4,bright:1900,loop:!0,draw:e=>F(A(e),22,(e,t)=>e**-1.2*Math.exp(-t/2200))},bow:{attack:1.9,release:.9,bright:1900,loop:!0,draw:e=>F(A(e),9,(e,t)=>e**-.9*te(t)*(1+1.4*Math.exp(-(((t-270)/110)**2))+.9*Math.exp(-(((t-520)/160)**2))+.4*Math.exp(-(((t-1150)/300)**2)))*Math.exp(-t/2200))},kick:{attack:.002,release:.1,bright:500,draw:function*(){let e=0;return[M(Float32Array.from({length:k*.5},(t,n)=>{let r=n/k;return e+=2*Math.PI*(46+50*Math.exp(-r/.03))/k,Math.sin(e)*Math.exp(-r/.11)*(1-Math.exp(-r/.004))}),.16)]}},hat:{attack:.002,release:.05,bright:4200,draw:()=>ee(.006,.035,.6)},brush:{attack:.01,release:.1,bright:3e3,draw:()=>ee(.16,.13,.45)},rain:{attack:1,release:1,bright:4e3,loop:!0,draw:e=>I(17.3+e*2.2,function(){let e=0,t=0,n=0,r=0,i=0,a=0,o=0;return()=>(e+=(j()-e)*.3,t+=(e-t)*.05,n<.002&&Math.random()<9/k&&(n=.05+.3*Math.random()**3,i=2*Math.PI*(500+1100*Math.random())/k,a=Math.exp(-1/((.004+.01*Math.random())*k)),r=0),n=n*a+1e-9,r+=i,o+=1/k,(e-t)*.3*(1+.22*Math.sin(o*.71)+.13*Math.sin(o*1.93))+Math.sin(r)*n*.5)}())},crackle:{attack:1,release:1,bright:4e3,loop:!0,draw:e=>I(19.7+e*2.5,function(){let e=0,t=0,n=0;return()=>(Math.random()<5/k&&(e+=(Math.random()<.5?-1:1)*(.06+.5*Math.random()**4)),e=e*.8+1e-9,t+=(e-t)*.2,n+=(j()-n)*.35,e-t+n*.012)}())}},R={novel:{name:`雨の日のピアノ`,bpm:56,beats:4,rubato:.12,gain:1.43,scale:`F G A Bb C D E`,forms:[`Fmaj9 Dm9 Bbmaj9 C9sus Am7 Dm9 Gm9 C9sus`,`Bbmaj9 Fadd9/A Gm9 Fmaj9 Bbmaj9 Am7 Gm9 C9sus`,`Dm9 Bbmaj9 Fadd9/A C9sus Bbmaj9 Bbm6 Fadd9/A C9sus`,`Bbmaj9 Am7 Gm9 C9sus Dm9 Gm9 Fadd9 Fadd9`],parts:[{voice:`piano`,gain:.5,pan:-.15,send:.25,low:[33,47],play:[`R.......`,`R...V...`,`R..V....`]},{voice:`piano`,gain:.36,pan:-.05,send:.35,range:[50,71],size:3,roll:.045,play:[`..x.....`,`x.......`,`..0.1.2.`,`.0.1.2..`,`..0.1.21`]},{voice:`piano`,gain:.55,pan:.12,send:.45,range:[67,82],lead:!0,from:2,play:[`..x...x.x.......`,`x..x..x.........`,`....x.x.x...x...`,`x.....x.x.......`]}],bed:{voice:`rain`,gain:.35}},mystery:{name:`深夜のジャズ`,bpm:63,beats:4,swing:.16,gain:1.65,scale:`C D Eb F G Ab Bb`,forms:[`Cm9 Fm9 Dm7b5 G7b9 Cm9 Abmaj9 Dm7b5 G7b9`,`Fm9 Bb13 Ebmaj9 Abmaj9 Dm7b5 G7b9 Cm9 Cm6`,`Abmaj9 Gm7 Fm9 Ebmaj9 Dm7b5 G7b9 Cm9 G7b9`,`Fm9 Bb13 Ebmaj9 Abmaj9 Dm7b5 G7b9 Cm9 Cm9`],parts:[{voice:`bass`,gain:.62,send:.08,low:[31,47],play:[`R.......`,`R...V...`,`R...V..A`,`R.V.R.A.`]},{voice:`rhodes`,gain:.34,pan:-.2,send:.3,range:[50,70],size:4,roll:.012,play:[`x.......`,`...x....`,`x..x....`,`.x....x.`]},{voice:`piano`,gain:.46,pan:.2,send:.4,range:[65,81],lead:!0,from:2,play:[`...xx.x.........`,`..x..xx.........`,`.....x.xx..x....`,`x..x.x..........`]},{voice:`brush`,gain:.1,pan:.15,send:.15,from:1,play:[`..x...x.`]},{voice:`hat`,gain:.07,pan:.25,send:.1,from:2,play:[`..x...x.`,`..xx..x.`]}],bed:{voice:`crackle`,gain:.35}},sf:{name:`星をわたる夢`,bpm:54,beats:8,gain:1.08,scale:`D E F# A B`,forms:[`Dmaj9 Bm9 Gmaj9 Dadd9/F# Em9 A9sus`,`Gmaj9 F#m7 Em9 Bm9 Gmaj9 A9sus`,`Dmaj9 Fmaj9 Gmaj9 Dadd9 Bbmaj9 Cadd9`,`Gmaj9 Em9 Bm9 Gmaj9 Dadd9 Dadd9`],parts:[{voice:`pad`,gain:.3,send:.3,low:[38,49],play:[`R...............`]},{voice:`pad`,gain:.2,send:.5,range:[52,74],size:4,play:[`x...............`]},{voice:`pad`,gain:.06,send:.8,range:[74,86],size:2,from:1,play:[`.....x..........`,`........x.......`]},{voice:`bell`,gain:.2,pan:.25,send:.9,range:[69,84],lead:!0,from:1,play:[`....x.....x.....`,`..x...x.........`,`......x.x...x...`]}]},society:{name:`古い書庫のチェロ`,bpm:52,beats:8,rubato:.05,gain:1.46,scale:`D F G A C`,forms:[`Dm9 Gm9/D Bbmaj9 Fadd9/A Gm9 A7sus`,`Bbmaj9 Fadd9/A Gm9 Dm9 Bbmaj9 A7sus`,`Dm9 Cadd9 Bbmaj9 Am7 Gm9 A7sus`,`Gm9 Fadd9/A Bbmaj9 Am7 Dm9 Dm9`],parts:[{voice:`bow`,gain:.32,pan:-.15,send:.3,low:[36,48],play:[`R...............`,`R.......V.......`]},{voice:`bow`,gain:.17,pan:.15,send:.45,range:[48,67],size:3,play:[`x...............`,`..x.............`]},{voice:`piano`,gain:.4,pan:.05,send:.55,range:[62,79],lead:!0,from:1,play:[`....x...x.......`,`..x.x.....x.....`,`....x.x.x.......`]}]},mind:{name:`静かな思索`,bpm:50,beats:8,rubato:.05,gain:1.72,scale:`E F# G# B C#`,forms:[`C#m9 Amaj9 Eadd9/G# F#m9 Amaj9 B9sus`,`Amaj9 Eadd9/G# F#m9 C#m9 Amaj9 B9sus`,`Emaj9 G#m7 Amaj9 Am6 Eadd9/G# B9sus`,`F#m9 B9sus C#m9 Amaj9 Eadd9 Eadd9`],parts:[{voice:`bow`,gain:.26,pan:-.1,send:.4,low:[40,52],play:[`R...............`]},{voice:`bow`,gain:.13,pan:.2,send:.5,range:[52,69],size:2,from:1,play:[`......x.........`,`....x...........`]},{voice:`rhodes`,gain:.34,pan:.05,send:.5,range:[52,72],size:3,roll:.09,play:[`x...............`,`x.......1.......`,`x.......0.1.2...`]},{voice:`bell`,gain:.24,pan:.15,send:.6,range:[68,81],lead:!0,from:2,play:[`......x...x.....`,`....x.x.....x...`]}]},business:{name:`朝のカフェ`,bpm:72,beats:4,swing:.08,gain:1.5,scale:`Eb F G Bb C`,forms:[`Fm9 Bb13 Ebmaj9 Cm9 Fm9 Bb13 Ebmaj9 Ebmaj9`,`Abmaj9 Gm7 Fm9 Ebmaj9 Abmaj9 Gm7 Cm9 Bb9sus`,`Ebmaj9 Cm9 Abmaj9 Abm6 Ebmaj9 Cm9 Fm9 Bb13`,`Abmaj9 Gm7 Fm9 Bb13 Ebmaj9 Abmaj9 Eb69 Eb69`],parts:[{voice:`bass`,gain:.5,send:.04,low:[32,46],play:[`R.......`,`R....V..`,`R..R.V..`]},{voice:`rhodes`,gain:.34,pan:-.12,send:.25,range:[51,71],size:4,roll:.014,play:[`x.......`,`.x......`,`x....x..`,`x..x....`]},{voice:`rhodes`,gain:.4,pan:.18,send:.4,range:[67,82],lead:!0,from:2,play:[`..x.xx..........`,`x..x..x.........`,`...x.x..x.......`]},{voice:`kick`,gain:.4,from:1,play:[`x.......`,`x...x...`,`x..x....`]},{voice:`hat`,gain:.1,pan:.2,send:.1,from:1,play:[`..x...x.`,`..x...xx`]}]},tech:{name:`夜ふけのローファイ`,bpm:68,beats:4,swing:.12,gain:1.6,scale:`A C D E G`,forms:[`Fmaj9 Em7 Dm9 Am9 Fmaj9 Em7 Am9 Am9`,`Am9 Dm9 Fmaj9 Em7 Am9 Dm9 Fmaj9 E7sus`,`Dm9 G13 Cmaj9 Fmaj9 Bm7b5 E7b9 Am9 Am9`,`Fmaj9 Em7 Dm9 Em7 Fmaj9 Em7 Am9 Am9`],parts:[{voice:`bass`,gain:.52,send:.04,low:[33,46],play:[`R.......`,`R.....V.`,`R..R....`]},{voice:`rhodes`,gain:.34,pan:.1,send:.3,range:[49,69],size:4,roll:.02,play:[`x.......`,`..x.....`,`x..0.1.2`,`x....x..`]},{voice:`piano`,gain:.34,pan:-.2,send:.45,range:[64,79],lead:!0,from:2,play:[`....x.xx........`,`..x...x.........`,`x..x....x.......`]},{voice:`kick`,gain:.42,from:1,play:[`x.......`,`x....x..`,`x..x....`]},{voice:`hat`,gain:.1,pan:-.15,send:.1,from:1,play:[`..x...x.`,`.xx...x.`]}]},science:{name:`観測所のワルツ`,bpm:88,beats:6,gain:2.19,scale:`G A B D E`,forms:[`Gmaj9 Em9 Cmaj9 D9sus Bm7 Em9 Am9 D9sus`,`Cmaj9 Bm7 Am9 Gmaj9 Cmaj9 Bm7 Em9 D9sus`,`Gmaj9 F#m7b5 B7b9 Em9 Cmaj9 Cm6 Gadd9/B D9sus`,`Cmaj9 Bm7 Am9 D13 Gmaj9 Cmaj9 G69 G69`],parts:[{voice:`bass`,gain:.48,send:.06,low:[33,47],play:[`R...........`,`R.....V.....`]},{voice:`rhodes`,gain:.32,pan:-.1,send:.35,range:[50,71],size:3,roll:.02,play:[`..x.........`,`..x.....x...`,`..0.1...2.1.`,`..x...0.1.2.`]},{voice:`bell`,gain:.3,pan:.2,send:.5,range:[67,82],lead:!0,from:2,play:[`x...x.x.....`,`....x...x...`,`x.....x...x.`]},{voice:`kick`,gain:.32,from:1,play:[`x...........`,`x.....x.....`]},{voice:`hat`,gain:.09,pan:.2,send:.1,from:2,play:[`..x.x...x.x.`,`....x.....x.`]}]},life:{name:`木もれ日のギター`,bpm:72,beats:4,rubato:.06,gain:2.26,scale:`A B C# E F#`,forms:[`Aadd9 F#m7 Dmaj9 E9sus Aadd9 C#m7 Dmaj9 E9sus`,`Dmaj9 Aadd9/C# Bm7 E9sus Dmaj9 C#m7 F#m7 E9sus`,`F#m9 Dmaj9 Aadd9/C# E9sus F#m9 Dmaj9 Dm6 E9sus`,`Dmaj9 C#m7 Bm7 E9sus Aadd9 Dmaj9 A69 A69`],parts:[{voice:`guitar`,gain:.4,pan:-.12,send:.25,low:[40,51],range:[52,72],size:3,roll:.03,play:[`R...x...`,`R.0.1.2.`,`R.2.1.0.`,`R.1.V.2.`,`R...012.`,`R.012.1.`,`R.1.V120`]},{voice:`guitar`,gain:.46,pan:.18,send:.4,range:[66,81],lead:!0,from:2,play:[`..x...x.x.......`,`x...x.x.........`,`....x..xx...x...`]}]},comic:{name:`日なたのウクレレ`,bpm:84,beats:4,swing:.12,gain:2,scale:`C D E G A`,forms:[`C69 Am7 Dm9 G13 Em7 Am7 Dm9 G13`,`Fmaj9 Em7 Dm9 C69 Fmaj9 Em7 Dm9 G9sus`,`Cadd9 Cadd9/E Fmaj9 Fm6 Cadd9/E Am7 Dm9 G13`,`Fmaj9 G13 Em7 Am7 Dm9 G13 C69 C69`],parts:[{voice:`bass`,gain:.42,send:.05,low:[36,48],play:[`R.......`,`R...V...`]},{voice:`ukulele`,gain:.3,pan:-.15,send:.25,range:[58,77],size:4,roll:.022,play:[`x.......`,`x...x...`,`x..1..2.`,`0.1.2.3.`,`x.....x.`]},{voice:`ukulele`,gain:.42,pan:.2,send:.35,range:[69,84],lead:!0,from:2,play:[`x.xx..x.........`,`..x.x.x.x.......`,`x...x..xx.......`]}]},none:{name:`いつもの午後`,bpm:84,beats:6,rubato:.06,gain:1.72,scale:`Bb C D F G`,forms:[`Bbmaj9 Gm9 Ebmaj9 F9sus Dm7 Gm9 Cm9 F9sus`,`Ebmaj9 Bbadd9/D Cm9 Bbmaj9 Ebmaj9 Dm7 Cm9 F9sus`,`Gm9 Ebmaj9 Bbadd9/D F9sus Ebmaj9 Ebm6 Bbadd9/D F9sus`,`Ebmaj9 Dm7 Cm9 F9sus Gm9 Ebmaj9 Bbadd9 Bbadd9`],parts:[{voice:`pad`,gain:.12,send:.4,range:[48,68],size:3,play:[`x...........`]},{voice:`piano`,gain:.42,pan:-.12,send:.3,low:[34,48],range:[51,71],size:3,roll:.05,play:[`R.....x.....`,`R...x.......`,`R.0.1.2.....`,`R.0.1.2.1.0.`]},{voice:`piano`,gain:.48,pan:.14,send:.45,range:[66,81],lead:!0,from:2,play:[`....x.x.....`,`x...x.......`,`..x.x...x...`]}]}},ne={add9:[4,14,7],maj9:[4,11,14,7],69:[4,14,9,7],13:[4,10,21,14,7],"9sus":[5,10,14,7],"7sus":[5,10,7],m7:[3,10,7],m9:[3,10,14,7],m6:[3,9,7],m7b5:[3,10,6],"7b9":[4,10,13,7]},z=e=>`C D EF G A B`.indexOf(e[0])+(e[1]===`#`?1:e[1]===`b`?-1:0),B=e=>(e%12+12)%12;function re(e){let t=Math.imul(e+1,0x9e3779b1);return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/2**32}}var ie=(e,t)=>t-e===1||t-e===13;function ae({tones:e,bass:t},n,[r,i],a,o,s){let c=[...e.slice(1).filter(e=>e!==t),e[0]].slice(0,n),l=[],u=1/0;for(let e=r;e<=i;e++)if(c.includes(B(e)))for(let t of[!1,!0]){let d=c.map(t=>e+B(t-e)).sort((e,t)=>e-t);if(t&&n>2&&(d[n-2]-=12,d.sort((e,t)=>e-t)),d[0]<r||d[n-1]>i)continue;let f=Math.abs(d.reduce((e,t)=>e+t,0)/n-o)*.6;d.forEach((e,t)=>{f+=Math.abs(e-(a[t]??o));for(let n of d.slice(t+1))ie(e,n)&&(f+=n-e===1?14:40);s.some(t=>ie(e,t)||ie(t,e))&&(f+=40)}),f<u&&([l,u]=[d,f])}return l}var oe=[[1,2,3,0,2,3,2,0],[1,2,1,3,0,2,3,0],[1,2,2,1,3,2,1,0]];function V(e,t){let n=R[e],r=t%8,i=(t-r)/8,a=re(i*31+n.bpm),o=re(t*17+n.bpm*1e3),s=(e,t=o)=>e[Math.floor(t()*e.length)],c=s(oe,a)[r],l=[0,5,0,7][i%4],u=n.scale.split(` `).map(e=>B(z(e)+l)),d=n.forms.length-1,f=n.forms[r===7?d:(Math.floor(a()*d)+[0,1,0,2,1,2,0][r])%d].split(` `).map(e=>{let[,t,n,r]=/^([A-G][b#]?)([^/]*)(?:\/(.+))?$/.exec(e),i=z(t)+l;return{tones:[0,...ne[n]].map(e=>B(i+e)),bass:B(r?z(r)+l:i)}}),p=60/n.bpm*(.98+.04*a()),m=n.beats*2,h=[0];f.forEach((e,t)=>h.push(h[t]+n.beats*p*(1+(n.rubato??0)*(t===f.length-1?1:t===f.length-2?.3:0))));let g=h.at(-1),_=[],v=(e,t,r=.011)=>{let i=h[e+1]-h[e];return Math.max(0,h[e]+(t+t%2*2*(n.swing??0))/m*i+(o()+o()-1)*r)},y=(e,t)=>.52+.14*Math.sin(Math.PI*e/g)+(c?.03*c:.08)+(t===0?.07:0)+(o()-.5)*.16,b=f.map(()=>[]),x=(e,t)=>{let{tones:n}=f[t],r=B(e);return!b[t].some(t=>ie(t,e)||ie(e,t))&&(n.includes(r)||u.includes(r)&&!n.some(e=>[1,11].includes(B(r-e))))};return n.parts.forEach((e,t)=>{if(c<(e.from??0))return;let{range:n=[0,0],low:r=[0,0],size:i=1}=e;if(e.lead){let r=e.play[0].length/m,i=Math.floor(f.length/r),l=[s(e.play,a),s(e.play,a)],u=l.map(()=>{let e=Math.floor(a()*3);return Array.from({length:6},()=>e=Math.max(-3,Math.min(4,e+s([-2,-1,-1,1,1,2],a))))}),d=-1;for(let e=0;e<i;e++){let a=e===i-1;if(c<3?e%2==1:!a&&e>0&&o()<.2)continue;let g=l[e%2],S=s([0,0,2,4]),C=o()<.3?1+Math.floor(o()*2):-1,w=[...g].flatMap((e,t)=>e===`x`?[t+S]:[]).filter((e,t)=>t!==C&&e<g.length),T=s([0,0,2,-2]);(a?w.slice(0,2):w).forEach((i,a,o)=>{let s=e*r+Math.floor(i/m),c=i%m,l=f[s],S=(o[a+1]??g.length+2)-i,C=S>=3,w=(n[0]+n[1])/2+u[e%2][a]*2.2+T,E=-1,D=1/0;for(let e=n[0];e<=n[1];e++){if(!x(e,s)||C&&!l.tones.includes(B(e)))continue;let t=Math.abs(e-w)+(e<=Math.max(...b[s])+1?6:0)+(e===d?2.5:0)+(d>0?Math.max(0,Math.abs(e-d)-5):0);t<D&&([E,D]=[e,t])}if(E<0)return;d=E;let O=v(s,c),k=Math.min(S*p/2,p*5),A=h[s+1]-O;_.push({at:O,len:k>A&&!(s+1<f.length&&x(E,s+1))?A:k,midi:E,vel:y(O,c)+(a===0?-.06:.04),part:t,bar:s})})}return}let l=e.play.slice(0,c===0?Math.ceil(e.play.length/2):c===1?void 0:Math.ceil(e.play.length*.75)),d=s(l),g=[],S=0,C=s([-3,0,0,3]),w=e=>{let t=r[0]+B(e-r[0]);return t+12<=r[1]&&S-t>6?t+12:t};f.forEach((a,c)=>{C=Math.max(-4,Math.min(4,C+s([-2,-1,0,1,2]))),e.range&&b[c].push(...g=ae(a,i,n,g,(n[0]+n[1])/2+C,b[c]));let p=[...c===f.length-1?l[0]:o()<.72?d:s(l)];e.low&&(S=w(a.bass)),p.forEach((n,i)=>{if(n===`.`)return;let s=v(c,i),l=h[c+1],d=(e,n,r=0,a=y(s,i))=>_.push({at:s+r,len:n,midi:e,vel:a,part:t,bar:c});if(`RVA`.includes(n)){let e=[...p].findIndex((e,t)=>t>i&&`RVA`.includes(e)),t=(e<0?l:v(c,e,0))-s;if(n===`R`)d(S,t);else if(n===`V`)d(S+([7,6,8,5].find(e=>a.tones.includes(B(S+e)))??12),t,0,y(s,i)-.1);else{let e=w((f[c+1]??f[0]).bass);d([-1,1,-2,2].map(t=>e+t).find(e=>e!==S&&u.includes(B(e))&&e>=r[0])??S,t,0,y(s,i)-.14)}}else e.range?n===`x`?g.forEach((t,n)=>d(t,l-s,n*(e.roll??0)*(.8+.4*o()))):g[+n]&&d(g[+n],l-s,0,y(s,i)-.05):d(0,1)})})}),_.sort((e,t)=>e.at-t.at),{notes:_,bars:h,chords:f,scale:u}}var H=`room`,se=[[`あ`,`お`],[`か`,`こ`],[`さ`,`そ`],[`た`,`と`],[`な`,`の`],[`は`,`ほ`],[`ま`,`も`],[`や`,`よ`],[`ら`,`ろ`],[`わ`,`ん`]];function ce(e){let t=e.normalize(`NFD`).replace(/[^\p{L}\p{N}]/gu,``)[0]??``,n=`ぁぃぅぇぉっゃゅょゎ`.includes(t)?String.fromCharCode(t.charCodeAt(0)+1):t,r=se.find(([e,t])=>n>=e&&n<=t);return r?r[0]:/[a-z]/.test(n)?`A`:/\d/.test(n)?`0`:`漢`}var le={title:e=>ce(e.titleKey),author:e=>e.author?ce(e.authorKey):`不明`,pages:e=>e.pages?String(Math.floor(e.pages/100)*100):`未取得`,rating:e=>e.rating?`★${e.rating}`:`なし`,fav:e=>e.fav?`★`:`☆`,status:e=>h(e.status)},ue=1e3,de=1001,fe=1002,pe=1003,me=1004,he=1005,ge=1006,_e=1007,ve=1008,ye=1009,U=1010,be=1011,xe=1012,Se=1013,Ce=1014,we=1015,Te=1016,Ee=1017,et=1018,tt=1020,W=35902,nt=35899,G=1021,rt=1022,it=1023,at=1026,ot=1027,st=1028,ct=1029,lt=1030,ut=1031,dt=1033,ft=33776,pt=33777,mt=33778,ht=33779,gt=35840,_t=35841,vt=35842,yt=35843,bt=36196,xt=37492,St=37496,Ct=37488,wt=37489,Tt=37490,Et=37491,en=37808,tn=37809,nn=37810,rn=37811,an=37812,on=37813,sn=37814,cn=37815,ln=37816,un=37817,dn=37818,fn=37819,pn=37820,mn=37821,hn=36492,gn=36494,_n=36495,vn=36283,yn=36284,bn=36285,xn=36286,Sn=2300,Cn=2301,wn=2302,Tn=2303,En=2400,er=2401,tr=2402,nr=3200,rr=`srgb`,ir=`srgb-linear`,ar=`linear`,or=`srgb`,sr=7680,cr=35044,lr=2e3;function ur(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var dr={};function fr(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function pr(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function K(...e){e=pr(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function q(...e){e=pr(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function mr(...e){let t=e.join(` `);t in dr||(dr[t]=!0,K(...e))}var hr={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},gr=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},_r=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),vr=1234567,yr=Math.PI/180,br=180/Math.PI;function xr(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(_r[e&255]+_r[e>>8&255]+_r[e>>16&255]+_r[e>>24&255]+`-`+_r[t&255]+_r[t>>8&255]+`-`+_r[t>>16&15|64]+_r[t>>24&255]+`-`+_r[n&63|128]+_r[n>>8&255]+`-`+_r[n>>16&255]+_r[n>>24&255]+_r[r&255]+_r[r>>8&255]+_r[r>>16&255]+_r[r>>24&255]).toLowerCase()}function Sr(e,t,n){return Math.max(t,Math.min(n,e))}function Cr(e,t){return(e%t+t)%t}function wr(e,t,n){return(1-n)*e+n*t}function Tr(e){return 2**Math.floor(Math.log2(e))}function Er(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function ei(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=Er(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function ti(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=Er(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var e={DEG2RAD:yr,RAD2DEG:br,generateUUID:xr,clamp:Sr,euclideanModulo:Cr,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:wr,damp:function(e,t,n,r){return wr(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(Cr(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(vr=e);let t=vr+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*yr},radToDeg:function(e){return e*br},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:Tr,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:K(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:ti,denormalize:ei},J=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Sr(this.x,e.x,t.x),this.y=Sr(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Sr(this.x,e,t),this.y=Sr(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Sr(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Sr(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ri=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:K(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Sr(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Y=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ai.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ai.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Sr(this.x,e.x,t.x),this.y=Sr(this.y,e.y,t.y),this.z=Sr(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Sr(this.x,e,t),this.y=Sr(this.y,e,t),this.z=Sr(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Sr(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return ii.copy(this).projectOnVector(e),this.sub(ii)}reflect(e){return this.sub(ii.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Sr(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ii=new Y,ai=new ri,oi=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return mr(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(si.makeScale(e,t)),this}rotate(e){return mr(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(si.makeRotation(-e)),this}translate(e,t){return mr(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(si.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},si=new oi,ci=new oi().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),li=new oi().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),ui=function(){let e={enabled:!0,workingColorSpace:ir,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=di(e.r),e.g=di(e.g),e.b=di(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=fi(e.r),e.g=fi(e.g),e.b=fi(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?ar:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[ir]:{primaries:t,whitePoint:r,transfer:ar,toXYZ:ci,fromXYZ:li,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:rr},outputColorSpaceConfig:{drawingBufferColorSpace:rr}},[rr]:{primaries:t,whitePoint:r,transfer:or,toXYZ:ci,fromXYZ:li,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:rr}}}),e}();function di(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function fi(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var pi,mi=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{pi===void 0&&(pi=ur(`canvas`)),pi.width=e.width,pi.height=e.height;let t=pi.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=pi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=ur(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=di(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(di(t[e]/255)*255):t[e]=di(t[e]);return{data:t,width:e.width,height:e.height}}return K(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},hi=0,gi=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:hi++}),this.uuid=xr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(_i(r[t].image)):e.push(_i(r[t]))}else e=_i(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function _i(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?mi.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(K(`Texture: Unable to serialize Texture.`),{})}var vi=0,yi=new Y,bi=class e extends gr{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=de,i=de,a=ge,o=ve,s=it,c=ye,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:vi++}),this.uuid=xr(),this.name=``,this.source=new gi(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new J(0,0),this.repeat=new J(1,1),this.center=new J(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new oi,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(yi).x}get height(){return this.source.getSize(yi).y}get depth(){return this.source.getSize(yi).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){K(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?K(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ue:e.x-=Math.floor(e.x);break;case de:e.x=e.x<0?0:1;break;case fe:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case ue:e.y-=Math.floor(e.y);break;case de:e.y=e.y<0?0:1;break;case fe:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};bi.DEFAULT_IMAGE=null,bi.DEFAULT_MAPPING=300,bi.DEFAULT_ANISOTROPY=1;var xi=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=Sr(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Sr(this.x,e.x,t.x),this.y=Sr(this.y,e.y,t.y),this.z=Sr(this.z,e.z,t.z),this.w=Sr(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Sr(this.x,e,t),this.y=Sr(this.y,e,t),this.z=Sr(this.z,e,t),this.w=Sr(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Sr(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Si=class extends gr{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ge,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new xi(0,0,e,t),this.scissorTest=!1,this.viewport=new xi(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new bi({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:ge,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new gi(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Ci=class extends Si{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},wi=class extends bi{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=pe,this.minFilter=pe,this.wrapR=de,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},t=class extends bi{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=pe,this.minFilter=pe,this.wrapR=de,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Ei=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/ea.setFromMatrixColumn(e,0).length(),i=1/ea.setFromMatrixColumn(e,1).length(),a=1/ea.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(na,e,ra)}lookAt(e,t,n){let r=this.elements;return oa.subVectors(e,t),oa.lengthSq()===0&&(oa.z=1),oa.normalize(),ia.crossVectors(n,oa),ia.lengthSq()===0&&(Math.abs(n.z)===1?oa.x+=1e-4:oa.z+=1e-4,oa.normalize(),ia.crossVectors(n,oa)),ia.normalize(),aa.crossVectors(oa,ia),r[0]=ia.x,r[4]=aa.x,r[8]=oa.x,r[1]=ia.y,r[5]=aa.y,r[9]=oa.y,r[2]=ia.z,r[6]=aa.z,r[10]=oa.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=ea.set(r[0],r[1],r[2]).length(),o=ea.set(r[4],r[5],r[6]).length(),s=ea.set(r[8],r[9],r[10]).length();i<0&&(a=-a),ta.copy(this);let c=1/a,l=1/o,u=1/s;return ta.elements[0]*=c,ta.elements[1]*=c,ta.elements[2]*=c,ta.elements[4]*=l,ta.elements[5]*=l,ta.elements[6]*=l,ta.elements[8]*=u,ta.elements[9]*=u,ta.elements[10]*=u,t.setFromRotationMatrix(ta),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=lr,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=lr,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ea=new Y,ta=new Ei,na=new Y(0,0,0),ra=new Y(1,1,1),ia=new Y,aa=new Y,oa=new Y,sa=new Ei,ca=new ri,la=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(Sr(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-Sr(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(Sr(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-Sr(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(Sr(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-Sr(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:K(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return sa.makeRotationFromQuaternion(e),this.setFromRotationMatrix(sa,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ca.setFromEuler(this),this.setFromQuaternion(ca,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};la.DEFAULT_ORDER=`XYZ`;var ua=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},da=0,fa=new Y,pa=new ri,ma=new Ei,ha=new Y,ga=new Y,_a=new Y,va=new ri,ya=new Y(1,0,0),ba=new Y(0,1,0),xa=new Y(0,0,1),Sa={type:`added`},Ca={type:`removed`},wa={type:`childadded`,child:null},Ta={type:`childremoved`,child:null},Ea=!0,eo=!0,to=class e extends gr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:da++}),this.uuid=xr(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new Y,n=new la,r=new ri,i=new Y(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Ei},normalMatrix:{value:new oi}}),this.matrix=new Ei,this.matrixWorld=new Ei,this.matrixAutoUpdate=Ea,this.matrixWorldAutoUpdate=eo,this.matrixWorldNeedsUpdate=!1,this.layers=new ua,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return pa.setFromAxisAngle(e,t),this.quaternion.multiply(pa),this}rotateOnWorldAxis(e,t){return pa.setFromAxisAngle(e,t),this.quaternion.premultiply(pa),this}rotateX(e){return this.rotateOnAxis(ya,e)}rotateY(e){return this.rotateOnAxis(ba,e)}rotateZ(e){return this.rotateOnAxis(xa,e)}translateOnAxis(e,t){return fa.copy(e).applyQuaternion(this.quaternion),this.position.add(fa.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ya,e)}translateY(e){return this.translateOnAxis(ba,e)}translateZ(e){return this.translateOnAxis(xa,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ma.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ha.copy(e):ha.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),ga.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ma.lookAt(ga,ha,this.up):ma.lookAt(ha,ga,this.up),this.quaternion.setFromRotationMatrix(ma),r&&(ma.extractRotation(r.matrixWorld),pa.setFromRotationMatrix(ma),this.quaternion.premultiply(pa.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?q(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Sa),wa.child=e,this.dispatchEvent(wa),wa.child=null):q(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ca),Ta.child=e,this.dispatchEvent(Ta),Ta.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ma.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ma.multiply(e.parent.matrixWorld)),e.applyMatrix4(ma),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Sa),wa.child=e,this.dispatchEvent(wa),wa.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ga,e,_a),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ga,va,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return mr(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),Ea}static set DEFAULT_MATRIX_AUTO_UPDATE(e){mr(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),Ea=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return mr(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),eo}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){mr(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),eo=e}};to.DEFAULT_UP=new Y(0,1,0);var no=class extends to{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ro={type:`move`},io=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new no,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new no,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new Y,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new Y),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new no,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new Y,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new Y,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ro)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new no;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ao={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},oo={h:0,s:0,l:0},so={h:0,s:0,l:0};function co(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var X=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=rr){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ui.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=ui.workingColorSpace){return this.r=e,this.g=t,this.b=n,ui.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=ui.workingColorSpace){if(e=Cr(e,1),t=Sr(t,0,1),n=Sr(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=co(i,r,e+1/3),this.g=co(i,r,e),this.b=co(i,r,e-1/3)}return ui.colorSpaceToWorking(this,r),this}setStyle(e,t=rr){function n(t){t!==void 0&&parseFloat(t)<1&&K(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:K(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);K(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=rr){let n=ao[e.toLowerCase()];return n===void 0?K(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=di(e.r),this.g=di(e.g),this.b=di(e.b),this}copyLinearToSRGB(e){return this.r=fi(e.r),this.g=fi(e.g),this.b=fi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=rr){return ui.workingToColorSpace(lo.copy(this),e),Math.round(Sr(lo.r*255,0,255))*65536+Math.round(Sr(lo.g*255,0,255))*256+Math.round(Sr(lo.b*255,0,255))}getHexString(e=rr){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ui.workingColorSpace){ui.workingToColorSpace(lo.copy(this),t);let n=lo.r,r=lo.g,i=lo.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=ui.workingColorSpace){return ui.workingToColorSpace(lo.copy(this),t),e.r=lo.r,e.g=lo.g,e.b=lo.b,e}getStyle(e=rr){ui.workingToColorSpace(lo.copy(this),e);let t=lo.r,n=lo.g,r=lo.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(oo),this.setHSL(oo.h+e,oo.s+t,oo.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(oo),e.getHSL(so),oo.s===0&&(oo.h=so.h),so.s===0&&(so.h=oo.h);let n=wr(oo.h,so.h,t),r=wr(oo.s,so.s,t),i=wr(oo.l,so.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},lo=new X;X.NAMES=ao;var uo=class extends to{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new la,this.environmentIntensity=1,this.environmentRotation=new la,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},fo=new Y,po=new Y,mo=new Y,ho=new Y,go=new Y,_o=new Y,vo=new Y,yo=new Y,bo=new Y,xo=new Y,So=new xi,Co=new xi,wo=new xi,To=class e{constructor(e=new Y,t=new Y,n=new Y){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),fo.subVectors(e,t),r.cross(fo);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){fo.subVectors(r,t),po.subVectors(n,t),mo.subVectors(e,t);let a=fo.dot(fo),o=fo.dot(po),s=fo.dot(mo),c=po.dot(po),l=po.dot(mo),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,ho)!==null&&ho.x>=0&&ho.y>=0&&ho.x+ho.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,ho)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,ho.x),s.addScaledVector(a,ho.y),s.addScaledVector(o,ho.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return So.setScalar(0),Co.setScalar(0),wo.setScalar(0),So.fromBufferAttribute(e,t),Co.fromBufferAttribute(e,n),wo.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(So,i.x),a.addScaledVector(Co,i.y),a.addScaledVector(wo,i.z),a}static isFrontFacing(e,t,n,r){return fo.subVectors(n,t),po.subVectors(e,t),fo.cross(po).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return fo.subVectors(this.c,this.b),po.subVectors(this.a,this.b),fo.cross(po).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;go.subVectors(r,n),_o.subVectors(i,n),yo.subVectors(e,n);let s=go.dot(yo),c=_o.dot(yo);if(s<=0&&c<=0)return t.copy(n);bo.subVectors(e,r);let l=go.dot(bo),u=_o.dot(bo);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(go,a);xo.subVectors(e,i);let f=go.dot(xo),p=_o.dot(xo);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(_o,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return vo.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(vo,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(go,a).addScaledVector(_o,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Eo=class{constructor(e=new Y(1/0,1/0,1/0),t=new Y(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ts.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ts.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ts.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,ts):ts.fromBufferAttribute(r,t),ts.applyMatrix4(e.matrixWorld),this.expandByPoint(ts);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ns.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ns.copy(e.boundingBox)),ns.applyMatrix4(e.matrixWorld),this.union(ns)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,ts),ts.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ls),us.subVectors(this.max,ls),rs.subVectors(e.a,ls),is.subVectors(e.b,ls),as.subVectors(e.c,ls),!ms(ps,rs,is,as,us)))return!1;os.subVectors(is,rs),ss.subVectors(as,is),cs.subVectors(rs,as);let t=[0,-os.z,os.y,0,-ss.z,ss.y,0,-cs.z,cs.y,os.z,0,-os.x,ss.z,0,-ss.x,cs.z,0,-cs.x,-os.y,os.x,0,-ss.y,ss.x,0,-cs.y,cs.x,0];return ms(t,rs,is,as,us)?(ds.crossVectors(os,ss),t=[ds.x,ds.y,ds.z],ms(t,rs,is,as,us)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ts).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ts).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(es[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),es[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),es[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),es[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),es[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),es[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),es[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),es[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(es)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},es=[new Y,new Y,new Y,new Y,new Y,new Y,new Y,new Y],ts=new Y,ns=new Eo,rs=new Y,is=new Y,as=new Y,os=new Y,ss=new Y,cs=new Y,ls=new Y,us=new Y,ds=new Y,fs=new Y,ps=[1,0,0,0,1,0,0,0,1];function ms(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){fs.fromArray(e,a);let o=i.x*Math.abs(fs.x)+i.y*Math.abs(fs.y)+i.z*Math.abs(fs.z),s=t.dot(fs),c=n.dot(fs),l=r.dot(fs);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var hs=new Y,gs=new J,_s=0,vs=class extends gr{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:_s++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=cr,this.updateRanges=[],this.gpuType=we,this.version=0,this._normalizationScale=e===void 0?void 0:Er(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)gs.fromBufferAttribute(this,t),gs.applyMatrix3(e),this.setXY(t,gs.x,gs.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)hs.fromBufferAttribute(this,t),hs.applyMatrix3(e),this.setXYZ(t,hs.x,hs.y,hs.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)hs.fromBufferAttribute(this,t),hs.applyMatrix4(e),this.setXYZ(t,hs.x,hs.y,hs.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)hs.fromBufferAttribute(this,t),hs.applyNormalMatrix(e),this.setXYZ(t,hs.x,hs.y,hs.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)hs.fromBufferAttribute(this,t),hs.transformDirection(e),this.setXYZ(t,hs.x,hs.y,hs.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?ei(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ti(e,this.array):Math.round(e*t)}},ys=class extends vs{constructor(e,t,n){super(new Uint16Array(e),t,n)}},bs=class extends vs{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Z=class extends vs{constructor(e,t,n){super(new Float32Array(e),t,n)}},xs=new Eo,Ss=new Y,Cs=new Y,ws=class{constructor(e=new Y,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?xs.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ss.subVectors(e,this.center);let t=Ss.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Ss,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Cs.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ss.copy(e.center).add(Cs)),this.expandByPoint(Ss.copy(e.center).sub(Cs)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Ts=0,Es=new Ei,ec=new to,tc=new Y,nc=new Eo,rc=new Eo,ic=new Y,ac=new Y,oc=new Y,sc=class e extends gr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ts++}),this.uuid=xr(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?bs:ys)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new oi().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Es.makeRotationFromQuaternion(e),this.applyMatrix4(Es),this}rotateX(e){return Es.makeRotationX(e),this.applyMatrix4(Es),this}rotateY(e){return Es.makeRotationY(e),this.applyMatrix4(Es),this}rotateZ(e){return Es.makeRotationZ(e),this.applyMatrix4(Es),this}translate(e,t,n){return Es.makeTranslation(e,t,n),this.applyMatrix4(Es),this}scale(e,t,n){return Es.makeScale(e,t,n),this.applyMatrix4(Es),this}lookAt(e){return ec.lookAt(e),ec.updateMatrix(),this.applyMatrix4(ec.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(tc).negate(),this.translate(tc.x,tc.y,tc.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Z(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&K(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Eo);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)q(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new Y(-1/0,-1/0,-1/0),new Y(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];nc.setFromBufferAttribute(n),this.morphTargetsRelative?(ac.addVectors(this.boundingBox.min,nc.min),oc.addVectors(this.boundingBox.max,nc.max),this.boundingBox.expandByPoint(ac),this.boundingBox.expandByPoint(oc)):(this.boundingBox.expandByPoint(nc.min),this.boundingBox.expandByPoint(nc.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&q(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ws);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)q(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new Y,1/0);else if(e){let n=this.boundingSphere.center;if(nc.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];rc.setFromBufferAttribute(n),this.morphTargetsRelative?(ac.addVectors(nc.min,rc.min),oc.addVectors(nc.max,rc.max),nc.expandByPoint(ac),nc.expandByPoint(oc)):(nc.expandByPoint(rc.min),nc.expandByPoint(rc.max))}nc.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)ic.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(ic));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)ic.fromBufferAttribute(a,t),o&&(tc.fromBufferAttribute(e,t),ic.add(tc)),r=Math.max(r,n.distanceToSquared(ic))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&q(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){q(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new vs(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new Y,s[e]=new Y;let l=new Y,u=new Y,d=new Y,f=new J,p=new J,m=new J,h=new Y,g=new Y;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new Y,b=new Y,x=new Y,S=new Y;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new vs(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new Y,i=new Y,a=new Y,o=new Y,s=new Y,c=new Y,l=new Y,u=new Y;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)ic.fromBufferAttribute(e,t),ic.normalize(),e.setXYZ(t,ic.x,ic.y,ic.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new vs(a,r,i)}if(this.index===null)return K(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},cc=new Y,lc=new Y,uc=new oi,dc=class{constructor(e=new Y(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=cc.subVectors(n,t).cross(lc.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(cc),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||uc.getNormalMatrix(e),r=this.coplanarPoint(cc).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},fc=0,pc=class extends gr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:fc++}),this.uuid=xr(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new X(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=sr,this.stencilZFail=sr,this.stencilZPass=sr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){K(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?K(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new X().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new dc().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new J().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new J().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},mc=new Y,hc=new Y,gc=new Y,_c=new Y,vc=class{constructor(e=new Y,t=new Y(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,mc)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=mc.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(mc.copy(this.origin).addScaledVector(this.direction,t),mc.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){hc.copy(e).add(t).multiplyScalar(.5),gc.copy(t).sub(e).normalize(),_c.copy(this.origin).sub(hc);let i=e.distanceTo(t)*.5,a=-this.direction.dot(gc),o=_c.dot(this.direction),s=-_c.dot(gc),c=_c.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(hc).addScaledVector(gc,d),f}intersectSphere(e,t){if(e.radius<0)return null;mc.subVectors(e.center,this.origin);let n=mc.dot(this.direction),r=mc.dot(mc)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,mc)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,ee=T-P*D,te=E-F*D,L=O-P*A,R=k-F*A,ne=j-P*N,z=M-F*N,B=ne*R-z*L,re=ee*z-te*ne,ie=L*te-R*ee;if(r){if(B<0||re<0||ie<0)return null}else if((B<0||re<0||ie<0)&&(B>0||re>0||ie>0))return null;let ae=B+re+ie;if(ae===0)return null;let oe=I*(B*D+re*A+ie*N);return(ae>0?oe<0:oe>0)?null:this.at(oe/ae,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},yc=class extends pc{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new X(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new la,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},bc=new Ei,xc=new vc,Sc=new ws,Cc=new Y,wc=new Y,Tc=new Y,Ec=new Y,el=new Y,tl=new Y,nl=new Y,rl=new J,il=new J,al=new J,ol=new xi,sl=new xi,cl=new Y,ll=new Y,ul=class extends to{constructor(e=new sc,t=new yc){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){sl.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(ol.fromBufferAttribute(a[e],t),o?sl.addScaledVector(ol,r):sl.addScaledVector(ol.sub(n),r))}n.add(sl)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Sc.copy(n.boundingSphere),Sc.applyMatrix4(i),xc.copy(e.ray).recast(e.near),Sc.containsPoint(xc.origin)===!1&&(xc.intersectSphere(Sc,Cc)===null||xc.origin.distanceToSquared(Cc)>(e.far-e.near)**2)||(bc.copy(i).invert(),xc.copy(e.ray).applyMatrix4(bc),(n.boundingBox===null||xc.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,xc)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=dl(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=dl(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=dl(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=dl(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function dl(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,wc),e.getVertexAttribute(`position`,c,Tc),e.getVertexAttribute(`position`,l,Ec);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;ll.copy(s),ll.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(ll);return c<n.near||c>n.far?null:{distance:c,point:ll.clone(),object:e}}(e,t,n,r,wc,Tc,Ec,cl);if(u){let t=new Y;To.getBarycoord(cl,wc,Tc,Ec,t),i&&(e.getVertexAttribute(`uv`,s,rl),e.getVertexAttribute(`uv`,c,il),e.getVertexAttribute(`uv`,l,al),u.uv=new J().addScaledVector(rl,t.x).addScaledVector(il,t.y).addScaledVector(al,t.z)),a&&(e.getVertexAttribute(`uv1`,s,rl),e.getVertexAttribute(`uv1`,c,il),e.getVertexAttribute(`uv1`,l,al),u.uv1=new J().addScaledVector(rl,t.x).addScaledVector(il,t.y).addScaledVector(al,t.z)),o&&(e.getVertexAttribute(`normal`,s,el),e.getVertexAttribute(`normal`,c,tl),e.getVertexAttribute(`normal`,l,nl),u.normal=new Y().addScaledVector(el,t.x).addScaledVector(tl,t.y).addScaledVector(nl,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new Y,materialIndex:0};To.getNormal(wc,Tc,Ec,n.normal),u.face=n,u.barycoord=t}return u}var fl=class extends bi{constructor(e=null,t=1,n=1,r,i,a,o,s,c=pe,l=pe,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},pl=class extends vs{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ml=new Ei,hl=new Ei,gl=[],_l=new Eo,vl=new Ei,yl=new ul,bl=new ws,xl=class extends ul{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new pl(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,vl)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Eo),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ml),_l.copy(e.boundingBox).applyMatrix4(ml),this.boundingBox.union(_l)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ws),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ml),bl.copy(e.boundingSphere).applyMatrix4(ml),this.boundingSphere.union(bl)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(yl.geometry=this.geometry,yl.material=this.material,yl.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),bl.copy(this.boundingSphere),bl.applyMatrix4(n),e.ray.intersectsSphere(bl)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ml),hl.multiplyMatrices(n,ml),yl.matrixWorld=hl,yl.raycast(e,gl);for(let e=0,n=gl.length;e<n;e++){let n=gl[e];n.instanceId=i,n.object=this,t.push(n)}gl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new pl(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new fl(new Float32Array(r*this.count),r,this.count,st,we));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Sl=new ws,Cl=new J(.5,.5),wl=new Y,Tl=class{constructor(e=new dc,t=new dc,n=new dc,r=new dc,i=new dc,a=new dc){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=lr,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Sl.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Sl.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Sl)}intersectsSprite(e){return Sl.center.set(0,0,0),Sl.radius=.7071067811865476+Cl.distanceTo(e.center),Sl.applyMatrix4(e.matrixWorld),this.intersectsSphere(Sl)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(wl.x=r.normal.x>0?e.max.x:e.min.x,wl.y=r.normal.y>0?e.max.y:e.min.y,wl.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(wl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},El=new Ei,eu=class e{constructor(){this.coordinateSystem=lr,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];El.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Tl),n[e].setFromProjectionMatrix(El,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Tl),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},tu=class extends bi{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},nu=class extends bi{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ru=class extends bi{constructor(e,t,n=Ce,r,i,a,o=pe,s=pe,c,l=at,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new gi(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},iu=class extends ru{constructor(e,t=Ce,n=301,r,i,a=pe,o=pe,s,c=at){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},au=class extends bi{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ou=class e extends sc{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Z(c,3)),this.setAttribute(`normal`,new Z(l,3)),this.setAttribute(`uv`,new Z(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new Y;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},su=class e extends sc{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new Y,g=new Y;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=-.5/r:_===p&&(C=.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new Z(o,3)),this.setAttribute(`normal`,new Z(s,3)),this.setAttribute(`uv`,new Z(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},cu=class e extends sc{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new Y,l=new J;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new Z(a,3)),this.setAttribute(`normal`,new Z(o,3)),this.setAttribute(`uv`,new Z(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},lu=class e extends sc{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new Y,_=new Y,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new Z(u,3)),this.setAttribute(`normal`,new Z(d,3)),this.setAttribute(`uv`,new Z(f,2));function _(n){let i=p,a=new J,m=new Y,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},uu=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){K(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new J:new Y);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new Y,r=[],i=[],a=[],o=new Y,s=new Ei;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new Y)}i[0]=new Y,a[0]=new Y;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(Sr(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(Sr(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},du=class extends uu{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new J){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},n=class extends du{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function r(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var mu=new Y,hu=new Y,gu=new r,_u=new r,vu=new r,yu=class extends uu{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new Y){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(hu.subVectors(n[0],n[1]).add(n[0]),s=hu);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(mu.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=mu),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),gu.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),_u.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),vu.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(gu.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),_u.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),vu.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(gu.calc(o),_u.calc(o),vu.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new Y().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function bu(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function xu(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function Su(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var Cu=class extends uu{constructor(e=new J,t=new J,n=new J,r=new J){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new J){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(Su(e,n.x,r.x,i.x,a.x),Su(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},wu=class extends uu{constructor(e=new Y,t=new Y,n=new Y,r=new Y){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new Y){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(Su(e,n.x,r.x,i.x,a.x),Su(e,n.y,r.y,i.y,a.y),Su(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Tu=class extends uu{constructor(e=new J,t=new J){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new J){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new J){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Eu=class extends uu{constructor(e=new Y,t=new Y){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new Y){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Y){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ed=class extends uu{constructor(e=new J,t=new J,n=new J){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new J){let n=this.v0,r=this.v1,i=this.v2;return t.set(xu(e,n.x,r.x,i.x),xu(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},td=class extends uu{constructor(e=new Y,t=new Y,n=new Y){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Y){let n=this.v0,r=this.v1,i=this.v2;return t.set(xu(e,n.x,r.x,i.x),xu(e,n.y,r.y,i.y),xu(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},nd=class extends uu{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new J){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(bu(a,o.x,s.x,c.x,l.x),bu(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new J().fromArray(n))}return this}},rd=Object.freeze({__proto__:null,ArcCurve:n,CatmullRomCurve3:yu,CubicBezierCurve:Cu,CubicBezierCurve3:wu,EllipseCurve:du,LineCurve:Tu,LineCurve3:Eu,QuadraticBezierCurve:ed,QuadraticBezierCurve3:td,SplineCurve:nd}),id=class extends uu{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new rd[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new rd[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},ad=class extends id{constructor(e){super(),this.type=`Path`,this.currentPoint=new J,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Tu(this.currentPoint.clone(),new J(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new ed(this.currentPoint.clone(),new J(e,t),new J(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new Cu(this.currentPoint.clone(),new J(e,t),new J(n,r),new J(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new nd([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new du(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},od=class extends ad{constructor(e){super(e),this.uuid=xr(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new ad().fromJSON(n))}return this}};function sd(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=cd(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=function(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=cd(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(yd(o))}i.sort(hd);for(let e=0;e<i.length;e++)n=gd(i[e],n);return n}(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return ud(a,o,n,s,c,l,0),o}function cd(e,t,n,r,i){let a;if(i===function(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=rf(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=rf(i/r|0,e[i],e[i+1],a);return a&&wd(a,a.next)&&(af(a),a=a.next),a}function ld(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(wd(n,n.next)||Cd(n.prev,n,n.next)===0)){if(af(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function ud(e,t,n,r,i,a,o){if(!e)return;!o&&a&&function(e,t,n,r){let i=e;do i.z===0&&(i.z=vd(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,function(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}(i)}(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?fd(e,r,i,a):dd(e))t.push(c.i,e.i,l.i),af(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=pd(ld(e),t),ud(e,t,n,r,i,a,2)):o===2&&md(e,t,n,r,i,a):ud(ld(e),t,n,r,i,a,1);break}}}function dd(e){let t=e.prev,n=e.next;if(Cd(t,e,n)>=0)return!1;let r=t.x,i=e.x,a=n.x,o=t.y,s=e.y,c=n.y,l=Math.min(r,i,a),u=Math.min(o,s,c),d=Math.max(r,i,a),f=Math.max(o,s,c),p=n.next;for(;p!==t;){if(p.x>=l&&p.x<=d&&p.y>=u&&p.y<=f&&xd(r,o,i,s,a,c,p.x,p.y)&&Cd(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function fd(e,t,n,r){let i=e.prev,a=e.next;if(Cd(i,e,a)>=0)return!1;let o=i.x,s=e.x,c=a.x,l=i.y,u=e.y,d=a.y,f=Math.min(o,s,c),p=Math.min(l,u,d),m=Math.max(o,s,c),h=Math.max(l,u,d),g=vd(f,p,t,n,r),_=vd(m,h,t,n,r),v=e.prevZ,y=e.nextZ;for(;v&&v.z>=g&&y&&y.z<=_;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&xd(o,l,s,u,c,d,v.x,v.y)&&Cd(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&xd(o,l,s,u,c,d,y.x,y.y)&&Cd(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&xd(o,l,s,u,c,d,v.x,v.y)&&Cd(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=_;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&xd(o,l,s,u,c,d,y.x,y.y)&&Cd(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function pd(e,t){let n=e;do{let r=n.prev,i=n.next.next;!wd(r,i)&&Td(r,n,n.next,i)&&tf(r,i)&&tf(i,r)&&(t.push(r.i,n.i,i.i),af(n),af(n.next),n=e=i),n=n.next}while(n!==e);return ld(n)}function md(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&Sd(o,e)){let s=nf(o,e);o=ld(o,o.next),s=ld(s,s.next),ud(o,t,n,r,i,a,0),ud(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function hd(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function gd(e,t){let n=function(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(wd(e,n))return n;do{if(wd(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&bd(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);tf(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&_d(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}(e,t);if(!n)return t;let r=nf(n,e);return ld(r,r.next),ld(n,n.next)}function _d(e,t){return Cd(e.prev,e,t.prev)<0&&Cd(t.next,e,e.next)<0}function vd(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function yd(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function bd(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function xd(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&bd(e,t,n,r,i,a,o,s)}function Sd(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!function(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&Td(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}(e,t)&&(tf(e,t)&&tf(t,e)&&function(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}(e,t)&&(Cd(e.prev,e,t.prev)||Cd(e,t.prev,t))||wd(e,t)&&Cd(e.prev,e,e.next)>0&&Cd(t.prev,t,t.next)>0)}function Cd(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function wd(e,t){return e.x===t.x&&e.y===t.y}function Td(e,t,n,r){let i=ef(Cd(e,t,n)),a=ef(Cd(e,t,r)),o=ef(Cd(n,r,e)),s=ef(Cd(n,r,t));return!!(i!==a&&o!==s||i===0&&Ed(e,n,t)||a===0&&Ed(e,r,t)||o===0&&Ed(n,e,r)||s===0&&Ed(n,t,r))}function Ed(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function ef(e){return e>0?1:e<0?-1:0}function tf(e,t){return Cd(e.prev,e,e.next)<0?Cd(e,t,e.next)>=0&&Cd(e,e.prev,t)>=0:Cd(e,t,e.prev)<0||Cd(e,e.next,t)<0}function nf(e,t){let n=of(e.i,e.x,e.y),r=of(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function rf(e,t,n,r){let i=of(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function af(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function of(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}var sf=class{static triangulate(e,t,n=2){return sd(e,t,n)}},cf=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];lf(e),uf(n,e);let a=e.length;t.forEach(lf);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,uf(n,t[e]);let o=sf.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function lf(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function uf(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var df=class e extends sc{constructor(e=new od([new J(.5,.5),new J(-.5,.5),new J(-.5,-.5),new J(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new Z(r,3)),this.setAttribute(`uv`,new Z(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?ff:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new Y,b=new Y,x=new Y}l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;cf.isClockWise(C)||(C=C.reverse());for(let e=0,t=w.length;e<t;e++){let t=w[e];cf.isClockWise(t)&&(w[e]=t.reverse())}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||q(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new J(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new J(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let M=[],N,P=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];N=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),N[e]=A(t[e],t[r],t[i]);M.push(N),P=P.concat(N)}let F;if(p===0)F=cf.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);L(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];N=M[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],N[e],a);L(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}F=cf.triangulateShape(e,t)}let I=F.length,ee=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],P[e],ee):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),L(x.x,x.y,x.z)):L(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],P[t],ee):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),L(x.x,x.y,x.z)):L(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);L(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];N=M[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],N[e],r);_?L(i.x,i.y+g[s-1].y,g[s-1].x+n):L(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<I;e++){let n=F[e];R(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<I;e++){let n=F[e];R(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<I;e++){let t=F[e];R(t[2],t[1],t[0])}for(let e=0;e<I;e++){let t=F[e];R(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;te(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];te(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function te(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);ne(t+r+n,t+i+n,t+i+a,t+r+a)}}}function L(e,t,n){a.push(e),a.push(t),a.push(n)}function R(e,t,i){z(e),z(t),z(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);B(o[0]),B(o[1]),B(o[2])}function ne(e,t,i,a){z(e),z(t),z(a),z(t),z(i),z(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);B(s[0]),B(s[1]),B(s[3]),B(s[1]),B(s[2]),B(s[3])}function z(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function B(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new rd[i.type]().fromJSON(i)),new e(r,t.options)}},ff={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new J(a,o),new J(s,c),new J(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new J(o,1-c),new J(l,1-d),new J(f,1-m),new J(h,1-_)]:[new J(s,1-c),new J(u,1-d),new J(p,1-m),new J(g,1-_)]}},pf=class e extends sc{constructor(e=[new J(0,-.5),new J(.5,0),new J(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=Sr(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new Y,d=new J,f=new Y,p=new Y,m=new Y,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r+e.length,o=r+e.length+1,s=r+1;i.push(r,a,s),i.push(o,s,a)}this.setIndex(i),this.setAttribute(`position`,new Z(a,3)),this.setAttribute(`uv`,new Z(o,2)),this.setAttribute(`normal`,new Z(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},mf=class e extends sc{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Z(p,3)),this.setAttribute(`normal`,new Z(m,3)),this.setAttribute(`uv`,new Z(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},hf=class e extends sc{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new Y,p=new J;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r+n+1,a=r+n+2,s=r+1;o.push(r,i,s),o.push(i,a,s)}}this.setIndex(o),this.setAttribute(`position`,new Z(s,3)),this.setAttribute(`normal`,new Z(c,3)),this.setAttribute(`uv`,new Z(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},gf=class e extends sc{constructor(e=new od([new J(0,.5),new J(-.5,-.5),new J(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new Z(r,3)),this.setAttribute(`normal`,new Z(i,3)),this.setAttribute(`uv`,new Z(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;cf.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];cf.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=cf.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}},_f=class e extends sc{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new Y,d=new Y,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Z(p,3)),this.setAttribute(`normal`,new Z(m,3)),this.setAttribute(`uv`,new Z(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},vf=class e extends sc{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new Y,f=new Y,p=new Y;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new Z(c,3)),this.setAttribute(`normal`,new Z(l,3)),this.setAttribute(`uv`,new Z(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},yf=class e extends sc{constructor(e=new td(new Y(-1,-1,0),new Y(-1,1,0),new Y(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new Y,s=new Y,c=new J,l=new Y,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),function(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}()})(),this.setIndex(p),this.setAttribute(`position`,new Z(u,3)),this.setAttribute(`normal`,new Z(d,3)),this.setAttribute(`uv`,new Z(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new rd[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},bf=class extends pc{constructor(e){super(),this.isShadowMaterial=!0,this.type=`ShadowMaterial`,this.color=new X(0),this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.fog=e.fog,this}};function xf(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(Cf(i))i.isRenderTargetTexture?(K(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(Cf(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Sf(e){let t={};for(let n=0;n<e.length;n++){let r=xf(e[n]);for(let e in r)t[e]=r[e]}return t}function Cf(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function wf(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ui.workingColorSpace}var Tf={clone:xf,merge:Sf},Ef=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ep=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,tp=class extends pc{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ef,this.fragmentShader=ep,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=xf(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new X().setHex(r.value);break;case`v2`:this.uniforms[n].value=new J().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new Y().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new xi().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new oi().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Ei().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},np=class extends tp{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},rp=class extends pc{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new X(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new X(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new la,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ip=class extends rp{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new J(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new X(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new X(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new X(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return Sr(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return mr(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){mr(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},ap=class extends pc{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=nr,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},op=class extends pc{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function sp(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function cp(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var lp=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},up=class extends lp{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:En,endingEnd:En}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case er:i=e,o=2*t-n;break;case tr:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case er:a=e,s=2*n-t;break;case tr:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},dp=class extends lp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},fp=class extends lp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},pp=class extends lp{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=gp(n,t,g,y,r);i[p]=mp(x,o,_,b,m)}return i}};function mp(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function hp(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function gp(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=mp(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=hp(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var _p=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=sp(t,this.TimeBufferType),this.values=sp(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:sp(e.times,Array),values:sp(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),cp(e.settings)&&(n.settings={inTangents:sp(e.settings.inTangents,Array),outTangents:sp(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new fp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new dp(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new up(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new pp(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Sn:t=this.InterpolantFactoryMethodDiscrete;break;case Cn:t=this.InterpolantFactoryMethodLinear;break;case wn:t=this.InterpolantFactoryMethodSmooth;break;case Tn:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return K(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Sn;case this.InterpolantFactoryMethodLinear:return Cn;case this.InterpolantFactoryMethodSmooth:return wn;case this.InterpolantFactoryMethodBezier:return Tn}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;cp(this.settings)&&(vp(this.settings.inTangents,e),vp(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;cp(this.settings)&&(yp(this.settings.inTangents,e),yp(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(q(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(q(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){q(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){q(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){q(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===wn,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,cp(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function vp(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function yp(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}_p.prototype.ValueTypeName=``,_p.prototype.TimeBufferType=Float32Array,_p.prototype.ValueBufferType=Float32Array,_p.prototype.DefaultInterpolation=Cn;var bp=class extends _p{constructor(e,t,n){super(e,t,n)}};bp.prototype.ValueTypeName=`bool`,bp.prototype.ValueBufferType=Array,bp.prototype.DefaultInterpolation=Sn,bp.prototype.InterpolantFactoryMethodLinear=void 0,bp.prototype.InterpolantFactoryMethodSmooth=void 0;var xp=class extends _p{constructor(e,t,n,r){super(e,t,n,r)}};xp.prototype.ValueTypeName=`color`;var Sp=class extends _p{constructor(e,t,n,r){super(e,t,n,r)}};Sp.prototype.ValueTypeName=`number`;var Cp=class extends lp{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)ri.slerpFlat(i,0,a,c-o,a,c,s);return i}},wp=class extends _p{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Cp(this.times,this.values,this.getValueSize(),e)}};wp.prototype.ValueTypeName=`quaternion`,wp.prototype.InterpolantFactoryMethodSmooth=void 0;var Tp=class extends _p{constructor(e,t,n){super(e,t,n)}};Tp.prototype.ValueTypeName=`string`,Tp.prototype.ValueBufferType=Array,Tp.prototype.DefaultInterpolation=Sn,Tp.prototype.InterpolantFactoryMethodLinear=void 0,Tp.prototype.InterpolantFactoryMethodSmooth=void 0;var Ep=class extends _p{constructor(e,t,n,r){super(e,t,n,r)}};Ep.prototype.ValueTypeName=`vector`;var em=class extends to{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new X(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},tm=new Ei,nm=new Y,rm=new Y,im=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new J(512,512),this.mapType=ye,this.map=null,this.mapPass=null,this.matrix=new Ei,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Tl,this._frameExtents=new J(1,1),this._viewportCount=1,this._viewports=[new xi(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;nm.setFromMatrixPosition(e.matrixWorld),t.position.copy(nm),rm.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(rm),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){tm.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(tm,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(tm)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},am=new Y,om=new ri,sm=new Y,cm=class extends to{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Ei,this.projectionMatrix=new Ei,this.projectionMatrixInverse=new Ei,this.coordinateSystem=lr,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(am,om,sm),sm.x===1&&sm.y===1&&sm.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(am,om,sm.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(am,om,sm),sm.x===1&&sm.y===1&&sm.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(am,om,sm.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},lm=new Y,um=new J,dm=new J,fm=class extends cm{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=br*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(yr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return br*2*Math.atan(Math.tan(yr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){lm.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(lm.x,lm.y).multiplyScalar(-e/lm.z),lm.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(lm.x,lm.y).multiplyScalar(-e/lm.z)}getViewSize(e,t){return this.getViewBounds(e,um,dm),t.subVectors(dm,um)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(yr*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},pm=class extends im{constructor(){super(new fm(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=br*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},mm=class extends em{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(to.DEFAULT_UP),this.updateMatrix(),this.target=new to,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new pm}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},hm=class extends im{constructor(){super(new fm(90,1,.5,500)),this.isPointLightShadow=!0}},gm=class extends em{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new hm}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},_m=class extends cm{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},vm=-90,ym=1,bm=class extends to{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new fm(vm,ym,e,t);r.layers=this.layers,this.add(r);let i=new fm(vm,ym,e,t);i.layers=this.layers,this.add(i);let a=new fm(vm,ym,e,t);a.layers=this.layers,this.add(a);let o=new fm(vm,ym,e,t);o.layers=this.layers,this.add(o);let s=new fm(vm,ym,e,t);s.layers=this.layers,this.add(s);let c=new fm(vm,ym,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},xm=class extends fm{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Sm=RegExp(`[\\[\\]\\.:\\/]`,`g`),Cm=`[^\\[\\]\\.:\\/]`,wm=`((?:WC+[\\/:])*)`.replace(`WC`,Cm),Tm=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Cm),Em=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Cm),eh=RegExp(`^`+wm+`([^\\[\\]:\\/]+)?`+Tm+Em+`$`),th=[`material`,`materials`,`bones`,`map`],nh=[`__proto__`,`constructor`,`prototype`],rh=class{constructor(e,t,n){let r=n||ih.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},ih=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Sm,``)}static parseTrackName(e){let t=eh.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);th.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){K(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(nh.includes(r)||nh.includes(n.objectIndex)||nh.includes(i)||nh.includes(a)){q(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){q(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){q(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){q(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){q(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){q(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){q(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){q(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){q(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){q(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){q(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){q(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ih.Composite=rh,ih.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},ih.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},ih.prototype.GetterByBindingType=[ih.prototype._getValue_direct,ih.prototype._getValue_array,ih.prototype._getValue_arrayElement,ih.prototype._getValue_toArray],ih.prototype.SetterByBindingTypeAndVersioning=[[ih.prototype._setValue_direct,ih.prototype._setValue_direct_setNeedsUpdate,ih.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ih.prototype._setValue_array,ih.prototype._setValue_array_setNeedsUpdate,ih.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ih.prototype._setValue_arrayElement,ih.prototype._setValue_arrayElement_setNeedsUpdate,ih.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ih.prototype._setValue_fromArray,ih.prototype._setValue_fromArray_setNeedsUpdate,ih.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ah=new Ei,oh=class{constructor(e,t,n=0,r=1/0){this.ray=new vc(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new ua,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):q(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return ah.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ah),this}intersectObject(e,t=!0,n=[]){return ch(e,this,n,t),n.sort(sh),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)ch(e[r],this,n,t);return n.sort(sh),n}};function sh(e,t){return e.distance-t.distance}function ch(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)ch(r[e],t,n,!0)}}function lh(e,t,n,r){let i=function(e){switch(e){case ye:case U:return{byteLength:1,components:1};case xe:case be:case Te:return{byteLength:2,components:1};case Ee:case et:return{byteLength:2,components:4};case Ce:case Se:case we:return{byteLength:4,components:1};case W:case nt:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case G:return e*t;case st:case ct:return e*t/i.components*i.byteLength;case lt:case ut:return e*t*2/i.components*i.byteLength;case rt:return e*t*3/i.components*i.byteLength;case it:case dt:return e*t*4/i.components*i.byteLength;case ft:case pt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case mt:case ht:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case _t:case yt:return Math.max(e,16)*Math.max(t,8)/4;case gt:case vt:return Math.max(e,8)*Math.max(t,8)/2;case bt:case xt:case Ct:case wt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case St:case Tt:case Et:case en:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case tn:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case nn:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case rn:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case an:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case on:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case sn:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case cn:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case ln:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case un:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case dn:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case fn:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case pn:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case mn:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case hn:case gn:case _n:return Math.ceil(e/4)*Math.ceil(t/4)*16;case vn:case yn:return Math.ceil(e/4)*Math.ceil(t/4)*8;case bn:case xn:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}}),typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?K(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function uh(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function dh(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var fh={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},ph=class extends Ci{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new tu(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new ou(5,5,5),i=new tp({name:`CubemapFromEquirect`,uniforms:xf(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new ul(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=ge),new bm(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},mh=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new bm(1,10,null),this._boxMesh=new ul(new ou(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=vh(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=_h(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=vh(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_h(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function hh(e,t,n){return new ph(e,{minFilter:ve,generateMipmaps:t,type:Te,colorSpace:ir,depthBuffer:n})}function gh(e,t,n){return new tp({name:e,uniforms:t,vertexShader:fh.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function _h(e){return gh(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function vh(e){return gh(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var yh=256,bh=256,xh=512,Sh=class{constructor(e){this._cubeMapGenerator=new mh(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(Tr(6/i),16),yh),o=Math.min(2*a,bh),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=hh(a,!1,!1),n.texture.minFilter=ge);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=gh(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(Tr(n),bh),xh);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=hh(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},Q={common:{diffuse:{value:new X(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new oi},alphaMap:{value:null},alphaMapTransform:{value:new oi},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new oi}},envmap:{envMap:{value:null},envMapRotation:{value:new oi},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new oi}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new oi}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new oi},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new oi},normalScale:{value:new J(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new oi},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new oi}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new oi}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new oi}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new X(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new X(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new oi},alphaTest:{value:0},uvTransform:{value:new oi}},sprite:{diffuse:{value:new X(0xffffff)},opacity:{value:1},center:{value:new J(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new oi},alphaMap:{value:null},alphaMapTransform:{value:new oi},alphaTest:{value:0}}},Ch={basic:{uniforms:Sf([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.fog]),vertexShader:fh.meshbasic_vert,fragmentShader:fh.meshbasic_frag},lambert:{uniforms:Sf([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new X(0)},envMapIntensity:{value:1}}]),vertexShader:fh.meshlambert_vert,fragmentShader:fh.meshlambert_frag},phong:{uniforms:Sf([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new X(0)},specular:{value:new X(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:fh.meshphong_vert,fragmentShader:fh.meshphong_frag},standard:{uniforms:Sf([Q.common,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.roughnessmap,Q.metalnessmap,Q.fog,Q.lights,{emissive:{value:new X(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:fh.meshphysical_vert,fragmentShader:fh.meshphysical_frag},toon:{uniforms:Sf([Q.common,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.gradientmap,Q.fog,Q.lights,{emissive:{value:new X(0)}}]),vertexShader:fh.meshtoon_vert,fragmentShader:fh.meshtoon_frag},matcap:{uniforms:Sf([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,{matcap:{value:null}}]),vertexShader:fh.meshmatcap_vert,fragmentShader:fh.meshmatcap_frag},points:{uniforms:Sf([Q.points,Q.fog]),vertexShader:fh.points_vert,fragmentShader:fh.points_frag},dashed:{uniforms:Sf([Q.common,Q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:fh.linedashed_vert,fragmentShader:fh.linedashed_frag},depth:{uniforms:Sf([Q.common,Q.displacementmap]),vertexShader:fh.depth_vert,fragmentShader:fh.depth_frag},normal:{uniforms:Sf([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,{opacity:{value:1}}]),vertexShader:fh.meshnormal_vert,fragmentShader:fh.meshnormal_frag},sprite:{uniforms:Sf([Q.sprite,Q.fog]),vertexShader:fh.sprite_vert,fragmentShader:fh.sprite_frag},background:{uniforms:{uvTransform:{value:new oi},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:fh.background_vert,fragmentShader:fh.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new oi}},vertexShader:fh.backgroundCube_vert,fragmentShader:fh.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:fh.cube_vert,fragmentShader:fh.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:fh.equirect_vert,fragmentShader:fh.equirect_frag},distance:{uniforms:Sf([Q.common,Q.displacementmap,{referencePosition:{value:new Y},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:fh.distance_vert,fragmentShader:fh.distance_frag},shadow:{uniforms:Sf([Q.lights,Q.fog,{color:{value:new X(0)},opacity:{value:1}}]),vertexShader:fh.shadow_vert,fragmentShader:fh.shadow_frag}};Ch.physical={uniforms:Sf([Ch.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new oi},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new oi},clearcoatNormalScale:{value:new J(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new oi},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new oi},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new oi},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new oi},sheen:{value:0},sheenColor:{value:new X(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new oi},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new oi},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new oi},transmissionSamplerSize:{value:new J},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new oi},attenuationDistance:{value:0},attenuationColor:{value:new X(0)},specularColor:{value:new X(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new oi},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new oi},anisotropyVector:{value:new J},anisotropyMap:{value:null},anisotropyMapTransform:{value:new oi}}]),vertexShader:fh.meshphysical_vert,fragmentShader:fh.meshphysical_frag};var wh={r:0,b:0,g:0},Th=new Ei,Eh=new oi;Eh.set(-1,0,0,0,1,0,0,0,1);function eg(e,t,n,r,i,a){let o=new X(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new Sh(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(wh,wf(e)),n.buffers.color.setClear(wh.r,wh.g,wh.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new ul(new ou(1,1,1),new tp({name:`BackgroundCubeMaterial`,uniforms:xf(Ch.backgroundCube.uniforms),vertexShader:Ch.backgroundCube.vertexShader,fragmentShader:Ch.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Th.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Eh),l.material.toneMapped=ui.getTransfer(i.colorSpace)!==or,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new ul(new mf(2,2),new tp({name:`BackgroundMaterial`,uniforms:xf(Ch.background.uniforms),vertexShader:Ch.background.vertexShader,fragmentShader:Ch.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=ui.getTransfer(i.colorSpace)!==or,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function tg(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function ng(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function rg(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(K(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&K(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&K(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function ig(e){let t=this,n=null,r=0,i=!1,a=!1,o=new dc,s=new oi,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var ag=256,og=3,sg=20,cg=256,lg=16,ug=3,dg=new Y,fg=new X,pg=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new mh(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=dg}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(fg));let h=new bm(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(ag,Tr(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?ag:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=hh(e,!1,!1),n=Math.log2(e)-og;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=hh(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=gh(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${cg}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=gh(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:lg}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/lg);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-ug)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(cg*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=gh(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${sg}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function mg(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new pg(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new pg(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new ph(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function hg(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&mr(`WebGLRenderer: `+e+` extension not supported.`),t}}}function gg(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?bs:ys)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function _g(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function vg(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:q(`WebGLInfo: Unknown draw mode:`,r)}}}}function yg(e,t,n){let r=new WeakMap,i=new xi;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new wi(h,p,m,u);g.type=we,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new J(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function bg(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var xg={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Sg(e,t,n,r,i,a){let o=new Ci(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new sc;u.setAttribute(`position`,new Z([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Z([0,2,0,0,2,0],2));let d=new np({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new ul(u,d),p=new _m(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new Ci(t,n,{type:Te,depthBuffer:!1,stencilBuffer:!1}),c=new Ci(t,n,{type:Te,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new ru(t,n),a===!0&&(l.format=ot,l.type=tt)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},ui.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=xg[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var Cg=new bi,wg=new ru(1,1),Tg=new iu(1),Eg=new wi,e_=new t,t_=new tu,n_=[],r_=[],i_=new Float32Array(16),a_=new Float32Array(9),o_=new Float32Array(4);function s_(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=n_[i];if(a===void 0&&(a=new Float32Array(i),n_[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function c_(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function l_(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function u_(e,t){let n=r_[t];n===void 0&&(n=new Int32Array(t),r_[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function d_(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function f_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(c_(n,t))return;e.uniform2fv(this.addr,t),l_(n,t)}}function p_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(c_(n,t))return;e.uniform3fv(this.addr,t),l_(n,t)}}function m_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(c_(n,t))return;e.uniform4fv(this.addr,t),l_(n,t)}}function h_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(c_(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),l_(n,t)}else{if(c_(n,r))return;o_.set(r),e.uniformMatrix2fv(this.addr,!1,o_),l_(n,r)}}function g_(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(c_(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),l_(n,t)}else{if(c_(n,r))return;a_.set(r),e.uniformMatrix3fv(this.addr,!1,a_),l_(n,r)}}function __(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(c_(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),l_(n,t)}else{if(c_(n,r))return;i_.set(r),e.uniformMatrix4fv(this.addr,!1,i_),l_(n,r)}}function v_(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function y_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(c_(n,t))return;e.uniform2iv(this.addr,t),l_(n,t)}}function b_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(c_(n,t))return;e.uniform3iv(this.addr,t),l_(n,t)}}function x_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(c_(n,t))return;e.uniform4iv(this.addr,t),l_(n,t)}}function S_(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function C_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(c_(n,t))return;e.uniform2uiv(this.addr,t),l_(n,t)}}function w_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(c_(n,t))return;e.uniform3uiv(this.addr,t),l_(n,t)}}function T_(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(c_(n,t))return;e.uniform4uiv(this.addr,t),l_(n,t)}}function E_(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function e1(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?E_(wg):Cg,n.setTexture2D(t||a,i)}function t1(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||e_,i)}function n1(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?E_(Tg):t_,n.setTextureCube(t||a,i)}function r1(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Eg,i)}function i1(e,t){e.uniform1fv(this.addr,t)}function a1(e,t){let n=s_(t,this.size,2);e.uniform2fv(this.addr,n)}function o1(e,t){let n=s_(t,this.size,3);e.uniform3fv(this.addr,n)}function s1(e,t){let n=s_(t,this.size,4);e.uniform4fv(this.addr,n)}function c1(e,t){let n=s_(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function l1(e,t){let n=s_(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function u1(e,t){let n=s_(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function d1(e,t){e.uniform1iv(this.addr,t)}function f1(e,t){e.uniform2iv(this.addr,t)}function p1(e,t){e.uniform3iv(this.addr,t)}function m1(e,t){e.uniform4iv(this.addr,t)}function h1(e,t){e.uniform1uiv(this.addr,t)}function g1(e,t){e.uniform2uiv(this.addr,t)}function _1(e,t){e.uniform3uiv(this.addr,t)}function v1(e,t){e.uniform4uiv(this.addr,t)}function y1(e,t,n){let r=this.cache,i=t.length,a=u_(n,i),o;c_(r,a)||(e.uniform1iv(this.addr,a),l_(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?E_(wg):Cg;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function b1(e,t,n){let r=this.cache,i=t.length,a=u_(n,i);c_(r,a)||(e.uniform1iv(this.addr,a),l_(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||e_,a[e])}function x1(e,t,n){let r=this.cache,i=t.length,a=u_(n,i),o;c_(r,a)||(e.uniform1iv(this.addr,a),l_(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?E_(Tg):t_;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function S1(e,t,n){let r=this.cache,i=t.length,a=u_(n,i);c_(r,a)||(e.uniform1iv(this.addr,a),l_(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Eg,a[e])}var C1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return d_;case 35664:return f_;case 35665:return p_;case 35666:return m_;case 35674:return h_;case 35675:return g_;case 35676:return __;case 5124:case 35670:return v_;case 35667:case 35671:return y_;case 35668:case 35672:return b_;case 35669:case 35673:return x_;case 5125:return S_;case 36294:return C_;case 36295:return w_;case 36296:return T_;case 35678:case 36198:case 36298:case 36306:case 35682:return e1;case 35679:case 36299:case 36307:return t1;case 35680:case 36300:case 36308:case 36293:return n1;case 36289:case 36303:case 36311:case 36292:return r1}}(t.type)}},w1=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return i1;case 35664:return a1;case 35665:return o1;case 35666:return s1;case 35674:return c1;case 35675:return l1;case 35676:return u1;case 5124:case 35670:return d1;case 35667:case 35671:return f1;case 35668:case 35672:return p1;case 35669:case 35673:return m1;case 5125:return h1;case 36294:return g1;case 36295:return _1;case 36296:return v1;case 35678:case 36198:case 36298:case 36306:case 35682:return y1;case 35679:case 36299:case 36307:return b1;case 35680:case 36300:case 36308:case 36293:return x1;case 36289:case 36303:case 36311:case 36292:return S1}}(t.type)}},T1=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},E1=/(\w+)(\])?(\[|\.)?/g;function e0(e,t){e.seq.push(t),e.map[t.id]=t}function t0(e,t,n){let r=e.name,i=r.length;for(E1.lastIndex=0;;){let a=E1.exec(r),o=E1.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){e0(n,l===void 0?new C1(s,e,t):new w1(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new T1(s),e0(n,e)),n=e}}}var n0=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);t0(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function r0(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var i0=37297,a0=0,o0=new oi;function s0(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var c0={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},l0=new Y;function u0(e){return e!==``}function d0(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function f0(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var p0=/^[ \t]*#include +<([\w\d./]+)>/gm;function m0(e){return e.replace(p0,h0)}function h0(e,t){let n=fh[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return m0(n)}var g0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _0(e){return e.replace(g0,v0)}function v0(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function y0(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var b0={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},x0={302:`ENVMAP_MODE_REFRACTION`},S0={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function C0(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return b0[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:x0[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:S0[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(u0).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(u0).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(u0).join(`
`)).length>0&&(g+=`
`)):(h=[y0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(u0).join(`
`),g=[y0(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:fh.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=c0[t];return n===void 0?(K(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,fh.colorspace_pars_fragment,function(e,t){let n=function(e){ui._getMatrix(o0,ui.workingColorSpace,e);let t=`mat3( ${o0.elements.map(e=>e.toFixed(4))} )`;switch(ui.getTransfer(e)){case ar:return[t,`LinearTransferOETF`];case or:return[t,`sRGBTransferOETF`];default:return K(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(ui.getLuminanceCoefficients(l0),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${l0.x.toFixed(4)}, ${l0.y.toFixed(4)}, ${l0.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(u0).join(`
`)),o=m0(o),o=d0(o,n),o=f0(o,n),s=m0(s),s=d0(s,n),s=f0(s,n),o=_0(o),s=_0(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=r0(i,i.VERTEX_SHADER,v),x=r0(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=s0(i,b,`vertex`),n=s0(i,x,`fragment`);q(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):K(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new n0(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,i0)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=a0++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var w0=0,T0=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new E0(e),t.set(e,n)),n}},E0=class{constructor(e){this.id=w0++,this.code=e,this.usedTimes=0}};function ev(e,t,n,r,i,a){let o=new ua,s=new T0,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&K(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=Ch[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,P=m.isBatchedMesh===!0,F=!!i.map,I=!!i.matcap,ee=!!x,te=ee&&x.isPMREMTexture===!0,L=!!i.aoMap,R=!!i.lightMap,ne=!!i.bumpMap&&i.wireframe===!1,z=!!i.normalMap,B=!!i.displacementMap,re=!!i.emissiveMap,ie=!!i.metalnessMap,ae=!!i.roughnessMap,oe=i.anisotropy>0,V=i.clearcoat>0,H=i.diffuseRoughness>0,se=i.dispersion>0,ce=i.retroreflectivity>0,le=i.iridescence>0,ue=i.sheen>0,de=i.transmission>0,fe=oe&&!!i.anisotropyMap,pe=V&&!!i.clearcoatMap,me=V&&!!i.clearcoatNormalMap,he=V&&!!i.clearcoatRoughnessMap,ge=H&&!!i.diffuseRoughnessMap,_e=le&&!!i.iridescenceMap,ve=le&&!!i.iridescenceThicknessMap,ye=ue&&!!i.sheenColorMap,U=ue&&!!i.sheenRoughnessMap,be=!!i.specularMap,xe=!!i.specularColorMap,Se=!!i.specularIntensityMap,Ce=de&&!!i.transmissionMap,we=de&&!!i.thicknessMap,Te=!!i.gradientMap,Ee=!!i.alphaMap,et=i.alphaTest>0,tt=!!i.alphaHash,W=!!i.extensions,nt=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(nt=e.toneMapping);let G=te?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,rt={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:P,batchingColor:P&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:ui.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:F,matcap:I,envMap:ee,envMapMode:ee&&x.mapping,envMapPMREM:te,envMapMaxLod:te?G.length-1:null,envMapSize:te?G[0].width:null,aoMap:L,lightMap:R,bumpMap:ne,normalMap:z,displacementMap:B,emissiveMap:re,normalMapObjectSpace:z&&i.normalMapType===1,normalMapTangentSpace:z&&i.normalMapType===0,packedNormalMap:z&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:ie,roughnessMap:ae,anisotropy:oe,anisotropyMap:fe,clearcoat:V,clearcoatMap:pe,clearcoatNormalMap:me,clearcoatRoughnessMap:he,diffuseRoughness:H,diffuseRoughnessMap:ge,dispersion:se,retroreflection:ce,iridescence:le,iridescenceMap:_e,iridescenceThicknessMap:ve,sheen:ue,sheenColorMap:ye,sheenRoughnessMap:U,specularMap:be,specularColorMap:xe,specularIntensityMap:Se,transmission:de,transmissionMap:Ce,thicknessMap:we,gradientMap:Te,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ee,alphaTest:et,alphaHash:tt,combine:i.combine,mapUv:F&&p(i.map.channel),aoMapUv:L&&p(i.aoMap.channel),lightMapUv:R&&p(i.lightMap.channel),bumpMapUv:ne&&p(i.bumpMap.channel),normalMapUv:z&&p(i.normalMap.channel),displacementMapUv:B&&p(i.displacementMap.channel),emissiveMapUv:re&&p(i.emissiveMap.channel),metalnessMapUv:ie&&p(i.metalnessMap.channel),roughnessMapUv:ae&&p(i.roughnessMap.channel),anisotropyMapUv:fe&&p(i.anisotropyMap.channel),clearcoatMapUv:pe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:me&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:he&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ge&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:_e&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:ve&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:U&&p(i.sheenRoughnessMap.channel),specularMapUv:be&&p(i.specularMap.channel),specularColorMapUv:xe&&p(i.specularColorMap.channel),specularIntensityMapUv:Se&&p(i.specularIntensityMap.channel),transmissionMapUv:Ce&&p(i.transmissionMap.channel),thicknessMapUv:we&&p(i.thicknessMap.channel),alphaMapUv:Ee&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(z||oe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(F||Ee),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&z===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:nt,decodeVideoTexture:F&&i.map.isVideoTexture===!0&&ui.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:re&&i.emissiveMap.isVideoTexture===!0&&ui.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:W&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(W&&i.extensions.multiDraw===!0||P)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return rt.vertexUv1s=c.has(1),rt.vertexUv2s=c.has(2),rt.vertexUv3s=c.has(3),c.clear(),rt},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=Ch[t];n=Tf.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new C0(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function tv(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function nv(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function rv(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function iv(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||nv),r.length>1&&r.sort(t||rv),i.length>1&&i.sort(t||rv)}}}function av(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new iv,e.set(t,[i])):n>=r.length?(i=new iv,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function ov(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new Y,color:new X};break;case`SpotLight`:n={position:new Y,direction:new Y,color:new X,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new Y,color:new X,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new Y,skyColor:new X,groundColor:new X};break;case`RectAreaLight`:n={color:new X,position:new Y,halfWidth:new Y,halfHeight:new Y}}return e[t.id]=n,n}}}var sv=0;function cv(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function lv(e){let t=new ov,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new Y,a=new Ei,o=new Ei;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(cv);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Q.LTC_FLOAT_1,r.rectAreaLTC2=Q.LTC_FLOAT_2):(r.rectAreaLTC1=Q.LTC_HALF_1,r.rectAreaLTC2=Q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=sv++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function uv(e){let t=new lv(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function dv(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new uv(e),t.set(n,[a])):r>=i.length?(a=new uv(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var fv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,pv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,mv=[new Y(1,0,0),new Y(-1,0,0),new Y(0,1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1)],hv=[new Y(0,-1,0),new Y(0,-1,0),new Y(0,0,1),new Y(0,0,-1),new Y(0,-1,0),new Y(0,-1,0)],gv=new Ei,_v=new Y,vv=new Y;function yv(e,t,n){let r=new Tl,i=new J,a=new J,o=new xi,s=new ap,c=new op,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new tp({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new J},radius:{value:4}},vertexShader:fv,fragmentShader:pv}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new sc;m.setAttribute(`position`,new vs(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new ul(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(K(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){K(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){K(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Ci(i.x,i.y,{format:lt,type:Te,minFilter:ge,magFilter:ge,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new ru(i.x,i.y,we),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=at,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=pe,d.map.depthTexture.magFilter=pe}else l.isPointLight?(d.map=new ph(i.x),d.map.depthTexture=new iu(i.x,Ce)):(d.map=new Ci(i.x,i.y),d.map.depthTexture=new ru(i.x,i.y,Ce)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=at,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=ge,d.map.depthTexture.magFilter=ge):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=pe,d.map.depthTexture.magFilter=pe);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),_v.setFromMatrixPosition(l.matrixWorld),e.position.copy(_v),vv.copy(e.position),vv.add(mv[t]),e.up.copy(hv[t]),e.lookAt(vv),e.updateMatrixWorld(),n.makeTranslation(-_v.x,-_v.y,-_v.z),gv.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(gv,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Ci(i.x,i.y,{format:lt,type:Te}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function bv(e,t){let n=new function(){let t=!1,n=new xi,r=null,i=new xi(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ne(e.DEPTH_TEST):z(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=hr[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ne(e.STENCIL_TEST):z(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new X(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,P={},F=e.getParameter(e.SCISSOR_BOX),I=e.getParameter(e.VIEWPORT),ee=new xi().fromArray(F),te=new xi().fromArray(I);function L(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let R={};R[e.TEXTURE_2D]=L(e.TEXTURE_2D,e.TEXTURE_2D,1),R[e.TEXTURE_CUBE_MAP]=L(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),R[e.TEXTURE_2D_ARRAY]=L(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),R[e.TEXTURE_3D]=L(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ne(e.DEPTH_TEST),r.setFunc(3),ae(!1),oe(1),ne(e.CULL_FACE),ie(0);function ne(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function z(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let B={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};B[103]=e.MIN,B[104]=e.MAX;let re={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ie(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(z(e.BLEND),p=!1);else if(p===!1&&(ne(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:q(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:q(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:q(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:q(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(B[n],B[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(re[r],re[i],re[o],re[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ae(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function oe(t){t===0?z(e.CULL_FACE):(ne(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function V(t,n,i){t?(ne(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):z(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ne,disable:z,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:ie,setMaterial:function(t,a){t.side===2?z(e.CULL_FACE):ne(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ae(o),t.blending===1&&t.transparent===!1?ie(0):ie(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),V(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ne(e.SAMPLE_ALPHA_TO_COVERAGE):z(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ae,setCullFace:oe,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:V,setScissorTest:function(t){t?ne(e.SCISSOR_TEST):z(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=P[r];i===void 0&&(i={type:void 0,texture:void 0},P[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||R[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=P[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){q(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){q(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){q(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){q(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){q(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){q(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){q(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){q(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){q(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){q(`WebGLState:`,e)}},scissor:function(t){ee.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ee.copy(t))},viewport:function(t){te.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),te.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,P={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new X(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ee.set(0,0,e.canvas.width,e.canvas.height),te.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function xv(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new J,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):ur(`canvas`)}function v(e,t,n){let r=1,i=se(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),K(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&K(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];K(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||K(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?ar:ui.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,K(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&j(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(t){t.removeEventListener(`dispose`,O),E(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function j(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}let M=0;function N(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)K(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)K(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ne(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function P(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=L(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=ui.getPrimaries(ui.workingColorSpace),r=o.colorSpace===``?null:ui.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=H(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(te(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===ot,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?K(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=se(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)}let F={[ue]:e.REPEAT,[de]:e.CLAMP_TO_EDGE,[fe]:e.MIRRORED_REPEAT},I={[pe]:e.NEAREST,[me]:e.NEAREST_MIPMAP_NEAREST,[he]:e.NEAREST_MIPMAP_LINEAR,[ge]:e.LINEAR,[_e]:e.LINEAR_MIPMAP_NEAREST,[ve]:e.LINEAR_MIPMAP_LINEAR},ee={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function te(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&mr(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=pe,s=s!==1003&&s!==1006&&a.mipmaps.length>0?me:pe),e.texParameteri(n,e.TEXTURE_WRAP_S,F[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,F[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,F[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,I[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,I[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ee[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function L(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&j(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function R(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ne(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=L(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=ui.getPrimaries(ui.workingColorSpace),r=o.colorSpace===``?null:ui.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=H(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);te(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===ot,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=R(n.start,r.width,4),c=R(t.start,r.width,4);n.start<=i+1&&a===c&&R(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=lh(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else K(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?K(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=lh(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=se(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=se(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function z(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),V(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,oe(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function B(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;V(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,oe(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,oe(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);V(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,oe(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,oe(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function re(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?P(i.depthTexture,0):N(i.depthTexture,0);let u=c.__webglTexture,d=oe(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)V(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)V(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ie(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)re(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?re(i.__webglFramebuffer[0],t,0):re(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),B(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),B(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ae=[];function oe(e){return Math.min(i.maxSamples,e.samples)}function V(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function H(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(ui.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&K(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):q(`WebGLTextures: Unsupported texture color space:`,n)),t}function se(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=M;return e>=i.maxTextures&&K(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),M+=1,e},this.resetTextureUnits=function(){M=0},this.getTextureUnits=function(){return M},this.setTextureUnits=function(e){M=e},this.setTexture2D=N,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ne(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ne(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=P,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&z(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ie(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&V(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=oe(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),B(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),te(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)z(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else z(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),te(c,a),z(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),te(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)z(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else z(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&ie(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(V(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ae.length=0,ae.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&ae.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ae))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ie,this.setupFrameBufferTexture=z,this.useMultisampledRTT=V,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function Sv(e,t){return{convert:function(n,r=``){let i,a=ui.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var Cv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,wv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Tv=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new au(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new tp({vertexShader:Cv,fragmentShader:wv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ul(new mf(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ev=class extends gr{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new Tv,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new J,C=null,w=null,T=new fm;T.viewport=new xi;let E=new fm;E.viewport=new xi;let D=[T,E],O=new xm,k=null,A=null;function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,I.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new io,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new io,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new io,b[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&K(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&K(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ot:at,a=_.stencil?tt:Ce);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Ci(d.textureWidth,d.textureHeight,{format:it,type:ye,depthTexture:new ru(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Ci(f.framebufferWidth,f.framebufferHeight,{format:it,type:ye,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),I.setContext(r),I.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=br*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,O,i)},this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let F=null,I=new uh;I.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new fm,o.layers.enable(n),o.viewport=new xi,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new au,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}F&&F(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){F=e},this.dispose=function(){}}},ey=new Ei,ty=new oi;ty.set(-1,0,0,0,1,0,0,0,1);function ny(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(ey.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(ty),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,wf(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function ry(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?K(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):K(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var iy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ay=null,oy=class{constructor(e={}){let{canvas:t=function(){let e=ur(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=ye}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([dt,ut,ct]),g=new Set([ye,Ce,xe,tt,Ee,et]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=rr;let j=0,M=0,N=null,P=-1,F=null,I=new xi,ee=new xi,te=null,L=new X(0),R=0,ne=t.width,z=t.height,B=1,re=null,ie=null,ae=new xi(0,0,ne,z),oe=new xi(0,0,ne,z),V=!1,H=new Tl,se=new eu,ce=!1,le=!1,ue=new Ei,fe=new Y,pe=new xi,me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},he=!1;function _e(){return N===null?B:1}let U=n;function be(e,n){return t.getContext(e,n)}let Se,we,W,nt,G,rt,it,at,ot,st,ft,pt,mt,ht,gt,_t,vt,yt,bt,xt,St,Ct,wt;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,en,!1),t.addEventListener(`webglcontextrestored`,tn,!1),t.addEventListener(`webglcontextcreationerror`,nn,!1),U===null){let t=`webgl2`;if((U=be(t,e))===null)throw be(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}Tt()}catch(e){throw t.removeEventListener(`webglcontextlost`,en,!1),t.removeEventListener(`webglcontextrestored`,tn,!1),t.removeEventListener(`webglcontextcreationerror`,nn,!1),q(`WebGLRenderer: `+e.message),e}function Tt(){Se=new hg(U),Se.init(),St=new Sv(U,Se),we=new rg(U,Se,e,St),W=new bv(U,Se),we.reversedDepthBuffer&&d&&W.buffers.depth.setReversed(!0),O=U.createFramebuffer(),k=U.createFramebuffer(),A=U.createFramebuffer(),nt=new vg(U),G=new tv,rt=new xv(U,Se,W,G,we,St,nt),it=new mg(T),at=new dh(U),Ct=new tg(U,at),ot=new gg(U,at,nt,Ct),st=new bg(U,ot,at,Ct,nt),yt=new yg(U,we,rt),gt=new ig(G),ft=new ev(T,it,Se,we,Ct,gt),pt=new ny(T,G),mt=new av,ht=new dv(Se),vt=new eg(T,it,W,st,p,s),_t=new yv(T,st,we),wt=new ry(U,nt,we,W),bt=new ng(U,Se,nt),xt=new _g(U,Se,nt),nt.programs=ft.programs,T.capabilities=we,T.extensions=Se,T.properties=G,T.renderLists=mt,T.shadowMap=_t,T.state=W,T.info=nt}m!==1009&&(w=new Sg(m,t.width,t.height,o,r,i));let Et=new Ev(T,U);function en(e){e.preventDefault(),fr(`WebGLRenderer: Context Lost.`),E=!0}function tn(){fr(`WebGLRenderer: Context Restored.`),E=!1;let e=nt.autoReset,t=_t.enabled,n=_t.autoUpdate,r=_t.needsUpdate,i=_t.type;Tt(),nt.autoReset=e,_t.enabled=t,_t.autoUpdate=n,_t.needsUpdate=r,_t.type=i}function nn(e){q(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function rn(e){let t=e.target;t.removeEventListener(`dispose`,rn),function(e){(function(e){let t=G.get(e).programs;t!==void 0&&(t.forEach(function(e){ft.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&ft.releaseShaderCache(e)})(e),G.remove(e)}(t)}function an(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),ce===!0&&gt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,gn(e,t,r),e.side=0,e.needsUpdate=!0,gn(e,t,r),e.side=2):gn(e,t,r)}this.xr=Et,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let e=Se.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Se.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return B},this.setPixelRatio=function(e){e!==void 0&&e!==B&&(B=e,this.setSize(ne,z,!1))},this.getSize=function(e){return e.set(ne,z)},this.setSize=function(e,n,r=!0){Et.isPresenting?K(`WebGLRenderer: Can't change size while VR device is presenting.`):(ne=e,z=n,t.width=Math.floor(e*B),t.height=Math.floor(n*B),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ne*B,z*B).floor()},this.setDrawingBufferSize=function(e,n,r){ne=e,z=n,B=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)q(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){K(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(I)},this.getViewport=function(e){return e.copy(ae)},this.setViewport=function(e,t,n,r){e.isVector4?ae.set(e.x,e.y,e.z,e.w):ae.set(e,t,n,r),W.viewport(I.copy(ae).multiplyScalar(_e()).round())},this.getScissor=function(e){return e.copy(oe)},this.setScissor=function(e,t,n,r){e.isVector4?oe.set(e.x,e.y,e.z,e.w):oe.set(e,t,n,r),W.scissor(ee.copy(oe).multiplyScalar(_e()).round())},this.getScissorTest=function(){return V},this.setScissorTest=function(e){W.setScissorTest(V=e)},this.setOpaqueSort=function(e){re=e},this.setTransparentSort=function(e){ie=e},this.getClearColor=function(e){return e.copy(vt.getClearColor())},this.setClearColor=function(){vt.setClearColor(...arguments)},this.getClearAlpha=function(){return vt.getClearAlpha()},this.setClearAlpha=function(){vt.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=vt.getClearColor(),r=vt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,U.clearBufferuiv(U.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,U.clearBufferiv(U.COLOR,0,v))}else r|=U.COLOR_BUFFER_BIT}t&&(r|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&U.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,en,!1),t.removeEventListener(`webglcontextrestored`,tn,!1),t.removeEventListener(`webglcontextcreationerror`,nn,!1),w!==null&&w.dispose(),vt.dispose(),mt.dispose(),ht.dispose(),rt.dispose(),G.dispose(),it.dispose(),st.dispose(),ot.dispose(),Ct.dispose(),wt.dispose(),ft.dispose(),Et.dispose(),Et.removeEventListener(`sessionstart`,sn),Et.removeEventListener(`sessionend`,cn),ln.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=me);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=me),rt.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:ui.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=it.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=G.get(r),b=x.state.lights;if(ce===!0&&(le===!0||e!==F)){let t=e===F&&r.id===P;gt.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==gt.numPlanes||v.numIntersection!==gt.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===hn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=G.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=gn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,s,h):gn(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(W.useProgram(w.program)&&(k=O=E=!0),r.id!==P&&(P=r.id,O=!0),E||F!==e){W.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(U,`projectionMatrix`,e.projectionMatrix),A.setValue(U,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(U,fe.setFromMatrixPosition(e.matrixWorld)),we.logarithmicDepthBuffer&&A.setValue(U,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(U,`isOrthographic`,e.isOrthographicCamera===!0),F!==e&&(F=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(U,`sunShadowMap`,b.state.sunShadowMap,rt),b.state.directionalShadowMap.length>0&&A.setValue(U,`directionalShadowMap`,b.state.directionalShadowMap,rt),b.state.spotShadowMap.length>0&&A.setValue(U,`spotShadowMap`,b.state.spotShadowMap,rt),b.state.pointShadowMap.length>0&&A.setValue(U,`pointShadowMap`,b.state.pointShadowMap,rt)),i.isSkinnedMesh){A.setOptional(U,i,`bindMatrix`),A.setOptional(U,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(U,`boneTexture`,e.boneTexture,rt))}i.isBatchedMesh&&(A.setOptional(U,i,`batchingTexture`),A.setValue(U,`batchingTexture`,i._matricesTexture,rt),A.setOptional(U,i,`batchingIdTexture`),A.setValue(U,`batchingIdTexture`,i._indirectTexture,rt),A.setOptional(U,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(U,`batchingColorTexture`,i._colorsTexture,rt));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&yt.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(U,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=(ay===null&&(ay=new fl(iy,16,16,lt,Te),ay.name=`DFG_LUT`,ay.minFilter=ge,ay.magFilter=ge,ay.wrapS=de,ay.wrapT=de,ay.generateMipmaps=!1,ay.needsUpdate=!0),ay)),O){if(A.setValue(U,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(j,k),a&&r.fog===!0&&pt.refreshFogUniforms(j,a),pt.refreshMaterialUniforms(j,r,B,z,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}n0.upload(U,_n(v),j,rt)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(n0.upload(U,_n(v),j,rt),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(U,`center`,i.center),A.setValue(U,`modelViewMatrix`,i.modelViewMatrix),A.setValue(U,`normalMatrix`,i.normalMatrix),A.setValue(U,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];wt.update(n,w),wt.bind(n,w)}}return w}(e,t,n,r,i);W.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=ot.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Ct.setup(i,r,s,n,c);let h,g=bt;if(c!==null&&(h=at.get(c),(g=xt).setIndex(h)),i.isMesh)r.wireframe===!0?(W.setLineWidth(r.wireframeLinewidth*_e()),g.setMode(U.LINES)):g.setMode(U.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),W.setLineWidth(e*_e()),i.isLineSegments?g.setMode(U.LINES):i.isLineLoop?g.setMode(U.LINE_LOOP):g.setMode(U.LINE_STRIP)}else i.isPoints?g.setMode(U.POINTS):i.isSprite&&g.setMode(U.TRIANGLES);if(i.isBatchedMesh){if(Se.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?at.get(c).bytesPerElement:1,o=G.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(U,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=ht.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),le=this.localClippingEnabled,(ce=gt.init(this.clippingPlanes,le))===!0&&gt.setGlobalState(this.clippingPlanes,t),D!==null&&_t.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];an(o,n,t,e),r.add(o)}else an(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=G.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Se.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let on=null;function sn(){ln.stop()}function cn(){ln.start()}let ln=new uh;function un(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?se:H;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&pe.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ue);let i=st.update(e),a=e.material;a.visible&&b.push(e,i,a,n,pe.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?se:H;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=st.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),pe.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),pe.copy(e.boundingSphere.center)),pe.applyMatrix4(e.matrixWorld).applyMatrix4(ue)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,pe.z,s,t)}}else a.visible&&b.push(e,i,a,n,pe.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)un(i[e],t,n,r)}function dn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),ce===!0&&gt.setGlobalState(T.clippingPlanes,n),r&&W.viewport(I.copy(r)),i.length>0&&pn(i,t,n),a.length>0&&pn(a,t,n),o.length>0&&pn(o,t,n),W.buffers.depth.setTest(!0),W.buffers.depth.setMask(!0),W.buffers.color.setMask(!0),W.setPolygonOffset(!1)}function fn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=Se.has(`EXT_color_buffer_half_float`)||Se.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new Ci(1,1,{generateMipmaps:!0,type:e?Te:ye,minFilter:ve,samples:Math.max(4,we.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ui.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||I;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(L),(R=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),he&&vt.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),ce===!0&&gt.setGlobalState(T.clippingPlanes,r),pn(e,n,r),rt.updateMultisampleRenderTarget(a),rt.updateRenderTargetMipmap(a),Se.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,mn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(rt.updateMultisampleRenderTarget(a),rt.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(L,R),d!==void 0&&(r.viewport=d),T.toneMapping=u}function pn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&mn(o,t,n,s,l,c)}}function mn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function hn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function gn(e,t,n){t.isScene!==!0&&(t=me);let r=G.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=ft.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=ft.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=it.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,rn),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return vn(e,s),d}else s.uniforms=ft.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=ft.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=gt.uniform),vn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=hn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function _n(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=n0.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function vn(e,t){let n=G.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function yn(e){let t=G.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=we.textureFormatReadable(e.format),t.__typeReadable=we.textureTypeReadable(e.type)),t}ln.setAnimationLoop(function(e){on&&on(e)}),typeof self<`u`&&ln.setContext(self),this.setAnimationLoop=function(e){on=e,Et.setAnimationLoop(e),e===null?ln.stop():ln.start()},Et.addEventListener(`sessionstart`,sn),Et.addEventListener(`sessionend`,cn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){q(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=Et.enabled===!0&&Et.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Et.enabled===!0&&Et.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Et.cameraAutoUpdate===!0&&Et.updateCamera(t),t=Et.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=ht.get(e,C.length),x.init(t),x.state.textureUnits=rt.getTextureUnits(),C.push(x),ue.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?se.setFromArrayCamera(t):H.setFromProjectionMatrix(ue,lr,t.reversedDepth),le=this.localClippingEnabled,ce=gt.init(this.clippingPlanes,le),b=mt.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,Et.enabled===!0&&Et.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&un(e,t,-1/0,T.sortObjects)}un(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(re,ie),(he=Et.enabled===!1||Et.isPresenting===!1||Et.hasDepthSensing()===!1)&&vt.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),ce===!0&&gt.beginShadows();let i=x.state.shadowsArray;if(_t.render(i,e,t),ce===!0&&gt.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)fn(n,r,e,i[t]);he&&vt.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];dn(b,e,n,n.viewport)}}else r.length>0&&fn(n,r,e,t),he&&vt.render(e),dn(b,e,t)}N!==null&&M===0&&(rt.updateMultisampleRenderTarget(N),rt.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),Ct.resetDefaultState(),P=-1,F=null,C.pop(),C.length>0?(x=C[C.length-1],rt.setTextureUnits(x.state.textureUnits),ce===!0&&gt.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()},this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=G.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),G.get(e.texture).__webglTexture=t,G.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=G.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=G.get(e);if(o.__useDefaultFramebuffer!==void 0){W.bindFramebuffer(U.FRAMEBUFFER,o.__webglFramebuffer),I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest,W.viewport(I),W.scissor(ee),W.setScissorTest(te),P=-1;return}if(o.__webglFramebuffer===void 0)rt.setupRenderTarget(e);else if(o.__hasExternalTextures)rt.rebindTextures(e,G.get(e.texture).__webglTexture,G.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&G.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);rt.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=G.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&rt.useMultisampledRTT(e)===!1?G.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,I.copy(e.viewport),ee.copy(e.scissor),te=e.scissorTest}else I.copy(ae).multiplyScalar(B).round(),ee.copy(oe).multiplyScalar(B).round(),te=V;if(n!==0&&(r=O),W.bindFramebuffer(U.FRAMEBUFFER,r)&&W.drawBuffers(e,r),W.viewport(I),W.scissor(ee),W.setScissorTest(te),i){let r=G.get(e.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=G.get(e.textures[r]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=G.get(e.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,t.__webglTexture,n)}P=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){q(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=G.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=W.getBoundFramebuffer(U.READ_FRAMEBUFFER);W.bindFramebuffer(U.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+s);let u=yn(o);if(u.__formatReadable===!1){q(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){q(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&U.readPixels(t,n,r,i,St.convert(c),St.convert(l),a)}finally{W.bindFramebuffer(U.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=G.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=W.getBoundFramebuffer(U.READ_FRAMEBUFFER);W.bindFramebuffer(U.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+s);let f=yn(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,p),U.bufferData(U.PIXEL_PACK_BUFFER,a.byteLength,U.STREAM_READ),U.readPixels(t,n,r,i,St.convert(u),St.convert(d),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),W.bindFramebuffer(U.READ_FRAMEBUFFER,o);let m=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(U,m,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,p),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,a),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(p),U.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;rt.setTexture2D(e,0),W.activeTexture(U.TEXTURE0),U.copyTexSubImage2D(U.TEXTURE_2D,n,0,0,o,s,i,a),W.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=St.convert(t.format),_=St.convert(t.type),v;t.isData3DTexture?(rt.setTexture3D(t,0),v=U.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(rt.setTexture2DArray(t,0),v=U.TEXTURE_2D_ARRAY):(rt.setTexture2D(t,0),v=U.TEXTURE_2D),W.activeTexture(U.TEXTURE0),W.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,t.flipY),W.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),W.pixelStorei(U.UNPACK_ALIGNMENT,t.unpackAlignment);let y=W.getParameter(U.UNPACK_ROW_LENGTH),b=W.getParameter(U.UNPACK_IMAGE_HEIGHT),x=W.getParameter(U.UNPACK_SKIP_PIXELS),S=W.getParameter(U.UNPACK_SKIP_ROWS),C=W.getParameter(U.UNPACK_SKIP_IMAGES);W.pixelStorei(U.UNPACK_ROW_LENGTH,h.width),W.pixelStorei(U.UNPACK_IMAGE_HEIGHT,h.height),W.pixelStorei(U.UNPACK_SKIP_PIXELS,l),W.pixelStorei(U.UNPACK_SKIP_ROWS,u),W.pixelStorei(U.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=G.get(e),r=G.get(t),h=G.get(n.__renderTarget),g=G.get(r.__renderTarget);W.bindFramebuffer(U.READ_FRAMEBUFFER,h.__webglFramebuffer),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,G.get(e).__webglTexture,i,d+n),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,G.get(t).__webglTexture,a,m+n)),U.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,U.DEPTH_BUFFER_BIT,U.NEAREST);W.bindFramebuffer(U.READ_FRAMEBUFFER,null),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||G.has(e)){let n=G.get(e),r=G.get(t);W.bindFramebuffer(U.READ_FRAMEBUFFER,k),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,n.__webglTexture,i),T?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,r.__webglTexture,a),i===0?T?U.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):U.copyTexSubImage2D(v,a,f,p,l,u,o,s):U.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,U.COLOR_BUFFER_BIT,U.NEAREST);W.bindFramebuffer(U.READ_FRAMEBUFFER,null),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?U.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?U.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):U.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):U.texSubImage2D(U.TEXTURE_2D,a,f,p,o,s,g,_,h);W.pixelStorei(U.UNPACK_ROW_LENGTH,y),W.pixelStorei(U.UNPACK_IMAGE_HEIGHT,b),W.pixelStorei(U.UNPACK_SKIP_PIXELS,x),W.pixelStorei(U.UNPACK_SKIP_ROWS,S),W.pixelStorei(U.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&U.generateMipmap(v),W.unbindTexture()},this.initRenderTarget=function(e){G.get(e).__webglFramebuffer===void 0&&rt.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?rt.setTextureCube(e,0):e.isData3DTexture?rt.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?rt.setTexture2DArray(e,0):rt.setTexture2D(e,0),W.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,W.reset(),Ct.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return lr}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ui._getDrawingBufferColorSpace(e),t.unpackColorSpace=ui._getUnpackColorSpace()}},sy=new Y;function cy(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;sy.copy(t),sy[r]=0,sy.normalize();let l=.5*o/(o+s),u=1-sy.angleTo(e)/c;return Math.sign(sy[n])===1?u*l:s/(o+s)+l+l*(1-u)}var ly=class e extends ou{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new Y,c=new Y,l=new Y(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new Y,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=cy(m,c,`z`,`y`,i,n),f[a+1]=1-cy(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-cy(m,c,`z`,`y`,i,n),f[a+1]=1-cy(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-cy(m,c,`x`,`z`,i,e),f[a+1]=cy(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-cy(m,c,`x`,`z`,i,e),f[a+1]=1-cy(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-cy(m,c,`x`,`y`,i,e),f[a+1]=1-cy(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=cy(m,c,`x`,`y`,i,e),f[a+1]=1-cy(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function uy(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new sc;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=dy(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=dy(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function dy(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let c=s.isInterleavedBufferAttribute?we:s.gpuType;if(i===-1&&(i=c),i!==c)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new vs(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}new Int32Array(new Float64Array(1).buffer);function fy(e,t=Math.PI/3,n=1e-4){n=Math.max(n,2**-52);let r=e.index?e.toNonIndexed():e,i=r.attributes.position,a=i.count,o;if(i.isBufferAttribute===!0&&i.itemSize===3&&i.normalized===!1)o=i.array;else{o=new Float64Array(a*3);for(let e=0;e<a;e++)o[3*e+0]=i.getX(e),o[3*e+1]=i.getY(e),o[3*e+2]=i.getZ(e)}let s=Math.cos(t),c=(1+1e-10)/n,l=a/3,u=new Float64Array(l*3);for(let e=0;e<l;e++){let t=9*e,n=o[t+0],r=o[t+1],i=o[t+2],a=o[t+3],s=o[t+4],c=o[t+5],l=o[t+6],d=o[t+7],f=o[t+8],p=l-a,m=d-s,h=f-c,g=n-a,_=r-s,v=i-c,y=m*v-h*_,b=h*g-p*v,x=p*_-m*g,S=1/(Math.sqrt(y*y+b*b+x*x)||1);u[3*e+0]=y*S,u[3*e+1]=b*S,u[3*e+2]=x*S}let d=new Int32Array(a),f=new Float64Array(a*3),p=1;for(;p<a*2;)p<<=1;let m=p-1,h=new Int32Array(p),g=0;for(let e=0;e<a;e++){let t=3*e,n=Math.trunc(o[t+0]*c),r=Math.trunc(o[t+1]*c),i=Math.trunc(o[t+2]*c),a=(Math.imul(n,73856093)^Math.imul(r,19349663)^Math.imul(i,83492791))&m;for(;;){let t=h[a];if(t===0){let t=3*g;f[t+0]=n,f[t+1]=r,f[t+2]=i,h[a]=g+1,d[e]=g++;break}let o=3*(t-1);if(f[o+0]===n&&f[o+1]===r&&f[o+2]===i){d[e]=t-1;break}a=a+1&m}}let _=new Int32Array(g+1);for(let e=0;e<a;e++)_[d[e]+1]++;for(let e=0;e<g;e++)_[e+1]+=_[e];let v=new Int32Array(a),y=_.slice(0,g);for(let e=0;e<l;e++){let t=3*e;v[y[d[t+0]]++]=e,v[y[d[t+1]]++]=e,v[y[d[t+2]]++]=e}let b=new Float32Array(a*3);for(let e=0;e<l;e++){let t=3*e,n=u[t+0],r=u[t+1],i=u[t+2];for(let e=0;e<3;e++){let a=t+e,o=d[a],c=0,l=0,f=0;for(let e=_[o],t=_[o+1];e<t;e++){let t=3*v[e],a=u[t+0],o=u[t+1],d=u[t+2];n*a+r*o+i*d>s&&(c+=a,l+=o,f+=d)}let p=1/(Math.sqrt(c*c+l*l+f*f)||1);b[3*a+0]=c*p,b[3*a+1]=l*p,b[3*a+2]=f*p}}return r.setAttribute(`normal`,new vs(b,3,!1)),r}var py={S:2,D:.1,R:.94,PEEK:.3},my=new Y(0,0,6.2),hy={mincho:`"Yu Mincho","YuMincho","Hiragino Mincho ProN","Noto Serif JP","Noto Serif CJK JP",serif`,gothic:`"Yu Gothic UI","Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",system-ui,sans-serif`,gauge:`"Bahnschrift","DIN Alternate","Roboto Condensed","Helvetica Neue",sans-serif`},gy={dark:{light:0,wall:`#5d4a38`,glow:`#ffba70`,floorNear:`#120c09`,floorFar:`#060403`},light:{light:1,wall:`#d8d4cd`,glow:`#fff3e0`,floorNear:`#c4bfb6`,floorFar:`#b3ada3`}},_y={uWall:{value:new X},uFloorNear:{value:new X},uFloorFar:{value:new X},uGlow:{value:new X},uAmb:{value:new X(`#6a5a4a`)},uAmbK:{value:.05},uMirror:{value:.42},uLight:{value:0},uDeck:{value:new xi(0,0,0,0)},uGallery:{value:new xi(0,1,1,0)},uPan:{value:new J(0,1)},uSpot:{value:new xi(0,0,0,0)},uRing:{value:new xi(0,1,0,0)},uCrate:{value:new xi(1,1,0,0)},uAisle:{value:new Y(0,-1,1)},uBulb:{value:0},uPixel:{value:6e-4}},vy=-3.2,yy={dark:3.7,light:4.6,tube:1.85,tubeY:2.42},by=`
uniform vec3 uWall, uFloorNear, uFloorFar, uGlow, uAmb;
uniform float uAmbK, uMirror, uLight;
uniform vec4 uDeck, uGallery, uSpot, uRing, uCrate;
uniform vec2 uPan;
uniform vec3 uAisle;
uniform float uPixel, uBulb;
float sq(float x) { return x * x; } // pow() は負の数に使えない
const float WALL_Z = ${vy.toFixed(2)};
const float MIRROR_DEPTH = .8; // この深さで床の鏡像が消える
const float CRATE_GAP = ${.34.toFixed(2)};
const vec2 BULB = vec2(${yy.tube.toFixed(2)}, ${yy.tubeY.toFixed(2)});
// 天井のダウンライトが壁につくる光の輪（スカラップ）
vec3 wallLight(vec3 p) {
  p.x += uPan.x;
  vec3 tint = uAmb / max(max(uAmb.r, max(uAmb.g, uAmb.b)), .05);
  vec3 sum = vec3(0.);
  // 光の輪は隣としか重ならないので、近い 2 灯だけ足す
  float pitch = mix(${yy.dark.toFixed(2)}, ${yy.light.toFixed(2)}, uLight), at = floor(p.x / pitch);
  for (int k = 0; k < 2; k++) {
    float i = at + float(k);
    vec3 v = p - vec3(i * pitch, mix(4.5, 4.7, uLight), WALL_Z + mix(.62, .85, uLight));
    float d = length(v);
    float cone = smoothstep(mix(.70, .60, uLight), .995, -v.y / d);
    float e = cone * cone * mix(34., 40., uLight) / (d * d * d);
    float side = (i * pitch - uPan.x) / 2.6; // 主役の背後の灯りほど、ジャケットの色に染まる
    sum += mix(uGlow, uGlow * tint, .16 + mix(.40, .16, uLight) * exp(-side * side)) * e;
  }
  // 壁付けの真空管のまわりに滲む琥珀色
  if (uBulb > 0.) {
    vec2 b = vec2((fract(p.x / BULB.x) - .5) * BULB.x, p.y - BULB.y);
    float d = dot(b, b);
    sum += vec3(1., .40, .09) * uBulb * (1.5 * exp(-d * 16.) + .55 * exp(-d * 2.6));
  }
  return sum;
}
// 棚板の下に仕込んだ間接照明が、1 段ずつ、ジャケット 1 枚ずつを照らす
vec3 galleryLight(vec3 p) {
  float cell = (p.y - uGallery.x) / uGallery.y + .06, row = floor(cell);
  float inside = step(-1., row) * step(row, uGallery.z - 1.);
  float under = (1. - fract(cell)) * uGallery.y;
  float lamp = .5 + .5 * cos((p.x + uPan.x) / uPan.y * 6.2832);
  return uGlow * inside * (exp(-under * 2.4) * 1.7 * mix(.45, 1., lamp) + .035);
}
vec3 wallColor(vec3 p) {
  vec3 light = wallLight(p) * mix(.42, .20, uLight);
  if (uGallery.w > 0.) light = mix(light, light * .22 + galleryLight(p) * mix(1.3, .30, uLight), uGallery.w);
  return uWall * (mix(.05, .66, uLight) + light);
}
// ターンテーブルを囲む灯り溜まり。左はライナーノーツの文字が乗るので早く落として平らに保つ
float deckPool(vec3 p) {
  if (uDeck.w <= 0.) return 0.;
  vec2 d = p.xz - uDeck.xz - vec2(.35, 0.);
  d *= vec2(d.x < 0. ? .62 : .42, .50);
  return uDeck.w * exp(-dot(d, d) * 1.5);
}
// リングの台。大きな 1 枚の盤に見立て、真鍮の象嵌とストロボ目盛りだけが回る
vec3 platter(vec3 col, vec3 p) {
  vec2 q = p.xz - vec2(0., uRing.x);
  float r = length(q), t = distance(p, cameraPosition), edge = uRing.y + 1.5;
  if (r > edge + 1.) return col;
  vec3 v = (p - cameraPosition) / t;
  vec2 n = q / max(r, .001);
  // 1 画素が台の上で覆う幅。斜めに見るほど奥行き方向へ伸びる
  float aa = t * uPixel * mix(1., 1. / max(-v.y, .05), abs(dot(n, normalize(v.xz + 1e-4))));
  float on = (1. - smoothstep(edge - aa, edge + aa, r)) * uRing.w;
  vec3 warm = mix(uGlow, vec3(1.), .25);
  // 溝: 柱の灯りを、中心を通る 1 本の筋として返す
  vec3 T = vec3(-n.y, 0., n.x), L = normalize(vec3(0., 1.9, uRing.x) - p), h = normalize(L - v);
  float th = dot(T, h), sheen = pow(max(0., 1. - th * th), 60.);
  float band = .5 + .5 * sin(r * 9.) * sin(r * 23. + 1.);
  float groove = mix(.5, .5 + .5 * sin(r * 170.), 1. - smoothstep(.008, .03, aa));
  vec3 top = mix(vec3(.0045, .0038, .0034), vec3(.036, .034, .032), uLight);
  top += warm * sheen * (.030 + .045 * band) * (.6 + .8 * groove) * mix(1., 1.8, uLight);
  top += uAmb * uAmbK * .7 * exp(-sq((r - uRing.y) / 1.4)) * max(0., n.y);
  // 柱の足元にこぼれる琥珀色
  top += vec3(1., .42, .10) * .30 * exp(-max(0., r - 1.) * 1.35) * mix(1., .55, uLight);
  // 真鍮の象嵌 3 本
  vec3 brass = mix(vec3(.36, .20, .07), vec3(.42, .27, .11), uLight);
  float shine = .30 + 1.5 * sheen + .55 * sq(max(0., n.y));
  vec3 at = abs(r - vec3(edge - .05, edge - .46, uRing.y - 1.25)) - vec3(.045, .012, .016);
  vec3 w = 1. - smoothstep(vec3(0.), vec3(max(aa, .004)), at);
  // 細い線は、画素に占める割合だけ薄くする
  w *= min(vec3(1.), vec3(.09, .024, .032) / max(aa, .001));
  top = mix(top, brass * shine, max(w.x, max(w.y, w.z)));
  // ストロボ目盛り: 2 列の点
  float a = (atan(q.x, q.y) - uRing.z) / 6.2832;
  for (int i = 0; i < 2; i++) {
    float count = i == 0 ? 216. : 200., rr = edge - (i == 0 ? .18 : .32);
    vec2 c = vec2((fract(a * count) - .5) * 6.2832 * rr / count, r - rr);
    top += warm * .34 * shine * (1. - smoothstep(.030 - aa * .5, .030 + aa, length(c))) * min(1., .045 / aa);
  }
  return mix(col, top, on);
}
// 木箱の足元の陰。箱は同じ間隔で並ぶ
float crateShade(vec3 p) {
  float pitch = uCrate.x * 2. + CRATE_GAP;
  p.x -= uAisle.x;
  vec2 d = vec2(p.x - pitch * clamp(floor(p.x / pitch + .5), uAisle.y, uAisle.z), p.z - (uCrate.y + uCrate.z) * .5);
  d = max(abs(d) - vec2(uCrate.x, (uCrate.y - uCrate.z) * .5), 0.);
  return 1. - uCrate.w * .82 * exp(-length(d) * 3.4);
}
vec3 floorColor(vec3 p) {
  // 手前の明るみは、主役の足元へ付いていく
  float d = length((p.xz - vec2(0., mix(.8, uRing.x + uRing.y, uRing.w))) * vec2(.2, .3));
  vec3 base = mix(uFloorNear, uFloorFar, smoothstep(0., 1.5, d)) + uAmb * uAmbK * exp(-d * d * 2.5);
  base += mix(vec3(.105, .056, .026), vec3(.20, .19, .17), uLight) * deckPool(p);
  // 磨いたカウンターに壁の灯りが映る
  vec3 r = normalize(p - cameraPosition);
  float f = pow(1. - clamp(-r.y, 0., 1.), 5.);
  r.y = -r.y;
  vec3 q = p + r * ((WALL_Z - p.z) / min(r.z, -.02));
  base += wallColor(q) * f * mix(.42, .16, uLight);
  if (uRing.w > 0.) base = platter(base, p);
  if (uCrate.w > 0.) base *= crateShade(p);
  return base;
}
// 床より下 (y<0) に置いた鏡像を、視線が床と交わる点の色へ溶かす
vec3 applyMirror(vec3 col, vec3 w) {
  if (w.y >= 0.) return col;
  vec3 dir = w - cameraPosition;
  vec3 hit = cameraPosition + dir * (cameraPosition.y / -dir.y);
  float near = 1. - clamp(-w.y / MIRROR_DEPTH, 0., 1.);
  float k = uMirror * near * near * smoothstep(-.01, .05, -w.y);
  // 足元の接地影
  return mix(floorColor(hit) * mix(.62, 1., smoothstep(0., .34, -w.y)), col, k);
}
// 暗いグラデーションの縞（バンディング）を散らす。sRGB へ変換した後に足す
float dither(vec2 c) { return (fract(52.9829189 * fract(dot(c, vec2(.06711056, .00583715)))) - .5) / 255.; }
`,xy=[[`#e9e4d8`,`#231f1a`],[`#22304a`,`#efe9dc`],[`#7c2a26`,`#f6ecdc`],[`#c9a24b`,`#231a0c`],[`#2f4638`,`#eeeadb`],[`#1e1d1f`,`#e6dcc6`],[`#b9c2c4`,`#1f2426`],[`#5a3a57`,`#f3eaee`],[`#d98f5c`,`#26170d`],[`#3d6470`,`#eef2ef`],[`#8d8467`,`#191610`],[`#d7c7c0`,`#2b1f1c`]];function Sy(e){let{label:t}=E(e.title);return xy[t?1+ni(t,29)%(xy.length-1):0]}var Cy=e=>/^[\dA-Z]{10,13}$/.test(e.id)?e.id:``,wy=/[ー〜～―—–\-－…‥「」『』（）()【】〈〉《》〔〕［］[\]＜＞<>：:；;＝=｜|→~]/,Ty=/[、。，．]/,Ey=/[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]/;function e2(e,t,n,r,i,a){let o=i*1.06,s=t.normalize(`NFC`).match(/[A-Za-z0-9À-ɏ.,'&%!?+#/]+|\s+|[\s\S]/gu)||[];e.save(),e.textAlign=`center`,e.textBaseline=`middle`;let c=r,l=r+a;for(let t=0;t<s.length;t++){let r=s[t],a=!/^[A-Za-z0-9À-ɏ.,'&%!?+#/]+$/.test(r)||/^(\d{1,2}|[A-Z!?])$/.test(r),u=/^\s+$/.test(r)?i*.45:a?o:e.measureText(r).width+i*.12;if(c+u>l-(t<s.length-1?o*.6:0)){e.save(),e.translate(n,c+i*.35),e.rotate(Math.PI/2),e.fillText(`…`,0,0),e.restore(),c+=i*.7;break}u!==i*.45&&(e.save(),e.translate(n,c+u/2),!a||wy.test(r)?e.rotate(Math.PI/2):Ty.test(r)?e.translate(i*.6,-i*.55):Ey.test(r)&&e.translate(i*.08,-i*.08),e.fillText(r,0,0),e.restore()),c+=u}return e.restore(),c-r}function t2(e,t,n,r){let i=t.match(/[A-Za-z0-9À-ɏ.,'’&%!?+#/-]+|\s+|[\s\S]/gu)||[],a=[],o=``;for(let t=0;t<i.length;t++){let s=i[t];if(o||!/^\s+$/.test(s)){if(o&&e.measureText(o+s).width>n&&!/^[、。，．」』）)】〉》！？!?ー]$/.test(s)){let e=o.match(/[「『（(【〈《]+$/)?.[0]??``;if(a.push(o.slice(0,o.length-e.length).trimEnd()),o=e,a.length===r){o=null;break}if(/^\s+$/.test(s))continue}o+=s}}if(o===null){let t=a[r-1];for(;t&&e.measureText(t+`…`).width>n;)t=[...t].slice(0,-1).join(``);a[r-1]=t+`…`}else o&&a.push(o.trimEnd());return a}var n2=.02,r2=new cu(py.R,144),i2=`
varying vec2 vP;
varying vec3 vW, vN, vG;
void main() {
  vP = position.xy / ${py.R.toFixed(3)};
  vec4 w = modelMatrix * vec4(position, 1.);
  vW = w.xyz;
  vN = mat3(modelMatrix) * normal;
  vG = mat3(modelMatrix) * vec3(-position.y, position.x, 0.); // 溝の向き。盤の側面でも同じ
  gl_Position = projectionMatrix * viewMatrix * w;
}`,a2=`
${by}
uniform float uVinyl, uLabelOn, uArmK;
uniform sampler2D tLabel;
uniform vec3 uArm[10], uKeyDir;
varying vec2 vP;
varying vec3 vW, vN, vG;

float hash1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float noise1(float x) { float i = floor(x), f = fract(x); return mix(hash1(i), hash1(i + 1.), f * f * (3. - 2. * f)); }
vec3 bump(vec3 x, vec3 yo) { return clamp(1. - x * x - yo, 0., 1.); }
// 可視スペクトルの近似 (x: 0=紫 … 1=赤)
vec3 spectrum(float x) {
  return bump(vec3(3.54585104, 2.93225262, 2.41593945) * (x - vec3(.69549072, .49228336, .27699880)), vec3(.02312639, .15225084, .52607955))
       + bump(vec3(3.90307140, 3.21182957, 3.96587128) * (x - vec3(.11748627, .86755042, .66077860)), vec3(.84897130, .88445281, .73949448));
}
// アームの折れ線を、dir（影なら光源、映り込みなら反射方向）に沿って盤の面へ投影し、w からの距離を測る。高さは点ごとに見るので、区間の境に段差が出ない
float armDistance(vec3 w, vec3 dir) {
  vec2 s = dir.xz / max(dir.y, .05), a = uArm[0].xz - w.xz - s * (uArm[0].y - w.y);
  float d = 81.;
  for (int i = 1; i < 10; i++) {
    vec2 b = uArm[i].xz - w.xz - s * (uArm[i].y - w.y), e = b - a;
    vec2 q = a + e * clamp(-dot(a, e) / max(dot(e, e), 1e-6), 0., 1.);
    d = min(d, dot(q, q));
    a = b;
  }
  return sqrt(d);
}

void main() {
  float r = length(vP);
  float hole = mix(.125, .0245, smoothstep(.78, 1., uVinyl));
  if (r < hole) discard;
  vec3 V = normalize(cameraPosition - vW);
  vec3 N = normalize(vN);
  if (dot(N, V) < 0.) N = -N;
  vec3 t = normalize(vG);
  vec3 R = reflect(-V, N);
  float px = max(fwidth(r), 1e-5); // 側面では r が変わらない

  // 同心円の溝は、光を半径方向の筋に広げる（異方性）。筋の両脇に回折の虹が開く
  vec3 L[3];
  L[0] = normalize(vec3(1., .34, .62));
  L[1] = normalize(vec3(-.95, .95, -.25));
  L[2] = normalize(vec3(.15, .9, -1.));
  float W[3];
  W[0] = 1.; W[1] = .8; W[2] = .45;
  float core = 0.;
  vec3 fan = vec3(0.);
  for (int i = 0; i < 3; i++) {
    vec3 H = normalize(L[i] + V);
    float s = abs(dot(t, H));
    float facing = .35 + .65 * max(dot(N, L[i]), 0.);
    core += W[i] * facing * (exp(-s * s * mix(900., 420., uVinyl)) + mix(.35, .055, uVinyl) * exp(-s * s * 22.));
    float x = s * mix(3.4, 3.9, uVinyl) + (r - .7) * .22;
    fan += W[i] * facing * spectrum(clamp(x, 0., 1.)) * smoothstep(.02, .09, s) * (1. - smoothstep(.22, .36, s));
  }

  // --- CD ---
  vec3 warm = mix(vec3(1.), uGlow / max(max(uGlow.r, uGlow.g), uGlow.b), .3);
  float sky = .5 + .5 * smoothstep(-.5, .9, R.y + .35 * R.x);
  vec3 cd = warm * (.10 + .34 * sky) + warm * core * .62 + fan * .72;
  cd *= .94 + .06 * noise1(r * 60.);
  cd = mix(cd, warm * .82, smoothstep(.972, .985, r) * .6);
  if (r < .19) cd = warm * (.30 + .25 * sky) * (.75 + .25 * step(.5, fract((r - .125) * 28.)));

  // --- レコード ---
  float track = 1.;
  for (int i = 0; i < 4; i++) {
    float e = i == 0 ? .855 : i == 1 ? .735 : i == 2 ? .625 : .535;
    track *= smoothstep(0., max(px, .0022), abs(r - e) - .0024);
  }
  float grooved = smoothstep(.462, .466, r) * (1. - smoothstep(.962, .968, r)) * track;
  float fine = mix(.5, noise1(r * 520.), clamp(1.4 - px * 520., 0., 1.));
  float broad = noise1(r * 46.) * .55 + noise1(r * 150. + 7.) * .45;
  float amp = mix(.42, .55 + .75 * broad * (.65 + .7 * fine), grooved);
  float fres = pow(1. - max(dot(N, V), 0.), 4.);
  vec3 vinyl = vec3(.0052, .0050, .0054) * (.7 + .6 * fine * grooved);
  vinyl += warm * core * .17 * amp + fan * .015 * amp * grooved;
  vinyl += uGlow * (.006 + .22 * fres) * (.4 + .6 * sky) * mix(1.5, 1., grooved);
  // 溝のない縁・曲間・デッドワックスは鏡面に近い
  vinyl += warm * (1. - grooved) * .005 * sky;
  float rim = smoothstep(.984, .992, r);
  vinyl += warm * rim * (.03 + .10 * core);
  float shaded = uArmK > 0. ? armDistance(vW, uKeyDir) : 9.;
  if (uArmK > 0.) {
    float sh = 1. - smoothstep(.012, .075, shaded);
    float rf = r > .4 ? 1. - smoothstep(.010, .026, armDistance(vW, R)) : 0.;
    vinyl *= 1. - .62 * sh * uArmK;
    vinyl += warm * rf * uArmK * .035 * smoothstep(.40, .44, r);
  }
  // CD からレコードへ: 混色すると濁るので、外周から溝を刻む線が内側へ走る
  float cut = mix(1.1, .1, uVinyl);
  float edge = (r - cut) / .022;
  vec3 col = mix(cd, vinyl, smoothstep(-1., 1., edge));
  col += (warm * .5 + fan) * exp(-edge * edge) * .9 * step(.001, uVinyl) * step(uVinyl, .999);

  // --- レーベル（盤と一緒に回るのはここだけ） ---
  float inLabel = 1. - smoothstep(${.38.toFixed(3)} - px, ${.38.toFixed(3)} + px * .5, r);
  inLabel *= mix(smoothstep(.19, .19 + px, r), 1., smoothstep(.78, 1., uVinyl));
  if (inLabel > 0.) {
    vec3 paper = uLabelOn > .5 ? texture2D(tLabel, vP / ${.38.toFixed(3)} * .5 + .5).rgb : vec3(.62, .58, .50);
    float lit = mix(.92, .74 + .2 * max(dot(N, uKeyDir), 0.), uVinyl);
    lit *= 1. - .5 * uArmK * (1. - smoothstep(.012, .09, shaded));
    vec3 lab = paper * lit * mix(vec3(1.), warm, .55) + warm * core * .018;
    lab *= 1. - .45 * smoothstep(${.38.toFixed(3)} - .006, ${.38.toFixed(3)}, r); // 盤との段差
    lab *= mix(1., .55, (1. - smoothstep(hole, hole + .016, r)));
    col = mix(col, lab, inLabel);
  }
  col = applyMirror(col, vW);
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`,o2=()=>({uArm:{value:Array.from({length:10},()=>new Y(0,50,0))},uArmK:{value:0},uKeyDir:{value:new Y(-.35,.85,.4).normalize()}});function s2(e=0){return new tp({uniforms:{..._y,...o2(),uVinyl:{value:e},uLabelOn:{value:0},tLabel:{value:null}},vertexShader:i2,fragmentShader:a2,side:2})}var c2=new Y(-52,94,0),l2=c2.y-150*n2,u2=new Y(129.8,c2.y+22,-115),d2=22*Math.PI/180;function f2(e){let t=u2.x-c2.x,n=c2.z-u2.z,r=Math.hypot(t,n);return Math.atan2(t,n)-Math.acos((r*r+52900-e*e)/(2*r*230))}var p2=-.03,m2=f2(145.5),h2=f2(71),g2=Math.asin(13/230),_2=Float32Array.from({length:4096},(e,t)=>{let n=Math.sin(t*127.1+3.7)*43758.5453;return n-Math.floor(n)});function v2(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r;i*=i*(3-2*i),a*=a*(3-2*a);let o=(e,t)=>_2[e*57+t*1009&4095],s=o(n,r),c=o(n,r+1);return(s+(o(n+1,r)-s)*i)*(1-a)+(c+(o(n+1,r+1)-c)*i)*a}function y2(e,t,n,r=!0){let i=document.createElement(`canvas`);i.width=e,i.height=t,n(i.getContext(`2d`),e,t);let a=new nu(i);return r&&(a.colorSpace=rr),a.anisotropy=8,a}var b2=e=>new rp(e),$=(e,t,n,r=64)=>new lu(e,t,n,r),x2=(e,t,n,r=1.5)=>new ly(e,t,n,3,r),S2=(e,t=160)=>new pf(e.map(([e,t])=>new J(e,t)),t),C2=(e,t=128)=>uy(e.slice(1).map((n,r)=>S2([e[r],n],t))),w2=e=>(e.rotation.x=Math.PI/2,e);function T2(e,t,n){let r=new od,i=e/2,a=t/2;return r.moveTo(-i+n,-a),r.lineTo(i-n,-a),r.absarc(i-n,-a+n,n,-Math.PI/2,0),r.lineTo(i,a-n),r.absarc(i-n,a-n,n,0,Math.PI/2),r.lineTo(-i+n,a),r.absarc(-i+n,a-n,n,Math.PI/2,Math.PI),r.lineTo(-i,-a+n),r.absarc(-i+n,-a+n,n,Math.PI,Math.PI*1.5),r}var E2=new Y(-Math.sin(d2),0,Math.cos(d2)),e4=new Y(0,0,230).addScaledVector(E2,-44);function t4(){let e=new id;return e.add(new Eu(new Y(0,0,14),new Y(0,0,40))),e.add(new wu(new Y(0,0,40),new Y(0,0,112),e4.clone().addScaledVector(E2,-78).add(new Y(9,0,0)),e4)),e}var n4={dark:{wood:`#eeeaf0`,coat:.5,silver:`#bccde6`,metal:`#cddbf0`,gun:`#7a7f8a`,dot:`#efe6d6`,dotGlow:.22,foil:`#e4e6ea`,foilGlow:.3,icon:1.15,key:`#ffe0b8`,keyI:140,env:.9,shadow:.62,ao:.8,lamp:1},light:{wood:`#dfd3d2`,coat:.3,silver:`#868990`,metal:`#bcbfc4`,gun:`#6b6d71`,dot:`#ffffff`,dotGlow:.1,foil:`#f4f4f2`,foilGlow:.1,icon:.4,key:`#fff6e8`,keyI:135,env:.72,shadow:.32,ao:.46,lamp:.2}},r4={x:-3,w:456,d:362,h:43,r:31,edge:8};function i4(e,t,n,r,i,a=8,o=4){let s=[],c=[],l=[],u=[],d=e/2-r,f=n/2-r,p=Math.PI/2,m=4*(a+1),h=(e,t,r,i,a,o,u,d)=>{s.push(e,t,r),c.push(i,a,o),l.push(u/512+.5,1-(d+n/2)/424)};for(let e=0;e<2*(o+1);e++){let n=e>o,s=n?(e-o-1)/o*p:(e/o-1)*p,c=(n?t-i:i)+i*Math.sin(s),l=r-i+i*Math.cos(s),u=n?i*(p-s):t-2*i+i*(p-s),m=s*(n?.945:1);for(let e=0;e<4;e++)for(let t=0;t<=a;t++){let n=(e+t/a)*p,o=Math.sin(n),s=Math.cos(n),g=e<2?1:-1,_=e%3?-1:1,v=g*(d+r*(g>0?n:4*p-n)),y=Math.min(1,u/(i*p))*Math.max(0,s),b=g*d+o*(r-i+u),x=_*f+s*(r-i+u);h(g*d+o*l,c,_*f+s*l,o*Math.cos(m),Math.sin(m),s*Math.cos(m),b+(v-b)*y,x+(f+r-i+u-x)*y)}}for(let e=0;e<2*o+1;e++)for(let t=0;t<m;t++){let n=e*m+t,r=e*m+(t+1)%m;u.push(n,r,n+m,r,r+m,n+m)}h(0,t,0,0,1,0,0,0);for(let e=0,t=(2*o+1)*m;e<m;e++)u.push(t+e,t+(e+1)%m,t+m);let g=new sc;return g.setAttribute(`position`,new Z(s,3)).setAttribute(`normal`,new Z(c,3)).setAttribute(`uv`,new Z(l,2)),g.setIndex(u)}function a4(e,t,n,r=[]){let i=new od;e.forEach(([e,t],n)=>n?i.lineTo(e,t):i.moveTo(e,t)),i.closePath();for(let[e,t,n,a,o]of r){let r=new ad,[s,c]=o?[n/2,0]:[0,n/2],l=o?Math.PI/2:Math.PI;r.absarc(e-s,t-c,a,l,l+Math.PI),r.absarc(e+s,t+c,a,l+Math.PI,l+2*Math.PI),r.closePath(),i.holes.push(r)}return new df(i,{depth:t-2*n,bevelEnabled:!0,bevelSize:n,bevelThickness:n,bevelSegments:4,curveSegments:8}).rotateX(Math.PI/2).translate(0,-n,0)}var o4={label:`ウォルナット`,note:`赤みのある濃い木と、光の点が並ぶ縁`,palette:n4,build:function(e){let{body:t,platter:n,yaw:r,arm:i,add:a}=e,o=u2.x,s=u2.z,c=y2(1024,1696,(e,t,n)=>{let r=e.createImageData(t,n),[i,a,o]=[`#6c4139`,`#3b201e`,`#170a0a`].map(e=>new X(e).getRGB({},rr)).map(e=>[e.r*255,e.g*255,e.b*255]),s=new Float32Array(t/8+1);for(let e=0,c=0;e<n;e++){let l=e/n*424;for(let e=0;e<=t/8;e++){let n=e*8/t*512;s[e]=(v2(n*.005,l*.011)-.5)*22+(v2(n*.017+9,l*.045)-.5)*5}for(let e=0;e<t;e++,c+=4){let n=e/t*512,u=e>>3,d=l+s[u]+(s[u+1]-s[u])*((e&7)/8),f=v2(n*.0035+3,d*.075),p=v2(n*.03,d*1.15),m=v2(n*.055+40,d*4.4),h=Math.max(0,v2(n*.03+80,d*1.7+7)*.78+f*.26-.6)*2.7,g=Math.min(1,Math.max(0,f*.8+(p-.5)*.65+(m-.5)*.7)),_=Math.min(.92,h*(.6+m*.8));for(let e=0;e<3;e++)r.data[c+e]=(i[e]+(a[e]-i[e])*g)*(1-_)+o[e]*_;r.data[c+3]=255}}e.putImageData(r,0,0)}),l={wood:new ip({map:c,bumpMap:c,bumpScale:1.1,roughness:.52,clearcoatRoughness:.2}),silver:b2({metalness:1,roughness:.42}),metal:b2({metalness:1,roughness:.17}),pipe:b2({metalness:1,roughness:.14,vertexColors:!0}),gun:b2({metalness:1,roughness:.3}),black:new ip({color:`#131316`,roughness:.42,clearcoatRoughness:.22}),rubber:b2({color:`#0b0b0c`,roughness:.82}),dot:b2({roughness:.4,metalness:.1})};a(t,i4(r4.w,r4.h,r4.d,r4.r,r4.edge,20,8),l.wood,r4.x,63-r4.h,0),a(t,i4(r4.w-34,63-r4.h+1,r4.d-34,18,2),l.rubber,r4.x,0,0),a(t,$(160,160,8,96),l.rubber,c2.x,64.5,0,!1),a(t,$(6,6,20,24),l.metal,c2.x,78,0,!1),a(n,C2([[150,69],[164,69],[166,70.6],[166,73],[165,73.6]],200),l.metal),a(n,S2([[165,73.6],[165,84.6]],200),l.black),a(n,C2([[165,84.6],[166,85.2],[166,86.4],[164.6,87.6]],200),l.metal);let u=[[164.6,87.6],[153.6,91.2]];a(n,S2(u,200),l.black,0,0,0,!1),a(n,C2([[153.6,91.2],[153.6,92.8],[153,93.4],[151.6,93.4],[150.6,92.4],[150.6,89.6]],200),l.metal,0,0,0,!1);let d=[[151,89.6]];for(let e=148;e>60;e-=6)d.push([e,89.6],[e-.7,l2],[e-3.6,l2],[e-4.3,89.6]);a(n,S2([...d,[54,89.6],[53,l2],[.1,l2]],128),l.rubber),a(n,C2([[3.5,88],[3.5,102.5],[2.9,104],[1.6,104.9],[0,105.2]],32),l.metal);let f=Math.atan2(u[1][1]-u[0][1],u[0][0]-u[1][0]),p=new xl(S2([[1.28,0],[1,.34],[.01,.5]],14),l.dot,657),m=new to;m.rotation.order=`YXZ`;for(let e=0;e<657;e++){let t=e%3,n=(Math.floor(e/3)+t%2/2)/219*Math.PI*2,r=155.9+t*3.25;m.position.set(Math.sin(n)*r,91.2-(r-153.6)*Math.tan(f),Math.cos(n)*r),m.rotation.set(f,n,0),m.updateMatrix(),p.setMatrixAt(e,m.matrix)}p.receiveShadow=!0,n.add(p),a(t,C2([[44,63],[45,64],[45,68],[43.6,68.8],[43.6,70],[45,70.8],[45,78],[43.4,79.6],[33.4,79.6],[32.6,78.4]]),l.silver,o,0,s);let h=y2(256,128,(e,t,n)=>{e.fillStyle=`#fff`,e.fillRect(0,0,t,n),e.fillStyle=`#23232a`;for(let r=0;r<6;r++)e.fillRect((r+.5)*(t/6)-3,n-14-(r?26:44),6,r?26:44)});h.wrapS=ue,h.repeat.set(12,1),l.dial=b2({metalness:1,roughness:.46,map:h}),a(t,S2([[32.6,78.4],[18,81.6]],128),l.dial,o,0,s),a(t,C2([[18,81.6],[18,87],[16.6,88.4],[15,88.4],[15,101]]),l.silver,o,0,s),a(t,i4(34,4,9,4.4,1),l.silver,o+17,82.4,s+3).rotation.y=-.1,a(t,C2([[6.6,80],[6.6,88.4],[5.6,89.4],[0,89.4]],48),l.silver,o+33,0,s+5),a(r,$(16,16,4,64),l.black,0,-13,0);let g=new no;g.rotation.y=-.42,r.add(g),a(g,a4([[-31,-4.4],[-8,-7],[8,-7],[31,-4.4],[31,4.4],[8,7],[-8,7],[-31,4.4]],7,1.2),l.black,0,16,0);for(let e of[-1,1])a(g,C2([[4.2,0],[4.2,1.6],[3.4,2.4],[0,2.4]],32),l.silver,e*16.4,0,0).rotation.z=-e*Math.PI/2;a(g,a4([[-15,-10],[15,-10],[16.4,-6],[16.4,12],[11.6,12],[11.6,-7.6],[-11.6,-7.6],[-11.6,12],[-16.4,12],[-16.4,-6]],12,1.2).rotateX(-Math.PI/2).rotateZ(Math.PI).rotateY(Math.PI),l.black,0,1,6),a(g,$(2.2,2.2,34,20).rotateZ(Math.PI/2),l.metal),a(g,C2([[4,15.6],[4,16.8],[3.4,17.4],[0,17.4]],32),l.metal);for(let e of[.6,.6+Math.PI/2])a(g,x2(4.4,.5,1,.2),l.rubber,0,17.4,0,!1).rotation.y=e;a(i,a4([[-4.4,-34],[4.4,-34],[5,0],[6.6,50],[-6.6,50],[-5,0]],10.5,1.4),l.black,0,5.4,0);let _=new yf(t4(),110,4.9,28),v=new Float32Array(_.attributes.position.count*3).map((e,t)=>[2,3,24,25].includes(Math.floor(t/3)%29)?.012:1);_.setAttribute(`color`,new Z(v,3)),a(i,_,l.pipe),w2(a(i,C2([[0,-64],[14.6,-64],[16.4,-62.4],[14.8,-41],[13.8,-40],[0,-40]],96),l.black)),w2(a(i,S2([[14.5,-39.4],[14.3,-33.6]],96),l.dial)),w2(a(i,$(12.6,12.6,8,64),l.black,0,0,-36.5)),w2(a(i,C2([[14.3,-33.6],[13.4,-32.6],[12.4,-32.6]],96),l.metal));let y=new no;y.position.copy(e4),y.rotation.y=-d2,i.add(y),w2(a(y,C2([[0,-8],[5.4,-8],[6,-7.4],[6,-1.6],[5.4,-1],[5.4,0],[6,.6],[6,5],[0,5]],48),l.gun)),a(y,a4([[-7.4,3],[7.4,3],[8.4,5],[8.4,31],[12.4,35.5],[12.2,57],[10.6,59],[-10.4,59],[-13,56],[-12.8,30],[-8.4,27.5],[-8.4,5]],6,.9,[[0,10,6,2.5,!0],[0,17.2,6,2.5,!0],[0,24.4,6,2.5,!0],[-4.7,43.5,8.5,2.4],[4.7,43.5,8.5,2.4]]),l.silver,0,4,0),a(y,x2(15,11,25,1.4),l.black,0,-7.4,42),a(y,x2(12,4,9,1),l.gun,0,-14.6,43),a(y,$(1.1,.15,6,12),l.metal,0,-19,44),a(y,$(.5,1.9,22,12),l.silver,21.5,3.6,46).quaternion.setFromUnitVectors(new Y(0,1,0),new Y(.95,.2,.32).normalize()),e.rest({metal:l.gun,plate:l.black,black:l.black}),e.cue({...l,plate:l.silver}),a(t,C2([[14.4,63],[14.4,64.4],[13.8,65]],64),l.gun,-205,0,106),a(t,C2([[13,63],[13,72],[11.8,73.2],[10.8,73.2],[10,72.6],[0,72]],64),l.silver,-205,0,106),a(t,i4(44,3.4,35,6.5,1.2),l.metal,-200,62,147),a(t,i4(40.6,1,31.6,5,.3),l.rubber,-200,64.8,147);let b=a(t,i4(36.4,7,27.4,4,1.2),l.silver,-200,63,147),x=(e,t,n)=>y2(384,256,r=>{r.fillStyle=e,r.beginPath(),r.moveTo(62,72),r.lineTo(62,184),r.lineTo(158,128),r.fill(),r.fillStyle=t,r.fillRect(262,84,22,88),r.fillRect(300,84,22,88),r.strokeStyle=n,r.lineWidth=5,r.beginPath(),r.moveTo(188,172),r.lineTo(234,84),r.stroke()});l.icon=b2({map:x(`#0f6b33`,`#17181b`,`#17181b`),emissiveMap:x(`#00e552`,`#00e552`,`#000`),emissive:`#fff`,emissiveIntensity:0,transparent:!0,depthWrite:!1,roughness:.5,polygonOffset:!0,polygonOffsetFactor:-2}),a(t,new mf(34,22.7).rotateX(-Math.PI/2),l.icon,-200,70.15,147,!1),a(t,i4(19.5,1.4,12.5,6,.4),l.rubber,-157,62.4,158),a(t,i4(16.6,5,9.6,4.6,1.2),l.silver,-157,63,158),l.fan=b2({metalness:1,roughness:.5,map:y2(128,128,e=>{let t=e.createConicGradient(.5,64,64);for(let e=0;e<=8;e++)t.addColorStop(e/8,e%2?`#fff`:`#8a8c94`);e.fillStyle=t,e.fillRect(0,0,128,128)})});let S=new no;S.position.set(30,63,158),S.rotation.y=.55,t.add(S),a(S,i4(33,3,14.6,7.2,1),l.silver);for(let[e,t]of[[-8.8,5.4],[9.2,4]])a(S,C2([[t,2],[t,8],[t-.9,8.9],[0,8.9]],48),l.silver,e),a(S,new cu(t-1,48).rotateX(-Math.PI/2),l.fan,e,9,0,!1);let C=(e,n,r,i,o)=>{let s=y2(e*10,n*10,o),c=b2({map:s,emissiveMap:s,metalness:1,roughness:.34,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2});return a(t,new mf(e,n).rotateX(-Math.PI/2),c,r,63.25,i,!1),c},w=C(30,124,199,100,e=>{e.fillStyle=`#fff`;for(let t=0;t<=24;t++){let n=t%6?40:70,r=30+t/24*1180;for(let i of[-1,1])e.fillRect(150+i*(55+n/2)-n/2,r-2.5,n,t%6?4:6)}});a(t,i4(6.4,1.2,121,3,.5),l.gun,199,62.5,100,!1),a(t,i4(4.4,1.2,119,2,.3),l.rubber,199,62.9,100,!1);let T=new od;[[-14,0],[14,0],[13,9.5],[6.6,8],[5.6,9.6],[3.2,9.6],[2.2,8],[1.2,9.6],[-1.2,9.6],[-2.2,8],[-3.2,9.6],[-5.6,9.6],[-6.6,8],[-13,9.5]].forEach(([e,t],n)=>n?T.lineTo(e,t):T.moveTo(e,t)),a(t,new df(T,{depth:19,bevelSize:.9,bevelThickness:.9,bevelSegments:2}).translate(0,0,-9.5).rotateY(-Math.PI/2),l.silver,199,65.4,93);let E=C(104,28,107,153,e=>{for(let[t,n]of[[2.5,`#0a0403`],[0,`#fff`]]){e.fillStyle=e.strokeStyle=n,e.lineWidth=7;for(let n of[50,17])e.beginPath(),e.arc(64+t,82+t,n,0,7),e.stroke();e.lineWidth=3;for(let n of[40,30])for(let r of[.4,3.54])e.beginPath(),e.arc(64+t,82+t,n,r,r+1.5),e.stroke();e.font=`600 104px "Garamond","Hoefler Text","Times New Roman",serif`,e.letterSpacing=`7px`,e.fillText(`RECORD FLOW`,138+t,116+t,890),e.font=`600 50px "Bahnschrift","Helvetica Neue",Arial,sans-serif`,e.letterSpacing=`9.5px`,e.fillText(`DIRECT DRIVE · QUICK STOP`,14+t,222+t,1010)}}),D=new yc({map:y2(128,128,e=>{let t=e.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,`rgba(70,255,140,1)`),t.addColorStop(.3,`rgba(50,230,110,.3)`),t.addColorStop(1,`rgba(40,200,90,0)`),e.fillStyle=t,e.fillRect(0,0,128,128)}),transparent:!0,blending:2,depthWrite:!1,opacity:0,toneMapped:!1});return a(t,new mf(44,44).rotateX(-.87),D,-207,77,147,!1).receiveShadow=!1,{toggle:[b],foot:{w:r4.w,d:r4.d,x:r4.x},lamp:{color:`#ffc489`,intensity:1.3,distance:4.5,position:new Y(300,210,-330)},setTheme(e){for(let t of[`wood`,`silver`,`metal`,`gun`,`dot`])l[t].color.set(e[t]);for(let t of[l.wood,l.black])t.specularIntensity=t.clearcoat=e.coat;l.pipe.color.set(e.metal),l.dial.color.set(e.silver),l.fan.color.set(e.metal),l.dot.emissive.set(e.dot),l.dot.emissiveIntensity=e.dotGlow;for(let t of[w,E])t.color.set(e.foil),t.emissive.set(e.foil),t.emissiveIntensity=e.foilGlow},power(e,t){l.icon.emissiveIntensity=t.icon*e,D.opacity=.16*t.lamp*e}}}},s4={dark:{alu:`#abbcd6`,steel:`#b3c4de`,bright:`#bcd0ee`,button:`#a0afc6`,base:`#2a2a2e`,dots:`#e4eaf4`,ink:`#121316`,print:`#d9dadc`,cart:`#7c0a15`,dotGlow:.1,glass:.6,sheen:.055,edge:`#fff4e4`,edgeA:.85,key:`#fff0de`,keyI:185,env:.74,shadow:.62,ao:.78,lamp:1},light:{alu:`#a0a3a8`,steel:`#a6a9ad`,bright:`#eef0f2`,button:`#9da0a5`,base:`#202023`,dots:`#f2f4f6`,ink:`#1a1b1d`,print:`#e8e9ea`,cart:`#8e0d18`,dotGlow:.05,glass:.16,sheen:.09,edge:`#ffffff`,edgeA:.8,key:`#fff8ee`,keyI:120,env:.72,shadow:.34,ao:.5,lamp:.7}},c4=[u2.x,u2.z],l4=[-194,147.5],u4=[-202,101],d4=[64,136],f4=[195,60],p4=[172,133],m4=[-195,-128],h4=[c4[0]+53,c4[1]-15],g4=[[-154.6,`33`],[-130.4,`45`]],_4=108,v4=164,y4=Math.PI*2;function b4(e,t,n){let r=y2(e,Math.round(e/453*353),(e,n)=>{e.scale(n/453,n/453),e.translate(226.5,176.5),t(e)},n);return r.repeat.set(1/453,1/353),r.offset.set(.5,.5),r}var x4=([e,t],n)=>new ad().absarc(e,-t,n,0,y4,!0),S4=([e,t],n,r,i)=>new ad(T2(n,r,i).getPoints(8).map(n=>n.set(n.x+e,n.y-t))),C4=(e,t=64,n=0)=>S2(e.flatMap(([e,t])=>[[e,n+t],[e,n+t]]),t),w4=(e,t,n)=>({depth:e-t*2,bevelSize:t,bevelOffset:-t,bevelThickness:t,bevelSegments:3,curveSegments:n});function T4({body:e,add:t},n){let r=new no,i=new no;r.position.set(0,64.6,-170),r.add(i),e.add(r);let a={transparent:!0,depthWrite:!1},o=b2({...a,color:`#000`,roughness:.06,blending:2}),s=b2({...a,metalness:.9,roughness:.3}),c=b2({...a,metalness:.9,roughness:.2,emissiveIntensity:.22}),l=new yc({...a,blending:2,side:2,map:y2(512,512,e=>{e.translate(256,256),e.rotate(-.62);for(let[t,n,r]of[[-206,90,.8],[-266,14,.6],[214,120,1],[296,18,.7]]){let i=e.createLinearGradient(t-n/2,0,t+n/2,0);for(let[e,t]of[[0,0],[.12,r],[1,0]])i.addColorStop(e,`rgba(255,255,255,${t})`);e.fillStyle=i,e.fillRect(t-n/2,-512,n,1024)}})}),u=(e,n,r,a,o,s,c=i)=>{let l=t(c,e,n,r,a,o,!1);return l.receiveShadow=!1,l.renderOrder=s,l},d=(e,t,n,r,i,a)=>{let o=e=>T2(442-e*2,343-e*2,6-e),s=o(e);s.holes.push(new ad(o(e+t).getPoints(8))),u(new df(s,{depth:n,bevelEnabled:!1,curveSegments:8}),i,0,r,171.5,a).rotation.x=-Math.PI/2};d(0,3,79,0,[s,o],10);for(let[e,t]of[[0,0],[0,78.2],[2.2,76]])d(e,.8,.8,t,c,12);for(let e of[-1,1])for(let t of[3,340])u($(.6,.6,78,8),c,e*218,39.5,t,12);let f=new gf(T2(436,337,3)),p=f.attributes.uv;for(let e=0;e<p.count;e++)p.setXY(e,p.getX(e)/442+.5,p.getY(e)/343+.5);u(f,l,0,78.6,171.5,11).rotation.x=-Math.PI/2;for(let i of[-172,172])t(e,x2(44,9,6.4,1.6),n.black,i,67.4,-159.8),t(e,x2(44,1.2,14,.5),n.black,i,63.6,-168),u(x2(38,17.4,2.6,1),n.black,i,8.8,4.3,0,r),u(x2(38,1.4,5,.5),n.black,i,.7,2.5,0,r),u($(1.3,1.3,48,16),n.steel,i,0,0,0,r).rotation.z=Math.PI/2;let m=[];return{setTheme(e){for(let t of[s.color,c.color,c.emissive,l.color])t.set(e.edge);m=[[o,e.glass],[l,e.sheen],[c,e.edgeA],[s,e.edgeA*.22]]},move(e){r.rotation.x=-1.27*(1-e*e*(3-2*e)),i.visible=e>0;for(let[t,n]of m)t.opacity=n*Math.min(1,e*4)}}}var E4={label:`シルバー`,note:`銀のアルミと透明カバーの名機`,palette:s4,build:function(e){let{body:t,platter:n,add:r}=e,i=b4(2048,e=>{e.fillStyle=e.strokeStyle=`#fff`,e.textBaseline=`middle`;let t=(t,n,r,i,{font:a=`600 ${i}px ${hy.gauge}`,align:o=`center`,gap:s=.3}={})=>{e.font=a,e.textAlign=o,e.letterSpacing=`${s}px`,e.fillText(t,n,r)},n=([t,n],r,i,a,o,s=0,c=y4)=>{for(let l=0;l<=a;l++){let u=s+(c-s)*l/a,d=l%o?r:r-(i-r)*.7;e.lineWidth=l%o?.35:.6,e.beginPath(),e.moveTo(t+Math.sin(u)*d,n+Math.cos(u)*d),e.lineTo(t+Math.sin(u)*i,n+Math.cos(u)*i),e.stroke()}};t(`RECORD FLOW`,64,152,0,{font:`700 11.5px Georgia,"Times New Roman",serif`,align:`left`,gap:.1}),t(`DIRECT DRIVE TURNTABLE SYSTEM   RF-33`,64.6,161.5,4,{align:`left`}),t(`START · STOP`,l4[0],l4[1]+1,5);for(let[n,r]of g4)t(r,n-5,162.2,4.6,{gap:0}),e.lineWidth=.5,e.strokeRect(n+2,161,5.6,1.8);let[r,i]=f4;e.lineWidth=.45,e.beginPath(),e.roundRect(r-11,i-_4/2-6,24,120,3),e.stroke();for(let n=-8;n<=8;n++){let a=i+n/16*92,o=n%4==0;e.fillRect(o?r-9:r-7,a-.3,o?5:3,.6),o&&t(n>0?`+${n}`:`${n}`,r-13,a+.2,4.4,{align:`right`,gap:0})}t(`PITCH ADJ.`,r+1,i+_4/2+11,3.4),t(`RESET`,p4[0],p4[1]+10.5,3.4),t(`POWER`,u4[0],u4[1]-4,3),n(u4,9.6,11.6,24,6),n(h4,6.4,8.8,14,2,-2.4,2.4),n(c4,32.6,35,90,5),e.lineWidth=.4,e.beginPath(),e.arc(...c4,49.5,0,7),e.stroke(),e.translate(...c4);for(let n=0;n<12;n++)t(`${n%6}`,0,29.2,3.6,{gap:0}),e.rotate(-y4/12)}),a=function(){let e=y2(512,512,(e,t,n)=>{let r=e.createImageData(t,n);for(let e=0;e<t*n;e++){let n=e%t,i=e/t|0;r.data.fill(236+20*(v2(n*.012,i*.93)-.5)+14*(v2(n*.05+7,i*1.7+31)-.5),e*4,e*4+3),r.data[e*4+3]=255}e.putImageData(r,0,0)});return e.wrapS=e.wrapT=ue,e.repeat.set(1/453,1/130),e.offset.set(.5,.5),e}(),o=()=>b2({map:i,transparent:!0,roughness:.6,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2}),s=(e,t)=>b2({color:e,emissive:t,emissiveIntensity:0}),c={alu:b2({metalness:.66,roughness:.44,map:a,roughnessMap:a,aoMap:b4(512,e=>{e.fillStyle=`#fff`,e.fillRect(-226.5,-176.5,453,353);for(let[[t,n],r,i,a]of[[[c2.x,0],v4,30,.8],[c4,45,16,.7],[u4,15,14,.7],[h4,10,10,.6],[d4,6,9,.6]]){let o=e.createRadialGradient(t,n,r-1,t,n,r+i);for(let e=0;e<=6;e++)o.addColorStop(e/6,`rgba(0,0,0,${a*(1-e/6)**2.2})`);e.fillStyle=o,e.fillRect(-226.5,-176.5,453,353)}},!1)}),steel:b2({metalness:.78,roughness:.34}),bright:b2({metalness:1,roughness:.16}),button:b2({metalness:.8,roughness:.46}),dots:b2({metalness:.75,roughness:.24}),base:b2({roughness:.52}),black:b2({color:`#111113`,roughness:.42,metalness:.2}),rubber:b2({color:`#101012`,roughness:.82}),brass:b2({color:`#d8b06a`,metalness:1,roughness:.3}),cart:b2({roughness:.14,emissive:`#c0101a`,emissiveIntensity:.05}),strobe:s(`#2a0a04`,`#ff4a1a`),led:s(`#240705`,`#ff3a1c`),green:s(`#06240f`,`#3dff7a`),white:s(`#3a3630`,`#ffe9c8`),ink:o(),print:o()},l=(e,n,i,a,o,[s,c]=[0,0],l=6)=>{let u=r(t,new df(e,w4(i-n,a,l)),o,s,63+n+a,c);return u.rotation.x=-Math.PI/2,u},u=(e,n,[i,a],o)=>r(t,C4(e,o,63),n,i,0,a),d=([e,n],i,a,o,s=c.ink)=>{let l=new mf(i,a),{uv:u,position:d}=l.attributes;for(let t=0;t<4;t++)u.setXY(t,e+d.getX(t),d.getY(t)-n);let f=r(t,l,s,e,63+o,n,!1);f.rotation.x=-Math.PI/2,f.receiveShadow=!1},f=T2(453,353,9);f.holes.push(x4([c2.x,0],167),S4(l4,45,41,3.5),S4([-142.5,162],50,11.5,2),S4(f4,5,_4,2.4),x4(p4,6.6),x4(m4,21)),l(f,-10,0,1.1,c.alu,[0,0],48),l(T2(450,350,8),-30,-10,1.6,c.base),l(T2(436,336,8),-52,-30,2.4,c.base);for(let e of[-176,176])for(let n of[-136,143])r(t,C4([[0,0],[24,0],[29,1],[30,4],[30,9],[27,12]]),c.rubber,e,0,n);d([0,0],453,353,.25);let p=[162.8,83.2],m=[152.6,91.9];r(n,C4([[160,56],[160,78.4],[163,78.4]],192),c.black),r(n,C4([[163,78.4],[v4,79.2],[v4,82],p],192),c.steel),r(n,S2([p,m],192),c.black),r(n,C4([m,[152,92.5],[150.6,92.5],[150,l2]],192),c.steel),r(n,C4(Array.from({length:31},(e,t)=>[Math.max(0,150.4-(t>>1)*10.2-t%2*9),l2-(t>>1)%2*.7]),96),c.rubber),r(n,C4([[3.5,90],[3.5,102],[2.6,104.4],[0,105]],32),c.steel),u([[6,-11],[6,27.5],[0,27.5]],c.steel,[c2.x,0],24);let h=[[203,.14,1.05],[209,.35,1.05],[216,.61,1.72],[223,.87,1.12]],g=new xl(new _f(4,10,2,0,y4,0,.252).translate(0,-3.88,0),c.dots,h.reduce((e,[t])=>e+t,0)),_=new to,v=Math.atan2(m[1]-p[1],p[0]-m[0]);_.rotation.order=`YXZ`;let y=0;for(let[e,t,n]of h)for(let r=0;r<e;r++){let i=r/e*y4,a=m[0]+(p[0]-m[0])*t;_.position.set(Math.sin(i)*a,m[1]+(p[1]-m[1])*t,Math.cos(i)*a),_.rotation.set(v,i,0),_.scale.set(n,1,n),_.updateMatrix(),g.setMatrixAt(y++,_.matrix)}g.receiveShadow=!0,n.add(g);let[b,x]=f4,S=l(T2(40,36,2.4),-9,3.4,.9,c.button,l4);d(l4,37,9,3.6);for(let[e]of g4)l(T2(23,9,1.2),-9,1.8,.6,c.button,[e,162]),d([e,162],21,7,2);r(t,x2(4.6,.8,1,.3),c.led,g4[0][0]+4.8,65,161.9,!1),l(T2(17,13,1.4),1.4,9.6,1.2,c.steel,f4);for(let e of[-1,1])r(t,x2(17.2,4,3.2,1),c.steel,b,72.4,x+e*4.6);r(t,x2(17.1,.8,1,.3),c.rubber,b,72.8,x,!1),r(t,$(1.5,1.5,1.4,20),c.green,b+10.8,63.4,x,!1),u([[5.4,-6],[5.4,1.6],[4.6,2.4],[0,2.4]],c.steel,p4),u([[19.4,-9],[19.4,1.2],[18.6,2],[15,2],[13,4.6],[5.4,4.6],[4.6,3.8],[4.2,0]],c.steel,m4);let C=([e,t])=>Math.atan2(c2.x-e,-t),w=([e,t],n,r)=>new Y(e+Math.sin(C([e,t]))*n,r,t+Math.cos(C([e,t]))*n),T=([e,n],i,a,o,s,c)=>r(t,new lu(i,i,a,24,1,!0,C([e,n])-s/2,s),c,e,63+o,n,!1);u([[15.6,0],[15.6,2],[15,3],[15,23],[14.2,24],[13.2,24],[13,23.2]],c.steel,u4,96),u([[13,23.3],[0,23.3]],c.black,u4),d(u4,25,25,23.6,c.print),T(u4,15.3,9,14,.84,c.strobe),u([[8.4,0],[8.4,.8],[7.8,1.4],[6.4,1.4],[6.4,23],[5.4,24],[0,24]],c.steel,d4),T(d4,6.7,5,17,1.2,c.white),function(e,t,n,r){let{body:i,yaw:a,arm:o,lever:s,add:c}=e,l=e=>(e.rotation.z=Math.PI/2,e);n([[47,0],[47,2],[45.8,3.2],[41,3.2],[40,1],[36,1]],t.steel,c4,128),n([[37.4,.6],[37.4,10],[36,11.6],[25,11.6]],t.black,c4,128),r(c4,69,69,11.8,t.print),n([[25.6,11],[25.6,18],[24.4,19.2],[22,19.2],[21.4,18.4],[20,18.4],[20,26]],t.steel,c4,96),n([[6,0],[6,31]],t.steel,c4,24),c(i,x2(6.5,4,19,1.8),t.black,c4[0]-25,77.6,c4[1]+25).rotation.y=-.7,c(a,C4([[23,-27],[23,-23],[22,-22],[0,-22]],96),t.steel);let u=new od().moveTo(-23,-22).lineTo(-15.5,-22).lineTo(-15.5,5).quadraticCurveTo(-15.5,10.5,-10,10.5).lineTo(10,10.5).quadraticCurveTo(15.5,10.5,15.5,5);u.lineTo(15.5,-22).lineTo(23,-22).lineTo(23,11).quadraticCurveTo(23,19,15,19).lineTo(-15,19).quadraticCurveTo(-23,19,-23,11).closePath(),c(a,new df(u,w4(17.4,1.2,8)),t.steel,0,0,-9),c(a,C4([[5.6,18.6],[5.6,19.8],[4.6,20.4],[3.4,20.4],[3.2,19.6],[0,19.6]],40),t.bright,0,0,-1.5),c(a,x2(5.4,.7,1.1,.3),t.rubber,0,19.9,-1.5,!1).rotation.y=.6;for(let e of[-1,1])l(c(a,$(4.6,4.6,2,32),t.black,e*23.4,0,-1.5)),l(c(a,$(2,2,2.6,6),t.bright,e*23.4,0,-1.5));c(o,x2(23,15,17,3),t.steel,0,0,-1.5),l(c(o,$(2.4,2.4,32,20),t.bright,0,0,-1.5)),w2(c(o,C4([[8.2,5],[8.2,11],[7.4,12],[7.4,20],[6.6,21],[5.4,25],[4.2,25]]),t.steel)),e.pipe({metal:t.steel}),e.rest({metal:t.steel,plate:t.steel,black:t.black}),w2(c(o,$(3.6,3.6,40,24),t.bright,0,0,-28)),w2(c(o,C4([[3.6,-47],[16.6,-47],[18.4,-45.4],[18.4,-28],[17.4,-27],[17.4,-26.4]],96),t.steel)),w2(c(o,C4([[17.4,-26.6],[17.8,-26],[17.8,-21.6],[16.8,-20.6],[3.6,-20.6]],96),t.black));let d=y2(1024,16,(e,t)=>{e.fillStyle=`#111113`,e.fillRect(0,0,t,16),e.fillStyle=`#e4e4e4`;for(let n=0;n<60;n++)e.fillRect(n/60*t,0,n%5?2.4:4.5,n%5?7:16)});w2(c(o,new lu(17.95,17.95,3.6,96,1,!0),b2({map:d,roughness:.5}),0,0,-23.8));let f=new no;f.position.copy(e4),f.rotation.y=-d2,o.add(f),w2(c(f,C4([[4.2,-6],[5.2,-6],[6.3,-5],[6.3,1],[5.6,1.6],[5.6,3],[6.3,3.6],[6.3,6],[5,7],[0,7]]),t.bright)),c(f,x2(14,4,24,1.4),t.black,0,.2,18),c(f,x2(19.6,11,17,1.6),t.black,0,-4.4,31);let p=[[2.1,.6],[2.1,2.3],[1.6,2.7],[0,2.7]];for(let[e,n,r]of[[t.brass,0,11],[t.steel,0,16.6],[t.steel,0,22.2],[t.bright,-6.4,30],[t.bright,6.4,30]])c(f,C4(p,24),e,n,n?-.6:0,r);let m=(e=>new od(e.map(([e,t])=>new J(e,t))))([[-6.4,0],[6.4,0],[5.8,4],[3.4,10.4],[1.5,10.4],[0,5.4],[-1.5,10.4],[-3.4,10.4],[-5.8,4]]);c(f,new df(m,{depth:4.4,bevelSize:.7,bevelThickness:.7,bevelSegments:2}),t.cart,0,-4.6,38.6).rotation.x=Math.PI/2+.16,c(f,new lu(.9,.15,13,10),t.bright,0,-15.5,44),c(f,new yf(new td(new Y(6,.5,26),new Y(17,.5,26),new Y(23,6,30)),20,1.3,10),t.steel);let h=[c4[0]+42,c4[1]+36];n([[7,0],[7,22],[6,23],[0,23]],t.steel,h),s.position.set(h[0],88,h[1]),s.rotation.y=.35,l(c(s,$(4.4,4.4,6,32),t.steel)),w2(c(s,$(1.5,1.7,14,16),t.bright,0,0,9)),w2(c(s,new su(3.6,16,8,20),t.black,0,0,25)).scale.z=.55,n([[12.4,0],[12.4,3],[11.4,4],[11.4,17],[10.4,18],[9.8,18]],t.steel,h4),n([[9.9,18.1],[0,18.1]],t.black,h4),r(h4,19,19,18.4,t.print)}(e,c,u,d);let E=T4(e,c),D=y2(128,128,e=>{let t=e.createRadialGradient(64,64,0,64,64,64);for(let e=0;e<=8;e++)t.addColorStop(e/8,`rgba(255,255,255,${(1-e/8)**3})`);e.fillStyle=t,e.fillRect(0,0,128,128)}),O=[[`#ff4a18`,.62,74,w(u4,24,99)],[`#35ff78`,.55,15,new Y(b+10.8,65.4,x)],[`#ffd9a0`,.34,58,w(d4,17,97)]].map(([e,n,i,a])=>{let o=new yc({color:e,map:D,transparent:!0,blending:2,depthWrite:!1,toneMapped:!1}),s=r(t,new mf(i,i),o,a.x,a.y,a.z,!1);return s.receiveShadow=!1,s.rotation.x=-.87,s.renderOrder=4,[o,n]});return{toggle:[S],lamp:{color:`#ff5a24`,intensity:.5,distance:.8,position:w(u4,22,93)},setTheme(e){for(let t of[`alu`,`steel`,`bright`,`button`,`base`,`dots`,`ink`,`print`,`cart`])c[t].color.set(e[t]);c.dots.emissive.set(e.dots),c.dots.emissiveIntensity=e.dotGlow,E.setTheme(e)},power(e,t){for(let[t,n]of[[c.strobe,5],[c.led,3],[c.green,2.6],[c.white,2.4]])t.emissiveIntensity=.1+n*e;for(let[n,r]of O)n.opacity=r*t.lamp*e},lid:E.move}}},e3={dark:{hot:`#dffaff`,cool:`#86e4f0`,deep:`#2b86b8`,day:0,veil:1,floor:.62,stone:`#040506`,gloss:1,metal:`#d2e6f4`,mark:`#dffbff`,lamp:1},light:{hot:`#0795aa`,cool:`#1fb6c8`,deep:`#8fdfe6`,day:1,veil:1.2,floor:.95,stone:`#050708`,gloss:.05,metal:`#d3d8dc`,mark:`#d5fafd`,lamp:.6,ao:.26,shadow:.26}},t3={x:209,z:82},n3=`
uniform float uT, uK, uTurn, uHover, uDay, uVeil, uFloor, uSeed, uSeat;
uniform vec3 uHot, uCool, uDeep, uPick;
varying vec3 vP, vCam;
float h3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) {
  vec3 i = floor(p), f = p - i; f *= f * (3. - 2. * f);
  vec2 e = vec2(0., 1.);
  return mix(mix(mix(h3(i), h3(i + e.yxx), f.x), mix(h3(i + e.xyx), h3(i + e.yyx), f.x), f.y),
             mix(mix(h3(i + e.xxy), h3(i + e.yxy), f.x), mix(h3(i + e.xyy), h3(i + e.yyy), f.x), f.y), f.z);
}
// a: 方位の単位ベクトル、y: 溝からの高さ、s: 層の種、d: 細い線の濃さ（斜めに見る所は縞になるので弱める）。奥ほど高く、手前は盤にかからない低さ
float veil(vec2 a, float y, float s, float d) {
  if (y < 0. || y > 150.) return 0.;
  float back = .5 - .5 * a.y;
  float soft = n3(vec3(a * 2.1 + 7., s + uT * .09));
  float fold = n3(vec3(a * 8. + 3., s * 3. + uT * .13));
  float tall = mix(18., 60., back) * (.45 + 1.1 * soft);
  float ray = n3(vec3(a * 34., s * 5. + uT * .10)); ray *= ray * ray;
  float fine = n3(vec3(a * 105., s * 7. + uT * .06)); fine = mix(.12, fine * fine * fine, d);
  float body = exp(-y / tall) * (.12 + .5 * fold * fold);
  body += (.55 * ray + .5 * fine) * exp(-y / (tall * (.7 + 1.5 * fold)));
  float lead = 1. - fract((atan(a.x, a.y) + uTurn) / 6.28318); // 盤と一緒に回り、後ろへ尾を引く明るみ
  body *= .85 + .55 * pow(lead, 5.) * smoothstep(1., .96, lead);
  return body * (1. - y / 150.);
}
// 高さごとの光の色。gleam は黒い鏡面の上の光で、昼も夜も明るい
vec3 tone(float y) { return mix(mix(uHot, uCool, smoothstep(0., 22., y)), uDeep, smoothstep(18., 110., y)); }
vec3 gleam(float y) { return mix(mix(vec3(.86, .98, 1.), vec3(.50, .89, .94), smoothstep(0., 20., y)), vec3(.15, .50, .70), smoothstep(16., 100., y)); }
// 水平な鏡の点 p に映るカーテン。盤の裏でさえぎられる光線は暗い
vec4 mirrored(vec3 p) {
  vec3 r = normalize(p - vCam); r.y = -r.y;
  vec2 d = p.xz + r.xz * (${l2.toFixed(1)} + uHover - p.y) / r.y;
  float under = p.y < 90. && length(d) < 150. ? (${l2.toFixed(1)} - p.y) / r.y : 1e4;
  vec3 col = vec3(0.); float sum = 0.;
  float A = dot(r.xz, r.xz), B = dot(p.xz, r.xz), C = dot(p.xz, p.xz) - ${30276 .toFixed(1)}, q = B * B - A * C;
  if (q > 0.) for (int i = 0; i < 2; i++) {
    float t = (-B + (i == 0 ? -1. : 1.) * sqrt(q)) / A;
    if (t <= 0. || t > under) continue;
    float y = p.y + r.y * t - ${24 .toFixed(1)}, face = sqrt(q / A) / ${174 .toFixed(1)};
    float v = veil((p.xz + r.xz * t) / ${174 .toFixed(1)}, y, 0., smoothstep(.45, .8, face)) * smoothstep(0., .5, face) * 1.7;
    col += gleam(y) * v; sum += v;
  }
  return vec4(col / max(sum, 1e-4), sum);
}`,r3={label:`ハロー`,note:`盤が光の輪の上に浮かぶ`,palette:e3,build:function(e){let{body:t,platter:n,arm:r,add:i}=e,a=Object.fromEntries([`uT`,`uK`,`uTurn`,`uHover`,`uDay`,`uVeil`,`uFloor`,`uSeat`].map(e=>[e,{value:0}]));Object.assign(a,{uHot:{value:new X},uCool:{value:new X},uDeep:{value:new X},uPick:{value:new Y(0,0,1)}});let o=(e,t=0)=>new tp({uniforms:{...a,uSeed:{value:t}},vertexShader:`
varying vec3 vP, vCam;
void main() {
  vP = position;
  vCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`,side:2,transparent:!0,depthWrite:!1,toneMapped:!1,blending:5,blendSrc:201,blendDst:205,fragmentShader:`${n3}
void main() {
  vec3 col = uCool; float a = 0.;
  float r = length(vP.xz); vec2 n = vP.xz / max(r, .001);
  ${e}
  a = clamp(a, 0., 1.);
  gl_FragColor = vec4(col * a, a * uDay);
  gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255. * step(.001, a);
}`}),s=(e,n,r,a,s)=>{let c=i(e,n,o(r,s),e===t?c2.x:0,0,0,!1);return c.receiveShadow=!1,c.renderOrder=a,c},c=(e,t,n)=>new hf(e,t,192,1).rotateX(-Math.PI/2).translate(0,n,0),l={stone:new ip({roughness:.05,ior:2.1,clearcoat:1,clearcoatRoughness:.02}),metal:b2({metalness:1,roughness:.2,emissive:`#8fdcec`,emissiveIntensity:0}),core:new yc({toneMapped:!1})},u=(e,t=0)=>{let n=e=>Math.sign(e)*Math.abs(e)**.72;return[178+n(Math.cos(e))*48/2,15.5+n(Math.sin(e))*8.5+t]};i(t,S2(Array.from({length:73},(e,t)=>u((t/72-.25)*Math.PI*2)),224),l.stone,c2.x,0,0),i(t,S2([[164,0],[164,8],[184,8],[184,0]],128),b2({color:`#020303`,roughness:1}),c2.x,0,0),s(t,c(0,460,1.6),`
    float haze = n3(vec3(n * 2.6, uT * .08)) * .5 + n3(vec3(vP.xz * .012, uT * .06)) * .5;
    float inner = exp(-max(0., ${154 .toFixed(1)} - r) / mix(26., 60., uDay)), outer = exp(-max(0., r - 190.) / 52.) * smoothstep(460., 300., r);
    float streak = n3(vec3(n * 22., uT * .08)) * .6 + n3(vec3(n * 60., uT * .06)) * .4;
    a = (r < ${174 .toFixed(1)} ? inner * mix(.45 + 1.1 * streak, .75 + .5 * streak, uDay) : outer * (.7 + .5 * streak)) * mix(.5 + .8 * haze, .8 + .3 * haze, uDay) * uFloor * uK;
    col = mix(mix(uCool, uDeep, .35 + .4 * smoothstep(0., .8, 1. - a)), vec3(.60, .93, .95), uDay * .85); // 昼は床より明るい色で、しみでなく光に見せる`,3),s(t,c(165,183,25.4),`
    float d = abs(r - ${174 .toFixed(1)}), px = fwidth(r);
    a = (.22 + .78 * uK) * (.35 + .65 * n3(vec3(n * 5., uT * .2))) * ((1. - smoothstep(.45, .45 + px * 1.5, d)) * .85 + exp(-d / 1.8) * .28 * smoothstep(9., 6., d));
    col = mix(vec3(.62, .93, .98), vec3(.90, 1., 1.), exp(-d));`,6),s(t,S2(Array.from({length:25},(e,t)=>u((.12+.76*t/24)*Math.PI,.8)),224),`
    vec4 m = mirrored(vP);
    float sky = uDay * .15 * pow(max(0., dot(n, vec2(-.6, -.8))), 2.) * smoothstep(154., 190., r); // 昼は窓の明るさを片側にだけ映す
    a = m.a * uK * .8 + sky; col = mix(vec3(.85, .93, .95), m.rgb, m.a * uK * .8 / max(a, 1e-4));`,5),[[173.1,0,.8],[174,11,.62],[174.9,23,.55]].forEach(([e,n,r],i)=>{s(t,new lu(e+5,e,150,224,1,!0).translate(0,99,0),`
      float y = vP.y - ${24 .toFixed(1)}, face = abs(dot(n, normalize(vCam.xz - vP.xz)));
      col = tone(y);
      a = veil(n, y, uSeed, smoothstep(.25, .6, face)) * uK * uVeil * ${r.toFixed(2)} * smoothstep(-.05, .45, face);`,7+i,n)});let d=s(n,c(146,166,c2.y-1.4),`
    float turnlight = .72 + .28 * n.x;
    col = mix(uHot, uCool, smoothstep(150., 156., r));
    a = (exp(-max(0., r - 150.) / .7) * .8 + exp(-max(0., r - 150.) / 4.) * .3) * turnlight * smoothstep(166., 158., r) * (.10 + .90 * uK) * uSeat;`,10),f=s(t,c(58,149,c2.y+1),`
    vec4 m = mirrored(vP);
    float rn = length(uPick.xy), dr = r - rn, side = dot(vP.xz, vec2(-uPick.y, uPick.x)) / rn, ahead = step(0., dot(vP.xz, uPick.xy));
    float arc = exp(-dr * dr / 1.1) * exp(-abs(side) / 13.) * .8 + exp(-dr * dr / 18.) * exp(-abs(side) / 18.) * .34;
    float spot = exp(-(dr * dr + side * side) / 1.8) + .28 * exp(-(dr * dr + side * side) / 30.);
    float beam = (arc + spot) * ahead * uPick.z;
    a = m.a * 2. * uSeat * uK * smoothstep(57., 70., r) + beam;
    col = mix(m.rgb, mix(vec3(.55, .93, 1.), vec3(1.), clamp(spot * uPick.z, 0., 1.)), beam / max(a, 1e-4));`,11),p=new Y(0,-22,230),m=new nd([[.2,0],[.9,7],[2,14],[3.3,21],[4.1,27],[3.8,32],[2.6,37.5],[1.2,42.5],[.5,47],[0,47.4]].map(([e,t])=>new J(e,t))).getPoints(72).map(e=>[Math.max(0,e.x),e.y]),h=[i(r,S2(m.filter(([,e])=>e>25),48),l.metal),s(r,S2(m.filter(([,e])=>e<25.5),48),`float face = abs(dot(n, normalize(vCam.xz - vP.xz))); col = vec3(.80, .96, 1.); a = .10 + .75 * pow(1. - face, 2.5);`,14),i(r,new vf(4,.42,10,48).rotateX(Math.PI/2).translate(0,25,0),l.metal,0,0,0,!1),i(r,new _f(1.5,20,14).scale(1,2.2,1).translate(0,20.5,0),l.core,0,0,0,!1)];for(let e of h)e.position.x=p.x,e.position.z=p.z;let g=[.32,1.5].map((e,t)=>{let n=i(r,new lu(e,e,43.5,16,1,!0).translate(0,20.25,0),o(t?`col = vec3(.55, .93, 1.); a = pow(abs(dot(n, normalize(vCam.xz - vP.xz))), 3.) * .32 * uPick.z;`:`col = vec3(1.); a = .95 * uPick.z;`),p.x,p.y,p.z,!1);return n.receiveShadow=!1,n.renderOrder=12+t,n}),_=new vf(13,1.7,16,96,Math.PI*1.5).rotateX(Math.PI/2).rotateY(Math.PI*.75),v=_.attributes.position;for(let e=0;e<v.count;e++){let t=v.getX(e),n=v.getZ(e),r=Math.hypot(t,n),i=Math.sin(_.attributes.uv.getX(e)*Math.PI)**.6,a=(13+(r-13)*i)/r;v.setXYZ(e,t*a,v.getY(e)*i,n*a)}let y=u2.x-230*Math.sin(p2),b=u2.z+230*Math.cos(p2),x=i(t,_,l.metal,y,c2.y+13+24+22,b),S=i(t,S2(new nd([[0,0],[22,0],[29,1.8],[33.5,5],[33,8.4],[27,11.6],[16,12.9],[0,13]].map(([e,t])=>new J(e,t))).getPoints(48).map(e=>[Math.max(0,e.x),Math.max(0,e.y)]),128).scale(1.32,1,.92),l.stone,t3.x,0,t3.z),C=e=>new yc({transparent:!0,depthWrite:!1,toneMapped:!1,opacity:0,map:y2(256,256,t=>{t.strokeStyle=t.fillStyle=`#fff`,t.shadowColor=`#fff`;for(let n of[34,12,0])t.shadowBlur=n,t.lineWidth=4,t.beginPath(),t.arc(128,128,82,0,7),t.stroke(),e(t)})}),w=[C(e=>{e.beginPath(),e.moveTo(112,98),e.lineTo(162,128),e.lineTo(112,158),e.closePath(),e.fill()}),C(e=>{e.fillRect(107,100,11,56),e.fillRect(138,100,11,56)})];return w.forEach((e,n)=>{i(t,new mf(30,30).rotateX(-Math.PI/2),e,t3.x,14+n*.2,t3.z,!1).renderOrder=6}),{toggle:[S],hover:0,shade:.3,foot:{w:385,d:385,round:!0,x:c2.x,z:0},lamp:{position:new Y(c2.x,58,20),color:`#9defff`,intensity:.5,distance:2},points:Array.from({length:10},(e,t)=>t/9-.5).map(e=>new Y(e*3.6,22+e*36,230+e*3)),setTheme(e){for(let[t,n]of[[`uHot`,`hot`],[`uCool`,`cool`],[`uDeep`,`deep`]])a[t].value.setStyle(e[n]).convertLinearToSRGB();a.uDay.value=e.day,a.uVeil.value=e.veil,a.uFloor.value=e.floor,l.stone.color.set(e.stone),l.stone.specularIntensity=l.stone.clearcoat=e.gloss,l.metal.color.set(e.metal);for(let t of w)t.color.set(e.mark)},power(e,t){let n=e*e*(3-2*e);a.uK.value=.1+.9*n,w[0].opacity=.75*(1-n),w[1].opacity=n,l.metal.emissiveIntensity=(.07+.11*n)*(1-t.day),l.core.color.set(t.cool).multiplyScalar(.25+.75*n)},spin(e){a.uTurn.value=e},tick(e,t){let n=t*t*(3-2*t),r=Math.sin(e*Math.PI/3)*2.4*n;a.uT.value=e,this.hover=a.uHover.value=d.position.y=f.position.y=r;for(let e of g)e.position.y=p.y+r;h.forEach(t=>{t.position.y=p.y+24+Math.sin(e*Math.PI/3-.7)*1.4*n}),x.position.y=c2.y+13+24+22+Math.sin(e*Math.PI/3-1.6)*1.6*n},needle({x:e,z:t,r:n,lift:r}){a.uPick.value.set(e-c2.x,t-c2.z,1-r),a.uSeat.value=Math.min(1,Math.max(0,(205-n)/50));for(let e of g)e.visible=r<1}}}},i3=Math.PI*2,a3=e.degToRad,o3=c2.x,s3=u2.x,c3=u2.z,l3=-24,u3=-14,d3=16,f3=new Y(160,77,54),p3=new Y(112,50,108),m3=new Y(o3,101,0),h3=[{r:188.5,tilt:9,low:-35,speed:.07,planets:[[1.9,5.5,`#f6ecdd`],[3.3,3.8,`#c03a22`],[5.4,4.8,`#1f7d78`]],orbit:.11},{r:177,tilt:13,low:25,speed:-.12,planets:[[2.7,4.9,`#1d4fc4`],[.4,3.6,`#d8a95a`],[4.6,3.2,`#e9e2d6`]],orbit:-.17},{r:167,tilt:11,low:-45,speed:.2,planets:[[1.2,3.8,`#b9c6dc`],[4.2,3.4,`#8a1f30`]],orbit:.27}],g3={dark:{brass:`#c8b083`,inlay:`#e6bf80`,inlayGlow:.16,sheen:.62,glint:`#ffd9a6`,pale:`#e3d6c0`,rimGlow:.42,mirror:.34,lamp:1,halo:1,saturn:`#efd9b4`,key:`#ffeedb`,env:.95},light:{brass:`#8f6e44`,inlay:`#c79c5c`,inlayGlow:.06,sheen:.34,glint:`#dfe6f4`,pale:`#a9967a`,rimGlow:.12,mirror:.26,lamp:.5,halo:.2,saturn:`#d8bd92`,env:.8}},_3=[`03113248 83715248`,`o462 0023446380`,`004180 084788 3137 5157`,`o231 124082 o651 764806`,`o261 35124072566887`,`1117 12213237 32415257 546374654878`,`05351340735585 0888`,`1117 12213237 324152576887 7687`,`0880 4080 8084 1357`,`012237 3351645738 o761`,`0321436183 0725476587`,`102418 806478 1474`],v3=[[`01213243 4345768343`,191,60],[`0326446782`,0,0],[`112417 504468 243444 1768`,206,4],[`404338 024385`,212,-58],[`301113247486 2426`,200,-82],[`2226666222 6284`,0,0],[`80615142434557777685`,188,-112]],y3=(e,t,n,r)=>{for(let i of t.split(` `)){let t=[...i.replace(`o`,``)].map(e=>e-4);if(e.beginPath(),i[0]===`o`)e.arc(t[0],t[1],t[2]+4,0,7);else{e.moveTo(t[0],t[1]);for(let r=2;r<t.length;r+=2)n&&r+2<t.length?e.quadraticCurveTo(t[r],t[r+1],(t[r]+t[r+2])/2,(t[r+1]+t[r+3])/2):e.lineTo(t[r],t[r+1])}if(e.stroke(),r)for(let n=0;n<t.length;n+=2)b3(e,t[n],t[n+1],r*(.55+v2(t[n]*3+n,t[n+1]*5)*.8))}};function b3(e,t,n,r){e.beginPath();for(let i=0;i<8;i++){let a=i/8*i3,o=i%2?r*.3:r;e.lineTo(t+Math.cos(a)*o,n+Math.sin(a)*o)}e.fill()}var x3=(e,t,n)=>y2(e,t,r=>{r.fillStyle=`#fff`,r.fillRect(0,0,e,t),r.fillStyle=r.strokeStyle=`#1d1005`,r.lineCap=`round`,n(r)}),S3=e=>y2(256,128,(t,n,r)=>{for(let i=0;i<r;i++)for(let r=0;r<n;r+=4){let a=Math.abs(r/n-.5)*9,o=v2(a*.3*e+4,i*.16+v2(a,i*.05)*3*e)*.7+v2(3,i*.5)*.3;t.fillStyle=`hsl(32 ${Math.round(22*(1-o))}% ${Math.round(100*(.56+.44*o))}%)`,t.fillRect(r,i,4,1)}});function C3(e,t){let n=e.index?e.toNonIndexed():e;n.computeVertexNormals();let{position:r,normal:i}=n.attributes,a=[0,1,2].map(()=>new Y),o=new Y,s=new Y;for(let e=0;e<r.count;e+=3)a.forEach((t,n)=>t.fromBufferAttribute(r,e+n)),o.copy(a[0]).add(a[1]).add(a[2]).divideScalar(3),a.forEach((n,r)=>{s.fromBufferAttribute(i,e+r).addScaledVector(n.sub(o),t).normalize(),i.setXYZ(e+r,s.x,s.y,s.z)});return n}function w3(e,t,n,r=16){let i=new yf(e,t,1,r),{position:a,normal:o}=i.attributes;for(let e=0;e<a.count;e++){let i=n(Math.floor(e/(r+1))/t)-1;a.setXYZ(e,a.getX(e)+o.getX(e)*i,a.getY(e)+o.getY(e)*i,a.getZ(e)+o.getZ(e)*i)}return i}var T3=`float hash(vec2 p) { vec3 q = fract(p.xyx * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`,E3=(e,t,n)=>new tp({uniforms:e,vertexShader:t,fragmentShader:n,transparent:!0,depthWrite:!1,blending:2,side:2}),e6=()=>E3({uR:{value:140},uA:{value:1},uSpin:{value:0},uTime:{value:0},uOn:{value:0}},`
uniform float uR, uA; varying vec3 vT;
void main() {
  float s = uv.x * 3.3 - .05, v = (uv.y * 2. - 1.) * (4. + 3.2 * uv.x), r = uR + v, a = uA + s;
  vT = vec3(s, v, r);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(r * cos(a), 0., r * sin(a), 1.);
}`,`${T3}
uniform float uA, uSpin, uTime, uOn; varying vec3 vT;
void main() {
  float s = max(vT.x, 0.), v = vT.y, end = 1. - smoothstep(1.8, 3.2, s), side = 1. - smoothstep(.75, 1., abs(v) / (4. + s));
  float core = exp(-v * v / (.35 + 1.6 * s)) * exp(-s * 1.15), soft = exp(-v * v / (5. + 7. * s)) * exp(-s * .8);
  vec2 q = vec2(fract((uA + vT.x - uSpin) / 6.28318531) * 760., vT.z / 1.15), id = floor(q);
  float h = hash(id), d = length(fract(q) - .5 - (vec2(hash(id + 7.), hash(id + 13.)) - .5) * .6);
  float grain = step(.72, h) * smoothstep(.36, .05, d) * (.5 + .5 * sin(uTime * (3. + 5. * h) + h * 40.));
  float spark = exp(-(vT.x * vT.x * vT.z * vT.z + v * v) / 5.);
  vec3 col = vec3(1., .56, .17) * soft * .24 + vec3(1., .66, .26) * core * .72 + vec3(1., .78, .42) * grain * side * exp(-s * .7) * .95;
  col = col * end * step(0., vT.x) + vec3(1., .82, .5) * spark;
  gl_FragColor = vec4(col * side * uOn * (1. - smoothstep(149., 150., vT.z)), 1.);
  #include <colorspace_fragment>
}`),t6=()=>E3({uTime:{value:0},uOn:{value:0}},`
attribute vec3 belt; uniform float uTime; varying vec3 vD;
void main() {
  float a = position.y + uTime * (.05 + .09 * belt.z), z = belt.z * 40.;
  vec3 p = vec3(cos(a) * position.x, position.z + 3. * sin(uTime * .6 + z) - belt.x * position.x * cos(a - belt.y), sin(a) * position.x);
  vec4 m = modelViewMatrix * vec4(p, 1.);
  m.xy += (uv - .5) * (2.6 + 5.5 * belt.z * belt.z) * length(modelViewMatrix[0].xyz);
  vD = vec3(uv, .45 + .55 * sin(uTime * (.8 + belt.z * 2.) + z));
  gl_Position = projectionMatrix * m;
}`,`
uniform float uOn; varying vec3 vD;
void main() {
  float d = length(vD.xy - .5) * 2.;
  gl_FragColor = vec4(vec3(1., .74, .36) * (exp(-d * d * 22.) * 1.6 + exp(-d * 5.) * .3) * (1. - smoothstep(.8, 1., d)) * vD.z * uOn, 1.);
  #include <colorspace_fragment>
}`),n6=()=>new tp({uniforms:{uK:{value:0},uDim:{value:.7}},vertexShader:`varying vec2 vM; void main() { vM = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`${T3}
uniform float uK, uDim; varying vec2 vM;
float field(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float s = 0., k = .54; for (int i = 0; i < 5; i++) { s += k * field(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; k *= .47; } return s; }
void main() {
  float r = min(length(vM), 1.), a = mix(1.85, .12, uK);
  vec3 n = vec3(vM.x, sqrt(1. - r * r), vM.y);
  float lit = smoothstep(-.04, .30, dot(n, normalize(vec3(sin(a), cos(a), -.25 * sin(a)))));
  float sea = smoothstep(.40, .64, fbm(vM * 1.5 + 6.2)), pit = fbm(vM * 7. + 1.) * .34;
  vec3 col = mix(vec3(1., .80, .47), vec3(.34, .21, .085), sea * .74 + pit) * (.45 + .55 * n.y);
  gl_FragColor = vec4(mix(vec3(.008, .0075, .010), col * mix(uDim, 1., uK), lit), 1.);
  #include <colorspace_fragment>
}`}),r6=()=>E3({uOn:{value:0}},`varying vec2 vM; void main() { vM = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,`
uniform float uOn; varying vec2 vM;
void main() { float d = length(vM); gl_FragColor = vec4(vec3(1., .66, .30) * exp(-d * 4.2) * smoothstep(.24, .31, d) * (1. - smoothstep(.7, 1., d)) * uOn, 1.); }`),i6={label:`アストラル`,note:`黒曜石と真鍮の天体儀`,palette:g3,build:function(e){let{body:t,platter:n,yaw:r,arm:i,lever:a,add:o}=e,s={stone:new ip({color:`#050506`,roughness:.07}),facet:new ip({color:`#050506`,roughness:.2}),brass:b2({metalness:1,roughness:.2}),band:b2({metalness:1,roughness:.26,map:x3(4096,40,e=>{for(let t of[1.5,11,38])e.fillRect(0,t,4096,1.3);for(let t=0;t<360;t++)e.fillRect(t/360*4096,2,1.6,t%5?5:9);_3.forEach((t,n)=>{let r=(n+.5)/12*4096;e.fillRect(n/12*4096-1.5,2,3,36),e.save(),e.translate(r,24.5),e.scale(2.7,2.5),e.lineWidth=.8,y3(e,t,!0),e.restore();for(let t=1;t<12;t++)Math.abs(t-6)>1&&b3(e,r+(t/12-.5)*341,24.5+(v2(n*5+t,3)-.5)*14,t%3?2:4.5)})})}),tick:b2({metalness:1,roughness:.24,map:x3(256,32,e=>{for(let t=0;t<10;t++)e.fillRect(t*25.6,4,2.4,t%5?10:24)})}),rim:b2({metalness:.55,roughness:.28,map:y2(1024,112,(e,t,n)=>{e.fillStyle=`#060608`,e.fillRect(0,0,t,n),e.fillStyle=e.strokeStyle=`#fff`,e.lineWidth=1.6;for(let r=0;r<48;r++)for(let[i,a]of[[11,3.2],[n-11,3.2]])e.beginPath(),e.arc((r+.5)/48*t,i,a,0,7),e.fill();let r=e=>[(e+.5+(v2(e*3.7,2)-.5)*.7)/26*t,30+v2(e*7.9,6)*52];for(let t=0;t<26;t++){let[n,i]=r(t);if(t%6!=5&&t<25){let[a,o]=r(t+1);e.globalAlpha=.5,e.beginPath(),e.moveTo(n,i),e.lineTo(a,o),e.stroke(),e.globalAlpha=1}b3(e,n,i,t%3?5.5:10)}})}),inlay:b2({metalness:1,roughness:.3,alphaMap:y2(2048,2048,(e,t)=>{e.fillStyle=`#000`,e.fillRect(0,0,t,t);let n=t/426;e.setTransform(n,0,0,n,t/2+(o3-l3)*n,t/2-u3*n),e.strokeStyle=e.fillStyle=`#fff`,e.lineCap=e.lineJoin=`round`;let r=(t,n,r=1,i=0,a=0)=>{e.globalAlpha=r,e.lineWidth=n,e.beginPath(),e.arc(i,a,t,0,7),e.stroke()},i=(t,n,r,i,a)=>{e.globalAlpha=a,e.lineWidth=i;let o=Math.cos(a3(t)),s=Math.sin(a3(t));e.beginPath(),e.moveTo(o*n,s*n),e.lineTo(o*r,s*r),e.stroke()},a=(t,n,r,i)=>{e.save(),e.rotate(a3(n)),e.translate(t,0),e.rotate(-Math.PI/2),e.scale(r,r),i(),e.restore()};r(164,.7),r(172,.35),r(205,.4,.5),r(238,.4,.5),r(196,.5,.5,30,-16),r(262,.4,.4,-46,30);for(let e=0;e<360;e+=2)i(e,164,e%30?e%10?168:171:175,e%10?.35:.6,1);for(let e=0;e<360;e+=15)i(e,176,300,.35,e%30?.24:.5);for(let[t,n]of[[208,1],[205,.4]]){e.globalAlpha=1,e.lineWidth=n,e.beginPath();for(let n=0;n<d3;n++){let r=(n+.5)/d3*i3;e.lineTo(l3-o3+Math.cos(r)*t,u3+Math.sin(r)*t)}e.closePath(),e.stroke()}for(let[t,n,r]of v3)n&&a(n,r,3.4,()=>{e.globalAlpha=.85,e.lineWidth=.12,y3(e,t,!1,.7)});for(let t=0;t<150;t++){let n=178+v2(t*7.3,1)*72,r=v2(t*3.1,9)*14;e.globalAlpha=.35+v2(t*5.7,4)*.6,b3(e,Math.cos(r)*n,Math.sin(r)*n,.5+v2(t*9.1,2)*1.1)}for(let t=-3;t<=3;t++)a(181,90+t*4,4.2,()=>{e.globalAlpha=.95,e.lineWidth=.09,e.beginPath(),e.arc(0,0,.8,0,7),e.stroke(),e.beginPath(),e.arc(0,0,.8,-Math.PI/2,Math.PI/2,t>0),e.ellipse(0,0,Math.abs(1-Math.abs(t)/1.5)*.8,.8,0,Math.PI/2,-Math.PI/2,Math.abs(t)>1.5==t<=0),e.fill()});for(let[e,t]of[[146,.9],[143,.35],[126,.35],[100,.7],[97,.35],[58,.35]])r(e,t);for(let e=0;e<360;e+=3)i(e,143,e%30?e%15?139:136:100,.4,.9);_3.forEach((t,n)=>a(116,15+n*30,2,()=>{e.globalAlpha=1,e.lineWidth=.42,y3(e,t,!0)}));for(let t=0;t<32;t++)a(0,t*11.25,1,()=>{e.globalAlpha=.9,e.lineWidth=.4,e.beginPath(),e.moveTo(-3.2,40),e.lineTo(0,t%2?72:92),e.lineTo(3.2,40),e.stroke()});v3.forEach(([t],n)=>a(80,n*51+20,2,()=>{e.globalAlpha=.35,e.lineWidth=.12,y3(e,t,!1,.6)}))},!1),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2}),black:new ip({color:`#08080a`,roughness:.22,clearcoat:1,clearcoatRoughness:.06}),planet:new ip({roughness:.28,clearcoat:1,clearcoatRoughness:.04,map:S3(1)}),saturn:b2({metalness:.1,roughness:.34,map:S3(.12)}),jewel:new ip({color:`#0b2a78`,emissive:`#1a4cff`,emissiveIntensity:.12,roughness:.05,clearcoat:1}),sun:b2({color:`#d49a44`,metalness:1,roughness:.25,emissive:`#ffae42`,emissiveIntensity:0})};s.rim.emissiveMap=s.rim.map;for(let[e,t]of[[s.tick,72],[s.rim,4]])e.map.wrapS=ue,e.map.repeat.set(t,1);let c=e6(),l=t6(),u=n6(),d=r6(),f=new cu(213,d3,Math.PI/d3).rotateX(-Math.PI/2),p=o(t,f,s.stone,l3,50,u3,!1);p.renderOrder=-5,o(t,function(){let e=(e,t,n)=>[l3+e*Math.cos(a3(n)),t,u3+e*Math.sin(a3(n))],t=[],n=180/d3;for(let r=n;r<360;r+=n*2){let i=e(213,50,r),a=e(213,50,r+n*2),o=e(218.5,44.5,r-n),s=e(218.5,44.5,r+n),c=e(227,34,r),l=e(227,34,r+n),u=e(227,34,r+n*2);t.push(...i,...a,...s,...i,...s,...c,...o,...i,...c,...c,...s,...l,...s,...u,...l)}let r=new sc;return r.setAttribute(`position`,new Z(t,3)),r.setAttribute(`uv`,new Z(new Float32Array(t.length/3*2),2)),C3(r,.006)}(),s.facet),o(t,C3(C2([[190,0],[192,6],[207,8],[227,20],[227,32]],32),.004),s.facet,l3,0,u3),o(t,S2([-70,-40,-10,20,50,80].map(e=>[226.4+2*Math.cos(a3(e)),32.6+2*Math.sin(a3(e))]),32),s.brass,l3,0,u3),o(t,f,s.inlay,l3,50.25,u3,!1),o(t,$(150,150,12,96),s.black,o3,56,0),o(t,$(6,6,25,24),s.brass,o3,73.5,0),o(n,C2([[155,60],[157,60.4],[157,61.8],[156.4,62.4]],192),s.brass),o(n,S2([[156.4,62.4],[152.4,87.9]],192),s.rim),o(n,C2([[152.4,87.9],[153,88.5],[152.4,90.5],[151.2,91.1],[150.2,90.5]],192),s.brass),o(n,$(150.2,150.2,3,128),s.black,0,l2-1.5,0,!1);let m=new cu(149.5,96).rotateX(-Math.PI/2),h=m.attributes.uv,g=m.attributes.position;for(let e=0;e<h.count;e++)h.setXY(e,(g.getX(e)+o3-l3)/426+.5,.5-(g.getZ(e)-u3)/426);o(n,m,s.inlay,0,l2,0,!1),o(n,$(3.3,3.3,10,24),s.sun,0,c2.y-3,0,!1),o(n,new _f(3.3,24,16),s.sun,0,c2.y+4.6,0,!1);let _=new od;for(let e=0;e<32;e++){let t=e/32*i3,n=e%2?4.2:e%4?6:8.2;_.lineTo(Math.cos(t)*n,Math.sin(t)*n)}let v=new no;v.position.y=c2.y+2,n.add(v),o(v,new df(_,{depth:.6,bevelEnabled:!0,bevelSize:.3,bevelThickness:.3,bevelSegments:1}).rotateX(-Math.PI/2),s.sun,0,0,0,!1);let y=new _f(1,28,16),b=new Y(0,1,0),x=new Ei,S=h3.map(({r:e,tilt:n,low:r,planets:i},a)=>{let c=new no,l=new no,u=new no,d=Math.tan(a3(n));if(c.position.copy(m3),c.quaternion.setFromUnitVectors(b,new Y(d*Math.cos(a3(r)),1,d*Math.sin(a3(r))).normalize()),c.add(l,u),t.add(c),a===0)o(l,S2([[4.4,.9],[2.2,1.35],[0,1.5],[-2.2,1.35],[-4.4,.9]].map(([t,n])=>[e+t,n]),192),s.band),o(l,C2([[e-4.4,-1],[e+4.4,-1],[e+5,-.4],[e+5,.6],[e+4.4,1.1]],192),s.brass),o(l,C2([[e-4.4,1.1],[e-5,.6],[e-5,-.4],[e-4.4,-1]],192),s.brass);else if(a===1){o(l,new vf(e,1.35,10,192).rotateX(Math.PI/2),s.brass);for(let t=0;t<12;t++)o(l,y,s.brass,Math.cos(t*a3(30))*e,0,Math.sin(t*a3(30))*e).scale.setScalar(t%3?2:2.8)}else o(l,S2([[e+.7,-3.6],[e+.7,3.6]],192),s.tick),o(l,S2([[e-.7,3.6],[e-.7,-3.6]],192),s.tick),o(l,C2([[e+.7,3.4],[e+1.1,3.6],[e+1.1,4.2],[e-1.1,4.2],[e-1.1,3.6],[e-.7,3.4]],192),s.brass);let f=new xl(y,s.planet,i.length);return i.forEach(([t,n,r],i)=>{f.setMatrixAt(i,x.makeRotationZ(.5).scale(new Y(n,n,n)).setPosition(Math.cos(t)*e,0,Math.sin(t)*e)),f.setColorAt(i,new X(r)),o(u,new vf(n*1.01,.45,6,32),s.brass,Math.cos(t)*e,0,Math.sin(t)*e,!1).rotation.set(Math.PI/2,.5,0)}),u.add(f),{hoop:l,course:u}});o(t,C2([[24,50],[24,52],[22.8,53],[15,53]],96),s.brass,s3,0,c3),o(t,S2([[22.4,53],[16.4,55.2]],96),s.tick,s3,0,c3,!1),o(t,S2([[16.6,55],[15.6,56.4],[8.4,57.6],[6.4,61],[5,70],[5.4,84],[7.4,88]],64),s.black,s3,0,c3);for(let[e,n]of[[7.2,61],[6.6,74],[8.6,88.5]])o(t,new vf(e-1.2,1.5,12,48).rotateX(Math.PI/2),s.brass,s3,n,c3);o(r,$(8,6,7.5,48),s.brass,0,-24.25,0),o(r,new vf(19,1.7,16,96),s.brass);for(let e of[-1,1])o(r,new _f(2.8,20,14),s.brass,e*19,0,0);o(r,new _f(2.3,20,14),s.brass,0,21.4,0),o(i,new vf(14,1.2,14,80).rotateX(Math.PI/2),s.brass),o(i,$(1.2,1.2,38,16).rotateZ(Math.PI/2),s.brass),o(i,new _f(8.2,32,20),s.black),o(i,new vf(8.2,.7,10,64),s.brass);let C=t4();w2(o(i,$(3.4,4,9,32),s.brass,0,0,11)),o(i,w3(C,100,e=>3.3-1.1*e),s.brass);for(let[e,t,n]of[[.02,5,5],[.06,1.6,4.4],[.3,1.2,4],[.335,5,3.9],[.37,1.2,4],[.97,6,3.6]]){let r=o(i,$(n,n,t,32),t>3?s.black:s.brass);r.position.copy(C.getPointAt(e)),r.quaternion.setFromUnitVectors(b,C.getTangentAt(e))}w2(o(i,$(2.2,2.2,66,24),s.brass,0,0,-36)),o(i,new _f(2.8,20,14),s.brass,0,0,-69);let w=new no;w.position.z=-45,w.rotation.set(-.3,0,-.42),i.add(w),o(w,new _f(14,40,24),s.saturn);for(let[e,t]of[[18,21.6],[22.6,27.2],[28,29.2]])o(w,C2([[e,-.35],[t,-.35],[t,.35],[e,.35],[e,-.35]],96),s.brass);let T=new no;T.position.copy(e4),T.rotation.y=-d2,i.add(T);let E=e=>{let t=new od;return t.moveTo(0,2-e),t.bezierCurveTo(4+e,8,8.4+e,18,8+e,32),t.bezierCurveTo(7.6+e,44,3+e,50,0,54+e),t.bezierCurveTo(-3-e,50,-7.6-e,44,-8-e,32),t.bezierCurveTo(-8.4-e,18,-4-e,8,0,2-e),t},D=(e,t,n,r)=>o(T,new df(E(e),{depth:t,bevelEnabled:!0,bevelSize:.5,bevelThickness:.5,bevelSegments:2,curveSegments:20}).rotateX(Math.PI/2),n,0,r,0);D(.5,.8,s.brass,0),D(-.7,1.4,s.black,1.6),w2(o(T,$(2.4,2.4,14,24),s.brass,0,0,5)),o(T,new _f(4.3,32,12,0,i3,0,Math.PI/2),s.jewel,0,1.8,31).scale.y=.8,o(T,new vf(4.5,.7,10,48).rotateX(Math.PI/2),s.brass,0,2.2,31);for(let e of[17,42.5])o(T,new _f(1.1,16,10),s.brass,0,2.2,e);o(T,x2(10,11,20,1.6),s.black,0,-6.5,33),o(T,x2(10.8,1.4,20.8,.6),s.brass,0,-5,33),o(T,x2(6,5,12,1),s.brass,0,-13,40.5),o(T,new lu(.9,.12,7,12),s.brass,0,-18.5,44),o(T,w3(new td(new Y(6,.4,38),new Y(17,-1,38),new Y(20,7,42)),24,e=>1.2-.5*e,10),s.brass),o(T,new _f(1.9,20,14),s.brass,20,8,42);let O=s3+C.getSpacedPoints(200).reduce((e,t)=>Math.abs(t.z-100)<Math.abs(e.z-100)?t:e).x*Math.cos(p2)-100*Math.sin(p2),k=c3+100*Math.cos(p2);o(t,w3(new yu([[39,50],[39.5,78],[38,101],[29,114],[18,119.5],[7,121.4]].map(([e,t])=>new Y(O+e,t,k))),60,e=>2.4-1.1*e),s.brass),o(t,S2([[8,50],[7.4,52.4],[3.4,54.4],[2.5,59]],40),s.brass,O+39,0,k),o(t,function(e,t,n){let r=new od,i=e*.8,a=Math.hypot(i,5.38),o=Math.atan2(5.38,i);return r.absarc(0,0,e,Math.PI-Math.atan2(2.88,i),i3+Math.atan2(2.88,i),!1),r.absarc(0,-2.5,a,i3+o,Math.PI-o,!0),new df(r,{depth:n,bevelEnabled:!0,bevelSize:.25,bevelThickness:.4,bevelSegments:2,curveSegments:32}).translate(0,0,-.8)}(4.8,2.5,1.6),s.brass,O,121.7,k).rotation.z=1.5,o(t,S2([[8,50],[7.4,52.4],[3.6,54.4],[2.6,62],[2.6,76]],40),s.brass,f3.x,0,f3.z),a.position.copy(f3),o(a,new _f(4,24,16),s.black),o(a,new lu(.8,1.4,26,12).rotateX(Math.PI/2),s.brass,0,0,14),o(a,new _f(2.8,20,14),s.brass,0,0,28),o(t,C2([[22,50],[21.4,52.6],[19.6,53.8],[17.4,53],[17.4,50]],96),s.brass,p3.x,0,p3.z);for(let e=0;e<24;e++)o(t,new _f(.75,10,6),s.black,p3.x+Math.cos(e*a3(15))*19.8,53.4,p3.z+Math.sin(e*a3(15))*19.8,!1);let A=o(t,new _f(1,48,16,0,i3,0,Math.PI/2),u,p3.x,50.6,p3.z,!1);A.scale.set(17.2,5,17.2),o(t,new mf(130,130).rotateX(-Math.PI/2),d,p3.x,57,p3.z,!1).renderOrder=3;let j={position:[],belt:[],uv:[]},M=[];for(let e=0;e<170;e++){let t=t=>v2(e*12.7+t*31,t*5.3+2),{tilt:n,low:r}=h3[e%2];for(let[e,i]of[[0,0],[1,0],[1,1],[0,1]])j.position.push(166+t(1)*62,t(2)*40,(t(3)-.5)*34),j.belt.push(Math.tan(a3(n)),a3(r),t(4)),j.uv.push(e,i);M.push(...[0,1,2,0,2,3].map(t=>e*4+t))}let N=new sc().setIndex(M);for(let[e,t]of Object.entries(j))N.setAttribute(e,new Z(t,e===`uv`?2:3));let P=[o(t,N,l,m3.x,m3.y,0,!1),o(t,new mf(1,1,128,1),c,o3,c2.y+.6,0,!1)];for(let e of P)e.frustumCulled=!1,e.renderOrder=4;t.traverse(e=>{e.isMesh&&e.material.isShaderMaterial&&(e.receiveShadow=!1)});for(let e of[t,n,r,i,w,T,a,v,...S.flatMap(e=>[e.hoop,e.course])]){let t=new Map;for(let n of[...e.children])if(n.isMesh&&!n.isInstancedMesh&&!n.material.isShaderMaterial&&n!==p&&n.material!==s.inlay){n.updateMatrix();let r=(n.geometry.index?n.geometry.toNonIndexed():n.geometry.clone()).applyMatrix4(n.matrix);t.set(n.material,[...t.get(n.material)??[],r]),e.remove(n)}for(let[n,r]of t)o(e,uy(r),n)}let F=new Map([s.brass,s.band,s.tick,s.rim,s.planet,s.saturn,s.sun].map(e=>[e,e.clone()])),I=new no,ee=[];I.scale.y=-1,I.position.y=100,t.add(I);for(let e of[n,r,...S.map(e=>e.hoop.parent)]){let t=e.clone();I.add(t);let n=[],r=[];e.traverse(e=>n.push(e)),t.traverse(e=>r.push(e)),n.forEach((e,t)=>{if(!e.isMesh){ee.push([e,r[t]]);return}let n=F.get(e.material);n?Object.assign(r[t],{material:n,castShadow:!1,receiveShadow:!1,renderOrder:-4}):r[t].removeFromParent()})}let te=()=>{for(let[e,t]of ee)t.quaternion.copy(e.quaternion),t.scale.copy(e.scale)},L=0,R=0,ne=()=>{c.uniforms.uOn.value=L*R,v.scale.setScalar(.34+.66*L*R)};return{toggle:[A],lamp:{color:`#ffb765`,intensity:1.5,distance:2.6,position:new Y(o3,126,0)},foot:{w:442,d:442,round:!0,x:l3,z:u3},setTheme(e){for(let t of[`brass`,`band`])s[t].color.set(e.brass);s.tick.color.set(e.pale);for(let t of[s.stone,s.facet,s.black])t.specularIntensity=e.sheen;for(let t of[s.stone,s.facet])t.specularColor.set(e.glint);s.black.clearcoat=e.sheen,s.saturn.color.set(e.saturn),s.inlay.color.set(e.inlay),s.inlay.emissive.set(e.inlay),s.inlay.emissiveIntensity=e.inlayGlow,s.rim.color.set(e.inlay),s.rim.emissive.set(e.inlay),s.rim.emissiveIntensity=e.rimGlow;for(let[t,n]of F)Object.assign(n.copy(t),{blending:2,depthFunc:6,depthWrite:!1,opacity:e.mirror})},power(e,t){L=e,s.sun.emissiveIntensity=.55*e,u.uniforms.uK.value=e,d.uniforms.uOn.value=.8*e*t.halo,l.uniforms.uOn.value=(.3+.7*e)*t.halo,ne()},spin(e){c.uniforms.uSpin.value=e,te()},tick(e){S.forEach(({hoop:t,course:n},r)=>{t.rotation.y=e*h3[r].speed,n.rotation.y=e*h3[r].orbit}),l.uniforms.uTime.value=c.uniforms.uTime.value=e,te()},needle({x:e,z:t,r:n,lift:r}){let i=c.uniforms;i.uR.value=n,i.uA.value=Math.atan2(t,e-o3),R=(1-r)**2,ne(),te()}}}},a6={dark:{brass:`#e6bd74`,rose:`#e0967a`,steel:`#d5d9e0`,gold:`#f0d08e`,blue:`#3558e6`,ruby:`#d0123a`,plate:`#5a5560`,bridge:`#bdbac6`,slot:`#0b0d18`,edge:`#ffdcae`,body:.012,line:.34,rim:.12,gain:1,face:.25,sheen:.022,fibreA:`#ffa23c`,fibreB:`#62dfce`,tube:.22,pool:.36,glow:`#ff9a3c`,metalness:.72,key:`#ffe2bd`,keyI:135,env:.95,shadow:.5,ao:.6,lamp:1},light:{brass:`#d9a441`,rose:`#cf8159`,steel:`#b4bac2`,gold:`#e3b85c`,blue:`#1d3fc4`,ruby:`#c4123a`,plate:`#727a86`,bridge:`#a6adb7`,slot:`#16181f`,edge:`#34525c`,body:.02,line:.6,rim:.3,gain:.6,face:.06,sheen:.022,fibreA:`#ff8a1e`,fibreB:`#17b9a6`,tube:.4,pool:.12,glow:`#ffc27a`,metalness:.86,key:`#fff6e8`,keyI:135,env:.6,shadow:.24,ao:.3,lamp:.25}},o6=Math.PI*2,s6=52.4;function c6(e,t,n){let r=n*Math.PI/180,i=e.n+t,a=(r-e.phi)*e.n/o6;return{n:t,x:e.x+i*Math.cos(r),z:e.z-i*Math.sin(r),rate:-e.rate*e.n/t,phi:r+Math.PI-(.5-a)*o6/t}}function l6({n:e,phi:t},n=1){let r=[[-.33,-2.5],[-.235,0],[-.12,2],[.12,2],[.235,0],[.33,-2.5]];return Array.from({length:e},(i,a)=>r.map(([r,i])=>{let o=t+(a+r)/e*o6,s=e+n*i;return new J(s*Math.cos(o),s*Math.sin(o))})).flat()}var u6=(e,t,n=.7)=>new df(e,{depth:t-n*2,bevelThickness:n,bevelSize:n,bevelOffset:-n,bevelSegments:1,curveSegments:14}).rotateX(-Math.PI/2).translate(0,n-t/2,0);function d6(e,{hub:t,out:n,spokes:r,arm:i,twist:a=0,x:o=0,y:s=0}){let c=(e,t)=>new J(o+e*Math.cos(t),s+e*Math.sin(t)),l=a?7:1;for(let o=0;o<r;o++){let s=[],u=(e,s)=>{let c=t+(n-t)*s;return[c,(o+(e<0))/r*o6+e*i/2/c+a*s*s]};for(let e=0;e<=l;e++)s.push(c(...u(1,e/l)));for(let[e,r,i]of[[n,1,1],[t,0,-1]]){let[,t]=u(i,r),[,n]=u(-i,r);for(let r=1;r<9;r++)s.push(c(e,t+(n-t)*r/9));if(i>0)for(let e=l;e>=0;e--)s.push(c(...u(-1,e/l)))}e.holes.push(new ad(s))}}function f6(e,{rim:t=7,hub:n=8,spokes:r=5,arm:i=4,twist:a=0,h:o=5}={}){let s=new od(l6(e));return d6(s,{hub:n,out:e.n-t,spokes:r,arm:i,twist:a}),u6(s,o)}function p6(e,t,{ra:n=9,rb:r=9,waist:i=1.5,bow:a=0,h:o=3.4}={}){let s=e.x,c=-e.z,l=t.x,u=-t.z,d=Math.atan2(u-c,l-s),f=-Math.sin(d),p=Math.cos(d),m=new od,h=e=>[(s+l)/2+f*(a+e*i),(c+u)/2+p*(a+e*i)];return m.absarc(s,c,n,d+Math.PI/2,d+Math.PI*1.5),m.quadraticCurveTo(...h(-1),l-f*r,u-p*r),m.absarc(l,u,r,d-Math.PI/2,d+Math.PI/2),m.quadraticCurveTo(...h(1),s+f*n,c+p*n),u6(m,o,.9)}var m6=e=>uy(e.map(e=>e.index?e.toNonIndexed():e));function h6(e){let t=b2({roughness:.27,...e});return t.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vOut; varying vec2 vRing;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vOut = normalMatrix * vec3(position.x, 0., position.z); vRing = vec2(length(position.xz), normal.y);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vOut; varying vec2 vRing;`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
if (vRing.y > .9) normal = normalize(normal + normalize(vOut) * (.07 + .06 * sin(vRing.x * 2.1) + .04 * sin(vRing.x * 3.7)));`)},t}function g6(e,t=`y`){let n=b2({color:`#000`,roughness:.05,transparent:!0,depthWrite:!1,side:2,forceSinglePass:!0,blending:5,blendSrc:201,blendDst:205});return n.customProgramCacheKey=()=>`skeleton-glass-${t}`,n.onBeforeCompile=n=>{Object.assign(n.uniforms,e),n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vLocal; varying float vUp;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vLocal = position; vUp = normal.${t};`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vLocal; varying float vUp;
uniform vec3 uEdge; uniform vec4 uGlass; uniform float uSheen, uFace, uOn;`).replace(`#include <opaque_fragment>`,`
        float cut = smoothstep(.45, 1., 4. * vUp * vUp * (1. - vUp * vUp));
        float grazing = pow(1. - saturate(abs(dot(normal, normalize(vViewPosition)))), 3.);
        float streak = vLocal.x * .8 + vLocal.z + vLocal.y;
        float sheen = uSheen * step(.99, vUp) * (smoothstep(94., 97., streak) * smoothstep(135., 128., streak) + smoothstep(142., 144., streak) * smoothstep(152., 150., streak));
        float a = uGlass.x + uGlass.y * cut + uGlass.z * grazing;
        vec3 lit = outgoingLight * (uFace + uGlass.w * cut) + uEdge * a * (.75 + .5 * uOn) + sheen;
        gl_FragColor = vec4(lit, saturate(a + sheen));`)},n}var _6=(e,t)=>new tp({name:t?`halo`:`fibre`,uniforms:e,transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,vertexShader:`attribute float hue; varying vec3 vN, vV; varying vec2 vUv; varying float vHue;
    void main() { vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -p.xyz; vUv = uv; vHue = hue; gl_Position = projectionMatrix * p; }`,fragmentShader:`varying vec3 vN, vV; varying vec2 vUv; varying float vHue; uniform vec3 uA, uB; uniform float uT, uOn, uTube;
    void main() {
      float facing = abs(dot(normalize(vN), normalize(vV)));
      float p = fract((vUv.x - uT * 46.) / 58. + vHue * .37), q = (p - .8) * 14., grain = exp(-q * q) + .5 * exp((p - .8) * 7.) * step(p, .8);
      vec3 hue = mix(uA, uB, vHue);
      ${t?`float g = facing * facing * facing * uOn * (.05 + .42 * grain); gl_FragColor = vec4(hue * g, g * .3);`:`float rim = pow(1. - facing, 1.5), a = uTube * (.6 + rim);
      gl_FragColor = vec4(mix(hue, vec3(1.), .55) * a + (hue * (.26 + 1.3 * grain) + vec3(.7) * grain * grain) * facing * uOn, saturate(a + .5 * uOn));`}
      #include <colorspace_fragment>
    }`}),v6={walnut:o4,silver:E4,halo:r3,astral:i6,skeleton:{label:`スケルトン`,note:`ガラスの箱で歯車が回る`,palette:a6,build:function(e){let{body:t,platter:n,arm:r,add:i}=e,a={brass:h6({roughness:.24}),rose:h6(),steel:h6({roughness:.22}),gold:b2({roughness:.18}),blue:b2({roughness:.2}),ruby:b2({roughness:.08,emissiveIntensity:.35}),slot:b2({roughness:.5,metalness:.4}),plate:b2({roughness:.36}),bridge:b2({roughness:.24})},o={uEdge:{value:new X},uGlass:{value:[0,0,0,0]},uSheen:{value:0},uFace:{value:0},uTubeGlass:{value:[0,0,0,0]},uOn:{value:0},uT:{value:0},uA:{value:new X},uB:{value:new X},uTube:{value:0}},s=g6(o),c={},l=(e,t,n=0,r=0,i=0)=>(c[e]??=[]).push(t.translate(n,r,i)),u=(e,n,r,a,o,c=t,l=s)=>{let u=i(c,e,l,n,r,a,!1);return u.receiveShadow=!1,u.renderOrder=o,u},d=(e,t,n,r=3.2)=>{l(`blue`,S2([[r,0],[r,1.4],[r-.6,2],[0,2]],20),e,t,n),l(`slot`,new ou(r*1.9,.6,.9).rotateY(e+n),e,t+1.85,n)},f=()=>({gold:S2([[5.6,0],[5.6,.7],[4.9,1.6],[4,1.6],[3.5,.2]],24),ruby:S2([[3.8,.5],[3.1,1.3],[1.9,1.3],[.9,.5]],24)}),p=(e,t,n)=>{for(let[r,i]of Object.entries(f()))l(r,i,e,t,n);l(`steel`,$(.9,.9,1.6,12),e,t+.3,n)},m=({x:e,z:t},n,r=1.8)=>l(`steel`,$(r,r,n-22,16),e,(n+22)/2,t),h=[],g=[],_=(e,n,r,o)=>(h.push([i(t,f6(e,o),a[n],e.x,r,e.z,!1),e.rate]),g.push(e),e),v=(e,t)=>({...e,n:t,phi:0}),y=_({n:24,x:c2.x,z:0,rate:-1,phi:0},`steel`,31,{spokes:0}),b=[90,210,330].map(e=>_(c6(y,48,e),`rose`,31,{twist:.55,arm:5})),x={n:120,phi:Math.PI/2-((Math.PI/2-b[0].phi)*48/o6+.5)*o6/120},S={n:136,x:c2.x,z:0,rate:b[0].rate*48/120,phi:0},C=new od(l6(S));C.holes.push(new ad(l6(x,-1))),h.push([i(t,u6(C,6),a.brass,S.x,31,0,!1),S.rate]),g.push(S);let w=_(c6(S,44,-41.8),`brass`,31,{spokes:6}),T=_(c6(_(v(w,32),`steel`,40,{spokes:5,twist:.7,rim:6}),28,-6.7),`rose`,40,{spokes:4}),E=_(c6(T,24,52.8),`steel`,40,{spokes:4,rim:5.5,arm:3.4}),D=_(c6(_(v(E,42),`brass`,31,{spokes:5,twist:-.6}),20,86.8),`steel`,31,{spokes:5,rim:4.5,hub:5.5,arm:2.6}),O=_(c6(w,14,211.2),`steel`,31,{spokes:0}),k=_(c6(S,32,51.896),`rose`,31,{spokes:5}),A=_(c6(k,48,-12.418),`brass`,31,{spokes:6,hub:13,twist:.45}),j=_(c6(A,36,-54.1),`rose`,31,{spokes:5,twist:.7});_(v(j,22),`steel`,40,{spokes:4,rim:5,arm:3});let M=_(c6(A,18,26),`steel`,31,{spokes:4,rim:4.5,hub:5,arm:2.6}),N=_(c6(S,30,143.1),`rose`,31,{spokes:5}),P=_(c6(N,16,103.8),`steel`,31,{spokes:0}),F=_(c6(S,26,-121.6),`steel`,31,{spokes:5,rim:5.5,arm:3.4}),I=(e,t,n=47.2)=>(l(`gold`,$(4.4,5.2,n-22,24),e,(n+22)/2,t),d(e,n,t),{x:e,z:t}),ee=I(127,161),te=I(208,122),L=I(212,-93),R=I(-212,-61),ne=I(-100,161);for(let[e,t,n]of[[w,T,{ra:11,bow:5}],[T,ee,{rb:7}],[T,E,{}],[E,te,{rb:7}],[j,L,{rb:7}],[M,L,{rb:7}],[N,P,{rb:8}],[N,R,{rb:7}],[F,ne,{rb:7}],...b.map(e=>[y,e,{ra:16,rb:10,waist:3}])])l(`bridge`,p6(e,t,n),0,45.6,0);for(let e of[w,T,E,j,M,N,P,F,...b])p(e.x,47.3,e.z),m(e,47.3);for(let[e,t]of[[k,33.5],[O,36.9]])m(e,t),d(e.x,t,e.z);m(y,90,6);for(let e of[.5,2.6,4.7])l(`gold`,$(3.4,3.4,6,16),S.x+128*Math.cos(e),25,128*Math.sin(e));let z=new no;z.position.set(O.x,43.6,O.z),t.add(z);let B=m6([$(12.6,12.6,3,48),...Array.from({length:22},(e,t)=>new ou(3,3.4,1.5).translate(11,2.6,0).rotateY(t/22*o6))]);h.push([i(t,B,a.brass,O.x,35.4,O.z,!1),O.rate]);let re=(e,t)=>e.rotateZ(Math.PI/2).translate(t,0,0),ie=f6({n:10,phi:0},{spokes:0,h:9}).scale(.5,.5,.5);i(z,m6([re($(1.6,1.6,122,16),-65),re(ie,-11),re($(4.4,4.4,5,32),-45),re($(4.4,4.4,5,32),-105)]),a.steel,0,0,0,!1);let ae=[],oe=[re(S2([[0,-1.4],[10,-1.4],[11,-.6],[11,.6],[10,1.4],[0,1.4]],48),-112)];for(let e=0;e<3;e++){let t=e/3*o6,n=(e,n)=>new Y(e,n*Math.cos(t),n*Math.sin(t));ae.push(new yf(new yu([n(-46,4),n(-58,5.2),n(-75,6.3),n(-92,5.2),n(-104,4)]),24,.75,6)),oe.push(new _f(4.3,24,16).translate(-75,6.5*Math.cos(t),6.5*Math.sin(t)))}i(z,m6(ae),a.blue,0,0,0,!1),i(z,m6(oe),a.brass,0,0,0,!1);for(let e of[-26,-120])l(`bridge`,x2(5,29,9,1.2),O.x+e,36,O.z),l(`gold`,$(3.6,3.6,6,24).rotateZ(Math.PI/2),O.x+e,43.6,O.z);let V=(e,t)=>{for(let t of[22,s6])p(e.x,t,e.z);m(e,s6);for(let[n,r,i]of t)l(`bridge`,p6(e,I(n,r,s6),{ra:8,rb:7,bow:i}),0,50.8,0)},H=new no;H.position.set(D.x,45.6,D.z),t.add(H);let se=(e,t)=>Array.from({length:e},(n,r)=>t(r/e*o6));i(H,S2([[31,-2.4],[39,-2.4],[39,.8],[38.9,.9],[37.9,1.9],[37.8,2],[31.8,2],[31.7,1.9],[31,1.2],[31,-2.4]],112),a.steel),i(H,m6([...se(6,e=>x2(27,2.6,3.4,.8).translate(18.5,0,0).rotateY(e)),$(7,7,5,40)]),a.rose,0,0,0,!1),i(H,m6(se(12,e=>S2([[2.4,1],[2.4,2.2],[1.8,2.8],[0,2.8]],18).translate(34.8,0,0).rotateY(e))),a.gold,0,0,0,!1),h.push([H,D.rate]),V(D,[[145.2,-11.8,5],[206.5,-10,-5]]);let ce={x:-178,z:126},le=new no;le.position.set(ce.x,40,ce.z),t.add(le),i(le,m6([S2([[27,-2],[31,-2],[31,1.3],[30.3,2],[27.6,2],[27,1.4],[27,-2]],88),...se(3,e=>x2(27,2,3.2,.6).translate(14,0,0).rotateY(e)),$(4.5,4.5,6,32),$(4,4,3,32).translate(0,4.5,0)]),a.brass),i(le,m6(se(12,e=>$(1.9,1.9,3.4,16).rotateZ(Math.PI/2).translate(32.6,0,0).rotateY(e+.26))),a.rose,0,0,0,!1),V(ce,[[-213,88,-7]]);let de=Array.from({length:111},(e,t)=>{let n=t/110*5.66*o6,r=4+t/110*15;return new Y(r*Math.cos(n),0,r*Math.sin(n))}),fe=i(t,new yf(new yu(de),220,.55,5),a.blue,ce.x,45,ce.z,!1),pe={x:ce.x+de[110].x,z:ce.z+de[110].z};l(`steel`,$(1.5,1.5,5.4,12),pe.x,46.9,pe.z),d(pe.x,s6,pe.z,2);let{position:me,normal:he}=fe.geometry.attributes,ge=me.array.slice(),_e=he.array.slice(),ve=e=>{for(let t=0,n=0;t<me.count;t++,n+=3){let r=Math.floor(t/6)/220,i=Math.cos(e*(1-r)),a=Math.sin(e*(1-r)),o=1-.6*e*Math.sin(r*Math.PI)/Math.hypot(ge[n],ge[n+2]);me.setX(t,(ge[n]*i+ge[n+2]*a)*o).setZ(t,(ge[n+2]*i-ge[n]*a)*o),he.setX(t,_e[n]*i+_e[n+2]*a).setZ(t,_e[n+2]*i-_e[n]*a)}me.needsUpdate=he.needsUpdate=!0},ye=T2(427,327,18);for(let[e,t]of[[D,27],[ce,23]])d6(ye,{x:e.x,y:-e.z,hub:8,out:t,spokes:3,arm:5});for(let e=0;e<6;e++){let t=new ad;t.absarc(-52+72*Math.cos(e*o6/6),72*Math.sin(e*o6/6),24,0,o6),ye.holes.push(t)}let U=y2(64,64,e=>{let t=e.createConicGradient(.6,32,32);[`#fff`,`#999`,`#e6e6e6`,`#888`,`#fff`,`#999`,`#e6e6e6`,`#888`,`#fff`].forEach((e,n)=>t.addColorStop(n/8,e)),e.fillStyle=t,e.beginPath(),e.arc(32,32,30,0,7),e.fill(),e.strokeStyle=`#666`,e.stroke()}).image;a.plate.map=y2(1360,1060,(e,t,n)=>{let r=t/453;e.fillStyle=`#aaa`,e.fillRect(0,0,t,n),e.globalAlpha=.6;for(let t=0;t<40;t++)for(let n=0;n<46;n++)e.drawImage(U,(n*10.4+t%2*5.2-8)*r,(t*9.2-6)*r,13.4*r,13.4*r);e.globalAlpha=1;for(let i of g){let a=(i.x+226.5+3)*r,o=(i.z+176.5+3)*r,s=i.n>100,c=e.createRadialGradient(a,o,(s?112:0)*r,a,o,(i.n+9)*r);c.addColorStop(0,s?`rgba(0,0,0,0)`:`rgba(0,0,0,.45)`),c.addColorStop(s?.4:.75,`rgba(0,0,0,.5)`),c.addColorStop(1,`rgba(0,0,0,0)`),e.fillStyle=c,e.fillRect(0,0,t,n)}}),a.plate.map.repeat.set(1/453,1/353),a.plate.map.offset.set(.5,.5),a.bridge.map=y2(128,128,e=>{let t=e.createLinearGradient(0,0,128,0);t.addColorStop(0,`#c4c4c4`),t.addColorStop(.7,`#fff`),t.addColorStop(1,`#ddd`),e.fillStyle=t,e.fillRect(0,0,128,128)}),Object.assign(a.bridge.map,{wrapS:ue,wrapT:ue,rotation:.6}),a.bridge.map.repeat.set(1/5.5,1/5.5),i(t,u6(ye,4,.9),a.plate,0,20,0);for(let e of[-203,70,203])for(let t of[-153,153])(e!==203||t<0)&&d(e,22,t,2.8);let be=new od;be.absarc(0,0,184,-.39,.34),be.absarc(0,0,161,.34,-.39,!0);let xe=b2({roughness:.22,metalness:.2});xe.map=y2(400,1200,e=>{e.fillStyle=`#0d0f18`,e.fillRect(0,0,400,1200),e.translate(-1120,600),e.scale(8,8),e.strokeStyle=e.fillStyle=`#e6bd72`,e.textAlign=`center`,e.lineWidth=.45;for(let t of[162.8,182.2])e.beginPath(),e.arc(0,0,t,-.325,.375),e.stroke();for(let t=0;t<=60;t++){let n=-.31+t*.0112,r=t%5?165.4:167;e.beginPath(),e.moveTo(163.6*Math.cos(n),163.6*Math.sin(n)),e.lineTo(r*Math.cos(n),r*Math.sin(n)),e.stroke()}e.font=`600 6.8px "Yu Mincho","Hiragino Mincho ProN",Georgia,serif`,[...`RECORD FLOW`].forEach((t,n)=>{e.save(),e.rotate(.105+(n-5)*.039),e.translate(171,0),e.rotate(Math.PI/2),e.fillText(t,0,0),e.restore()})}),xe.map.repeat.set(.02,1/150),xe.map.offset.set(-2.8,.5),i(t,u6(be,2.4,.5),xe,c2.x,41,0);for(let e of[-.36,.31000000000000005])I(c2.x+172.5*Math.cos(e),-172.5*Math.sin(e),42);let Se=(e,t,n,r,i)=>fy(new df(T2(e,n,r),{depth:t-i*2,bevelThickness:i,bevelSize:i,bevelOffset:-i,bevelSegments:4,curveSegments:16}).rotateX(-Math.PI/2).translate(0,i-t/2,0),.6);u(Se(453,50,353,26,4.5),0,38,0,6),u(Se(436,37,335,18,2.2),0,36.5,0,5);for(let e of[-188,188])for(let t of[-138,138])l(`gold`,S2([[0,0],[23,0],[24,1],[24,4.4],[23,5],[20,5]],64),e,0,t),u(S2([[20.6,0],[21,.4],[21,7.6],[20.6,8]],64),e,5,t,4);i(t,S2([[47,63],[47,65],[45,66.4],[24,66.4],[20,69],[19,80]],96),a.brass,c2.x,0,0),u(S2([[30,81],[155,81],[156.2,81],[157.7,82.4],[157.8,83],[157.8,88.8],[157.7,89.4],[156,l2],[154.8,l2],[30,l2]],128),0,0,0,7,n),i(n,S2([[18,80.4],[30,81],[30,90],[28,l2],[0,l2]],96),a.brass);let Ce=i(n,m6(se(36,e=>S2([[1.8,87.4],[1.8,91.8],[1.2,92.4],[0,92.4]],14).translate(153.2,0,0).rotateY(e))),a.gold,0,0,0,!1);i(n,m6([$(3.4,3.4,13,24).translate(0,96,0),new _f(3.4,24,12).translate(0,102.4,0)]),a.gold);let we=[[0,[191,30.5,156.5],[183,31,156.6],[174,34,157.5],[159,42.5,160],[127,52,162.5],[92,44,163],[60,39.5,163],[30,43.5,161.5],[4,41,158.5],[-20,34.5,158],[-42,29,160],[-76,27,162],[-91,26.5,157],[-105,26,149.5],[-130,25.5,147.5],[-165,26,154],[-188,27.5,146],[-202,29.5,124],[-205,32.5,88],[-209,38.5,45],[-211,46,0],[-210.5,52,-61],[-211,52,-97],[-210.5,49,-111],[-210,41.5,-120.2],[-209.5,30.5,-125.2],[-209.5,24.5,-126.5]],[1,[191,26,151.5],[183,26.1,151.4],[158,27.5,149],[128,26.5,151],[98,25.5,158],[70,25.5,162],[32,25.5,163.5],[0,29,163.5],[-20,32.5,164],[-42,35.5,164.5],[-71,45,164],[-100,52,163],[-140,42.5,162],[-178,44,164],[-195.5,44.5,160],[-203,42.5,154.7],[-207.2,37.5,149.7],[-208.7,30.5,146.7],[-209.2,24.5,145.6]],[1,[203,30.5,145],[203,30.8,137],[200,36.5,121],[200,38.5,106],[204.5,39,82],[209.5,38.5,52],[212.5,38,22],[214,39,-10],[213,42.5,-36],[212,48.5,-68],[212.5,52,-93],[211,47.5,-124],[197.5,44,-152],[166,44,-163],[128,44,-163.5],[110,44.5,-163],[101.8,42.5,-161.8],[95.7,37.5,-160.2],[92.4,30.5,-159.3],[91.2,24.5,-158.9]],[0,[191,30.5,146.5],[183,30.6,146.6],[174,34.5,147.5],[163.5,45,149],[146,52,141],[128,52,116],[123,50.5,84],[128,49,48],[135,48,14],[135,48,-16],[132,49,-55],[130,50,-84],[130,50,-104.5]]].map(([e,...t])=>[e,new yu(t.map(e=>new Y(...e)),!1,`centripetal`)]),Te=(e,t,n)=>m6(e.map(([e,r])=>{let i=new yf(r,Math.round(r.getLength()/6),t,n),a=i.attributes.uv,o=r.getLength();for(let e=0;e<a.count;e++)a.setX(e,a.getX(e)*o);return i.setAttribute(`hue`,new Z(new Float32Array(a.count).fill(e),1))})),Ee=_6(o,!1),et=_6(o,!0);u(Te(we,1.7,8),0,0,0,5,t,Ee),u(Te(we,6,9),0,0,0,5,t,et),l(`gold`,x2(26,14,22,2),200,29,152);let tt=()=>$(2.7,3,6,16);for(let[e,t]of[[30.5,156.5],[26,151.5],[30.5,146.5]])l(`gold`,tt().rotateZ(Math.PI/2),187,e,t);l(`gold`,tt().rotateX(-Math.PI/2),203,30.5,141);for(let[e,t]of[[-209.5,-125.8],[-208.9,146.1],[91.8,-159.1]])l(`gold`,tt(),e,25,t);l(`gold`,tt().rotateX(Math.PI/2),130,50,-103.5);let W={metal:a.gold,accent:a.rose,plate:a.steel,shell:g6(o,`z`),black:a.slot,cart:a.steel},nt=e.head(W);Object.assign(nt.children.find(e=>e.material===W.shell),{castShadow:!1,renderOrder:9});for(let[e,t]of Object.entries(f()))i(nt,t,a[e],0,-3.2,29.3,!1);e.gimbal(W),e.rest(W),e.cue(W);for(let[e,t,n,o]of[[4,58,-38,`gold`],[9,26,-47,`rose`]])w2(i(r,$(e,e,t,64),a[o],0,0,n));for(let e of[-33.5,-60.5])w2(i(r,m6([S2([[12.5,-1.4],[18.8,-1.4],[19.6,-.6],[19.6,.6],[18.8,1.4],[12.5,1.4],[12.5,-1.4]],72),...se(3,e=>new ou(6,2,2.4).translate(10.5,0,0).rotateY(e))]),a.gold,0,0,e));w2(u(S2([[18,-12.1],[18.8,-11.2],[18.8,11.2],[18,12.1]],64),0,0,-47,9,r));let G=[[0,t4()]];u(new yf(t4(),90,4.4,18),0,0,0,9,r,g6({...o,uGlass:o.uTubeGlass})),u(Te(G,1.5,8),0,0,0,8,r,Ee);let rt=u2.x,it=u2.z;i(t,S2([[36,63],[36,65.4],[34,66.6],[22,66.6]],96),a.brass,rt,0,it),l(`gold`,S2([[11,67],[11,93],[18,96],[18,99],[16,101],[0,101]],64),rt,0,it),u(S2([[31,66.6],[32,67.6],[32,82],[30,84],[12,84]],96),rt,0,it,6),l(`steel`,$(11,8,45,40),rt,44.5,it);for(let e=0;e<6;e++)d(rt+28.6*Math.cos(e/6*o6+.5),66,it+28.6*Math.sin(e/6*o6+.5),2.2);l(`gold`,x2(35,3,35,1.1),197,64.5,148);let at=new yc({toneMapped:!1,map:y2(128,128,e=>{let t=e.createRadialGradient(64,64,6,64,64,84);t.addColorStop(0,`#fff`),t.addColorStop(1,`#8a6a4a`),e.fillStyle=t,e.fillRect(0,0,128,128),e.fillStyle=`#1a0c04`,e.beginPath(),e.moveTo(34,42),e.lineTo(66,64),e.lineTo(34,86),e.fill(),e.fillRect(74,42,7,44),e.fillRect(88,42,7,44)})});u(new mf(20,20).rotateX(-Math.PI/2),197,67,148,0,t,at);let ot=u(Se(28,9,28,5,2),197,70.4,148,7),st=new yc({map:y2(256,256,e=>{let t=e.createRadialGradient(128,128,30,128,128,128);t.addColorStop(0,`#fff`),t.addColorStop(.45,`#666`),t.addColorStop(1,`#000`),e.fillStyle=t,e.fillRect(0,0,256,256)}),transparent:!0,blending:2,depthWrite:!1,toneMapped:!1});u(new mf(860,720).rotateX(-Math.PI/2),0,1.8,10,3,t,st);for(let[e,n]of Object.entries(c))i(t,m6(n),a[e]);for(let e of[...h.map(([e])=>e),z,le,fe,Ce])e.traverse(e=>{e.castShadow=e.receiveShadow=!1});let ct=0,lt=0,ut=new X(`#2a1a10`);return{toggle:[ot],shade:.55,lamp:{position:new Y(-40,72,40),color:`#ffb468`,intensity:1.8,distance:2.6},setTheme(e){for(let t of Object.keys(a))a[t].color.set(e[t]);for(let t of[`brass`,`rose`,`steel`,`gold`,`blue`,`plate`,`bridge`])a[t].metalness=e.metalness;a.ruby.emissive.set(e.ruby),o.uEdge.value.set(e.edge),o.uA.value.set(e.fibreA),o.uB.value.set(e.fibreB),o.uGlass.value=[e.body,e.line,e.rim,e.gain],o.uTubeGlass.value=[0,e.line*.16,e.rim*1.6,e.gain*.2],o.uSheen.value=e.sheen,o.uFace.value=e.face,o.uTube.value=e.tube,st.color.set(e.glow)},power(e,t){o.uOn.value=e,st.opacity=t.pool*e,at.color.set(t.fibreA).multiplyScalar(1.3).lerp(ut,1-e)},spin(e){lt+=Math.atan2(Math.sin(e-ct),Math.cos(e-ct)),ct=e;for(let[e,t]of h)e.rotation.y=t*lt;z.rotation.x=-O.rate*2.2*lt},tick(e,t){o.uT.value=e,le.rotation.y=Math.sin(e*o6*1.1)*t*2.3,ve(le.rotation.y)}}}}},y6=60;function b6(e,t,n,r=Math.round(e)){let i=Math.round(t+Math.sign(n)*Math.min(12,Math.max(0,Math.abs(n)-.01)*200)),a=Math.sign(t-e);return Math.abs(t-e)<.3||n*a<-.01?i:a*Math.max(a*i,a*r+1)}var x6=(e,t)=>Math.hypot(e,t)<7?``:Math.abs(e)>=Math.abs(t)?`x`:`y`;function S6(e,t,n){let r=null,i=!1,a=!1,o={until:0,to:0},s=-1e3,c=()=>{let e=r;r=null,e?.axis===`x`?n.leave(0,0):e?.busy&&t.drop(e.home)},l=e=>{if(!r||!e.cancelable||e.touches.length>1)return;let n=e.touches[0].clientY-r.start;if((r.axis||x6(e.touches[0].clientX-r.x,n))!==`x`){if(!r.onto)return;let e=Math.sign(n);if(!i&&(e<=0&&r.home<=0||e>=0&&r.home>=t.last)){if(r.axis)return c();r.busy&&t.drop(r.home),r.onto=r.busy=!1;return}}i=!0,e.preventDefault()};e.addEventListener(`touchmove`,l,{passive:!1}),e.addEventListener(`touchend`,e=>{if(!i||e.touches.length)return;i=!1,e.preventDefault();let{clientX:t,clientY:n}=e.changedTouches[0];e.target.dispatchEvent(new MouseEvent(`click`,{bubbles:!0,cancelable:!0,detail:1,clientX:t,clientY:n}))},{passive:!1}),addEventListener(`scroll`,t=>{t.target.contains(e)&&(s=t.timeStamp)},!0),e.addEventListener(`pointerdown`,e=>{if(i=!1,r)return c();if(a=!1,e.button||!e.isPrimary)return;let n=e.timeStamp-s>=200&&t.on(e);(a=n&&e.timeStamp<o.until&&Math.abs(t.at-o.to)>.3)&&t.pull(t.at);let u=a&&Math.abs(t.at-o.to)<1?o.to:Math.round(t.at);r={id:e.pointerId,x:e.clientX,start:e.clientY,onto:n,axis:``,busy:a,home:u,mark:0,unit:1,from:t.at,lo:0,hi:0,samples:[[e.timeStamp,t.at]]},e.target.addEventListener(`touchmove`,l,{passive:!1})}),e.addEventListener(`pointermove`,i=>{if(i.pointerId!==r?.id)return;if(i.pointerType===`mouse`&&!i.buttons)return c();if(!r.axis){let o=i.clientX-r.x,s=i.clientY-r.start,c=x6(o,s);if(!c)return;if(c===`y`&&!r.onto){r=null;return}if(a=!0,c===`x`){r.busy&&t.drop(r.home);let{at:e,lo:i,hi:a,pitch:s}=n.grab();Object.assign(r,{mark:r.x+Math.sign(o)*7,unit:-s,from:e,lo:i,hi:a})}else t.pull(t.at),r.busy||(r.home=Math.round(t.at)),Object.assign(r,{busy:!0,mark:r.start+Math.sign(s)*7,unit:y6,from:t.at,lo:0,hi:t.last});r.axis=c,r.samples[0][1]=r.from,e.setPointerCapture(i.pointerId)}let{axis:o,from:s,unit:l,lo:u,hi:d,samples:f}=r,p=s+((o===`x`?i.clientX:i.clientY)-r.mark)/l,m=Math.max(u,Math.min(d,p));for(r.mark+=(p-m)*l,f.push([i.timeStamp,m]);i.timeStamp-f[0][0]>100;)f.shift();o===`x`?n.slide(m):t.pull(m)});let u=e=>{if(e.pointerId!==r?.id)return;if(e.type===`pointercancel`&&r.axis!==`x`)return c();let{axis:i,from:a,home:s,busy:l,unit:u,samples:d}=r,[f,p]=d[0],[m,h]=d.at(-1);r=null;let g=e.timeStamp-m<80&&m>f?(h-p)/(m-f):0;if(i===`x`)return n.leave(function(e,t,n){let r=Math.sign(e),i=Math.abs(e),a=t*r;return i>18&&(a>.2||i>Math.min(80,n*.3)&&a>-.2)?r:0}((h-a)*-u,g*-u,-u),g);l&&(o={until:e.timeStamp+600,to:Math.max(0,Math.min(t.last,b6(a,t.at,g*Math.min(1,(h-p)**2),s)))},t.drop(o.to))};e.addEventListener(`pointerup`,u),e.addEventListener(`pointercancel`,u),e.addEventListener(`click`,e=>{a&&e.detail&&e.pointerType!==``&&(e.stopImmediatePropagation(),e.preventDefault())},!0)}var C6={half:1.2,floor:.08,front:2.65,back:-3,lip:.46,side:1.05,z:.7},w6={pitch:C6.half*2+.34,side:4},T6={gapX:2.34,gapY:2.5,base:1.5,z:vy+.32,x:.1},E6={n:14,radius:5,z:2.2},eb=py.S/2,tb=e=>e*e*(3-2*e),nb=(e,t,n)=>Math.max(t,Math.min(n,e)),rb=(e,t)=>(e%t+t)%t,ib=e=>e>w6.side*2,ab=(e,t)=>ib(t)||e>=0&&e<t,ob=(e,t,n)=>ib(n)?rb(t-e+n/2,n)-n/2:t-e,sb=(e,{at:t,lit:n,glow:r})=>Math.min(1,Math.abs(e-t))*(e===n?1-.55*r:1),cb={first:1.72,step:.38,z:1.1,tilt:62*Math.PI/180},lb=1.31,ub=4,db={flow:{reach:()=>[10,10],shot:()=>({w:3.3,h:2.3,max:215,at:new Y(0,1,cb.z),elevation:.085}),drag:(e,t,n)=>-e/(n*.5),pull:new Y,arc:.5,mirror:!0,pose(e,t){let n=Math.abs(t),r=Math.sign(t),i=tb(Math.min(n,1));e.position.set(r*(cb.first*i+Math.max(0,n-1)*cb.step),eb,cb.z*(1-i)),e.quaternion.set(0,Math.sin(-r*cb.tilt*i/2),0,Math.cos(-r*cb.tilt*i/2)),e.shade=1-.3*Math.min(n,1)-.055*nb(n-1,0,9),e.peek=1-Math.min(n,1)},react(e,t,n){e.peek+=n*(1-tb(Math.min(1,Math.abs(t))))}},crate:{reach:()=>[5,12],shot:e=>({w:2.7,max:215,elevation:.5,...e.h<300&&e.w>e.h*2.5?{h:3.5,at:new Y(0,1.12,.5)}:{h:4.05,at:new Y(0,.92,.6)}}),drag:(e,t,n)=>t/(n*.5),pull:new Y(0,.85,.5),arc:.9,mirror:!1,pose(e,t){let n=nb(-t,0,6),r=nb(t,0,12.5),i=tb(Math.min(n,1)),a=Math.max(0,n-1),o=nb(n-ub,0,1),s=((e,t,n)=>e+(t-e)*n)(-.21,lb,i),c=.2*(1-tb(Math.min(1,Math.abs(t))))+Math.sin(Math.min(n,1)*Math.PI)*.3+i*.3,l=Math.max(0,r-11)*.5+a*.095+Math.max(0,o-.5)*.3,u=C6.floor+c-l,d=C6.z-r*.29+i*.25+a*.03-Math.min(1,o*2)*.44;e.position.set(0,u+eb*Math.cos(s),d+eb*Math.sin(s)),e.quaternion.set(Math.sin(s/2),0,0,Math.cos(s/2)),e.shade=1-.34*Math.min(1,Math.abs(t))-.035*nb(r-1,0,11),e.peek=1-3*Math.min(1,Math.abs(t))},react(e,t,n){t>-.5&&(e.position.y+=n*.14),e.shade+=n*.12}},wall:{reach:e=>[Math.ceil(e/2+.6),Math.ceil(e/2+.6)],drag:(e,t,n,r)=>-e/(n*r),pull:new Y(0,0,1.1),arc:.4,mirror:!1,pose(e,t,n,r,i){e.position.set(t*i,pb(n,r),T6.z),e.quaternion.set(-.03,0,0,1).normalize(),e.shade=.7,e.peek=0},react(e,t,n,r,i){let a=Math.max(n,r);e.position.x-=(e.position.x-T6.x)*a*.65/i,e.position.z+=a*.5,e.shade+=a*.38,e.peek=a}},ring:{reach:()=>[E6.n/2,E6.n/2],shot:()=>({w:3.1,h:3.15,max:215,at:new Y(0,1.06,E6.z+E6.radius),elevation:.23}),drag:(e,t,n)=>-e/(n*.9),pull:new Y(0,.15,.7),arc:.5,mirror:!0,pose(e,t){let n=nb(t,-E6.n/2,E6.n/2)*Math.PI*2/E6.n,r=1-tb(Math.min(1,Math.abs(t))),i=E6.radius+r*.35;e.position.set(Math.sin(n)*i,eb,E6.z+Math.cos(n)*i),e.quaternion.set(0,Math.sin(n/2),0,Math.cos(n/2)),e.shade=.42+.3*(.5+.5*Math.cos(n))+.28*r,e.peek=r,e.hide=Math.abs(t)>E6.n/2-.3},react(e,t,n){let r=1-tb(Math.min(1,Math.abs(t)));e.peek+=n*r,e.shade+=n*.15*(1-r)}}},fb=e=>db[e],pb=(e,t)=>T6.base+(t-1-e)*T6.gapY,mb=.4;function hb({w:e,h:t}){let n={rows:0,cols:0,ppu:0,gap:0};for(let r of e<560?[3]:e<1100?[4,5]:e<1240?[5]:[5,6])for(let i=1;i<=4;i++){let a=Math.min(e/(r*T6.gapX),t/(i*T6.gapY+mb));i*r*a**2>n.rows*n.cols*n.ppu**2&&(n={rows:i,cols:r,ppu:a,gap:e/(r*a)})}return n}function gb(e,t,n){let r=Math.min(t-1,n)/2;return nb(r+Math.round(e-r),r,n-r)}var _b=({rows:e,cols:t,gap:n})=>({w:t*n,h:e*T6.gapY+mb,max:1/0,at:new Y(T6.x,T6.base+(e-1)*T6.gapY/2+.2,T6.z),elevation:.02}),vb={flow:[2,2],crate:[0,4],wall:[0,0],ring:[3,3]},yb=class{halls;deck;events;active;playing=!1;focus=null;still;frame=0;constructor(e,t,n,r){this.events=n,this.deck=t,this.still=r,this.halls=Object.keys(e).map(t=>({name:t,el:e[t],box:0,boxes:1,items:[],index:0,pos:0,rows:1,cols:1,row:S(`div`,{class:`flat-row`}),made:new Map})),this.active=this.halls[0];for(let e of this.halls){if(e.el.append(e.row),e.name===`crate`){S6(e.el,{on:e=>!!document.elementFromPoint(e.clientX,e.clientY)?.closest(`.flat-jacket`),get at(){return e.pos},get last(){return e.items.length-1},pull:t=>this.riffle(e,t),drop:t=>this.glide(e,t)},this.aside(e));continue}let t=NaN;addEventListener(`pointerdown`,()=>{t=NaN},!0),e.el.addEventListener(`pointerdown`,({clientX:e})=>{t=e}),e.el.addEventListener(`pointerup`,({clientX:n})=>{Math.abs(n-t)>=40&&this.swipe(e,n<t?1:-1)})}}setView(e,t,n,r){let i=this.hall(e);Object.assign(i,{box:n,boxes:t.length,items:t[n].items,pos:NaN}),i.made.clear(),this.goTo(e,r)}goTo(e,t){let n=this.hall(e);e===`crate`&&cancelAnimationFrame(this.frame);let{rows:r,cols:i,items:a}=n,o=Math.floor(t/r);n.index=t,e===`wall`?Math.abs(o-n.pos)<=(i-1)/2||(n.pos=gb(o,i,Math.floor((a.length-1)/r))):n.pos=t,this.draw(n,e!==`wall`)}open(e,t){this.active=this.hall(e),this.playing=!0,this.change(t)}change(e){this.setPlaying(!0),this.goTo(this.active.name,e)}setPlaying(e){this.deck.classList.toggle(`stopped`,!e),this.events.onCue(e?`needle`:`lift`)}recue(){this.events.onCue(`needle`)}track(){this.deck.style.setProperty(`--groove`,String(this.events.groove()))}eject(){this.playing=!1,this.events.onCue(`lift`),this.deck.replaceChildren(),this.draw(this.active),this.events.onSettled(`shelf`)}repaint(e){for(let t of this.halls)this.near(t).some(({item:t})=>e.has(t.id))&&this.draw(t)}setFocus(e){this.focus=e,this.place()}scrolled(){}setTheme(){}setDeck(){}prepareDeck(){return Promise.resolve()}pause(){}resume(){}hall(e){return this.halls.find(t=>t.name===e)}near({name:e,items:t,pos:n,rows:r,cols:i}){let[a,o]=e===`wall`?[(i-1)/2,(i-1)/2]:vb[e],s=Math.max(0,Math.floor(n-a));return t.slice(s*r,(Math.ceil(n+o)+1)*r).map((e,t)=>({item:e,d:s+Math.floor(t/r)-n,row:t%r-(r-1)/2}))}riffle(e,t){cancelAnimationFrame(this.frame);let{onIndex:n,onFlip:r}=this.events.hall(e.name),i=Math.round(e.pos);e.pos=Math.max(0,Math.min(e.items.length-1,t)),this.lay(e);let a=Math.round(e.pos);a!==i&&(e.index=a,n(a),r())}glide(e,t){if(this.still)return this.riffle(e,t);let n=performance.now(),r=i=>{let a=t-e.pos;this.riffle(e,Math.abs(a)<.003?t:e.pos+a*(1-Math.exp(-Math.max(0,Math.min(50,i-n))*.0085))),n=i,e.pos!==t&&(this.frame=requestAnimationFrame(r))};cancelAnimationFrame(this.frame),this.frame=requestAnimationFrame(r)}aside(e){let{row:t}=e,n=0;return{grab(){for(let e of t.getAnimations())e.cancel();return n=e.box,{at:n,lo:Math.max(0,n-1),hi:Math.min(e.boxes-1,n+1),pitch:t.clientWidth}},slide(r){n=r,Object.assign(t.style,{translate:`${(e.box-n)*100}%`,opacity:String(1-Math.abs(e.box-n)*.7)})},leave:r=>{let{opacity:i}=t.style;Object.assign(t.style,{translate:``,opacity:``}),r&&this.events.hall(e.name).onBox(r,!1),this.still||t.animate([{translate:`${(e.box-n)*100}%`,opacity:r?0:i},{translate:`0%`,opacity:1}],{duration:240,easing:`cubic-bezier(.2, .8, .3, 1)`})}}}swipe(e,t){if(e.name!==`wall`)return this.step(e,t);let{rows:n,cols:r,items:i,index:a,pos:o}=e,s=i.length-1,c=gb(o+t*r,r,Math.floor(s/n));e.pos=c,e.made.clear(),this.step(e,Math.min(s,a+(c-o)*n)-a)}step(e,t){let n=e.index+t;if(!e.items[n])return this.draw(e);this.goTo(e.name,n),this.events.hall(e.name).onIndex(n)}place(){if(!this.focus)return;let e=(e,{x:t,y:n,w:r,h:i})=>{e.style.cssText=`left:${t}px;top:${n}px;width:${r}px;height:${i}px`};e(this.deck,this.focus.deck);for(let t of this.halls)e(t.el,this.focus.halls[t.name]);let t=this.hall(`wall`),{rows:n,cols:r,ppu:i,gap:a}=hb(this.focus.halls.wall);for(let[e,n]of[[`--size`,py.S],[`--gap`,a]])t.el.style.setProperty(e,`${n*i}px`);(n!==t.rows||r!==t.cols)&&(Object.assign(t,{rows:n,cols:r,pos:NaN}),this.goTo(`wall`,t.index)),this.track()}draw(e,t=!0){let n=e.items[e.index];t&&e.made.clear(),this.lay(e),this.playing&&n&&e===this.active&&this.deck.replaceChildren(S(`div`,{class:`flat-deck`},S(`div`,{class:`flat-disc`},u(n,120,1)),S(`div`,{class:`flat-arm`})))}lay(e){let t=this.near(e),n=e.made;e.made=new Map(t.map(({item:t,d:r,row:i})=>{let a=n.get(t.id)??S(`button`,{type:`button`,class:`flat-jacket`,tabindex:-1,"aria-label":t.title,onclick:()=>{let n=e.items.findIndex(({id:e})=>e===t.id)-e.index;n?this.step(e,n):this.events.hall(e.name).onPlayRequest(e.index)}},u(t,260,1)),o=e.name===`wall`?+(t!==e.items[e.index]):Math.abs(r);return a.style.cssText=`--d:${r};--row:${i};--far:${o};z-index:${5-(e.name===`crate`?Math.ceil(r):o)}`,[t.id,a]})),(n.size!==t.length||t.some(({item:e})=>!n.has(e.id)))&&e.row.replaceChildren(...e.made.values())}},bb=e=>e.toLocaleString(`ja-JP`),xb=(e,t)=>e.setAttribute(`aria-pressed`,String(t)),Sb=(e,t,n,r=``)=>S(`button`,{type:`button`,class:`tap ${r}`,"aria-label":e,title:e,onclick:n},l(t)),Cb=class{id;el;canvas=S(`canvas`,{"aria-hidden":`true`});art=S(`div`,{class:`flat`});tabs=S(`div`,{class:`crates`,role:`group`,"aria-label":`ジャンルの箱`});caption;play;view=[];index=0;title=S(`h3`,{class:`now-title`});author=S(`span`);label=S(`span`);prev;next;fav;marks=S(`div`,{class:`marks`,"aria-hidden":`true`});needle=S(`div`,{class:`needle`});scrub;pos=S(`div`,{class:`pos`});empty;constructor(e,t,n){this.id=e,this.prev=Sb(`前の本`,`prev`,()=>n.go(this,this.index-1)),this.next=Sb(`次の本`,`next`,()=>n.go(this,this.index+1)),this.play=S(`button`,{type:`button`,class:`primary cta set`,onclick:()=>n.start(this,this.index)},`プレーヤーにのせる`),this.fav=Sb(`お気に入り`,`star`,()=>n.fav(this),`fav`);let r=0;this.scrub=S(`input`,{type:`range`,min:0,max:0,step:1,"aria-label":`${t}の位置`,oninput:()=>n.go(this,Number(this.scrub.value)),onpointerdown:()=>{r=this.index},onpointercancel:()=>n.go(this,r),onpointerup:()=>this.scrub.blur()}),this.empty=S(`div`,{class:`none-here`,hidden:!0},S(`p`,{},`条件に合う本がありません`),S(`button`,{type:`button`,onclick:()=>n.clear()},`条件をすべて外す`));let i=S(`nav`,{class:`modes picks`,"aria-label":`棚の区画`},...o.map((t,r)=>S(`button`,{type:`button`,"data-layout":t.id,title:`${t.name}（${r+1}）`,"aria-current":t.id===e&&`true`,onclick:()=>n.jump(t.id)},l(t.id),t.name)));this.caption=S(`div`,{class:`now`},e===`crate`&&this.tabs,S(`div`,{class:`title-box`},this.title),S(`p`,{class:`credit`},this.author,this.label),S(`div`,{class:`now-buttons`},this.prev,this.play,this.fav,this.next),S(`div`,{class:`dial-row`},i,S(`div`,{class:`dial`},this.marks,this.needle,this.scrub),this.pos)),this.el=S(`section`,{class:`hall`,"data-layout":e,"aria-label":`${t}の棚`},this.canvas,S(`div`,{class:`shelf-ui`},S(`h2`,{class:`hall-name`},l(e),t),this.empty,this.caption))}get item(){let e=this.view[this.index];return e?p.get(e.id)??e:null}fill(e,t){this.view=e,this.index=Math.max(0,Math.min(e.length-1,t)),this.empty.hidden=e.length>0,this.caption.classList.toggle(`none`,!e.length),this.scrub.max=String(Math.max(0,e.length-1)),this.drawMarks(),this.show()}show(){let{item:e,index:t}=this,n=this.view.length;if(!e)return;let r=E(e.title);this.title.textContent=r.title,this.title.classList.toggle(`long`,r.title.length>40),this.author.textContent=e.author,this.label.textContent=r.label,this.label.hidden=!r.label,this.pos.replaceChildren(S(`b`,{},bb(t+1)),` / ${bb(n)}`),this.scrub.value=String(t),this.scrub.setAttribute(`aria-valuetext`,`${bb(t+1)}冊目 ${e.title}`),this.needle.style.setProperty(`--p`,String(t/Math.max(1,n-1))),this.prev.disabled=t===0,this.next.disabled=t===n-1,xb(this.fav,e.fav)}drawMarks(){let e=this.marks.clientWidth;if(!e)return;let t=Math.max(1,this.view.length-1),n=function(e,t){let n=le[t];if(!n){let t=[1,2,5,10,20,50,100,200,500,1e3,2e3,5e3].find(t=>e.length/t<=10)??1e4,n=e.length?[[0,`1`]]:[];for(let r=t;r<=e.length;r+=t)r>1&&n.push([r-1,String(r)]);return n}let r=[];return e.forEach((e,t)=>{let i=n(e);r.at(-1)?.[1]!==i&&r.push([t,i])}),r}(this.view.map(e=>p.get(e.id)??e),c.sort).map(([e,t],n,r)=>({at:e,text:t,size:(r[n+1]?.[0]??this.view.length)-e})),r=[];this.marks.replaceChildren(...n.sort((e,t)=>t.size-e.size).flatMap(({at:n,text:i})=>{let a=i.length*(/[ -~]/.test(i)?6.5:12)+8,o=n/t*e,s=o+a>e+8;return s&&(o-=a),r.every(([e,t])=>o+a<=e||o>=t)?(r.push([o,o+a]),S(`span`,{class:s&&`end`,style:`left:${n/t*100}%`},i)):[]}))}scrubbing(e){return e===this.scrub}};function wb(e,t,n){let r=e.createBuffer(1,Math.ceil(e.sampleRate*t),e.sampleRate),i=r.getChannelData(0);for(let t=0;t<i.length;t++)i[t]=n(t/e.sampleRate);let a=e.createBufferSource();return a.buffer=r,a}function Tb(e,t,n,r,i,a,o){let s=e.createOscillator(),c=e.createGain();s.frequency.setValueAtTime(r,n),s.frequency.exponentialRampToValueAtTime(i,n+o),c.gain.setValueAtTime(1e-4,n),c.gain.exponentialRampToValueAtTime(a,n+.006),c.gain.exponentialRampToValueAtTime(1e-4,n+o),s.connect(c).connect(t),s.start(n),s.stop(n+o+.02)}function Eb(e,t,n,{dur:r,gain:i,freq:a,q:o=.7,attack:s=.01}){let c=wb(e,r,()=>Math.random()*2-1),l=e.createBiquadFilter();l.type=`bandpass`,l.frequency.value=a,l.Q.value=o;let u=e.createGain();u.gain.setValueAtTime(1e-4,n),u.gain.exponentialRampToValueAtTime(i,n+s),u.gain.exponentialRampToValueAtTime(1e-4,n+r),c.connect(l).connect(u).connect(t),c.start(n)}var e8={flip:(e,t,n)=>{Eb(e,t,n,{dur:.13,gain:.14,freq:2600,q:.5,attack:.05}),Tb(e,t,n+.09,170,85,.24,.09)},slide:(e,t,n)=>{Eb(e,t,n,{dur:.42,gain:.16,freq:3200,q:.5,attack:.16})},land:(e,t,n)=>{Tb(e,t,n,150,62,.5,.16),Eb(e,t,n,{dur:.09,gain:.12,freq:900})},needle:(e,t,n)=>{Tb(e,t,n,210,70,.42,.13),Eb(e,t,n,{dur:.05,gain:.3,freq:2400,attack:.003});let r=0,i=wb(e,5,()=>(Math.random()<9/e.sampleRate&&(r=(Math.random()-.5)*1.6),r*=.9,(Math.random()*2-1)*.05+r)),a=e.createBiquadFilter();a.type=`highpass`,a.frequency.value=700;let o=e.createGain();return o.gain.setValueAtTime(1e-4,n),o.gain.exponentialRampToValueAtTime(.22,n+.25),o.gain.exponentialRampToValueAtTime(1e-4,n+5),i.connect(a).connect(o).connect(t),i.start(n),i},lift:(e,t,n)=>{Eb(e,t,n,{dur:.035,gain:.22,freq:1700,attack:.003}),Tb(e,t,n,320,180,.12,.05)}},t8=480,n8=120,r8=6,i8={count:0},a8=e=>Object.assign(new bi(e),{colorSpace:rr,anisotropy:8,onUpdate:()=>{i8.count++}});function o8(e){let t=document.createElement(`canvas`);t.width=t.height=16;let n=t.getContext(`2d`,{willReadFrequently:!0});n.drawImage(e,0,0,16,16);let r=n.getImageData(0,0,16,16).data,i=0,a=0,o=0,s=0;for(let e=0;e<r.length;e+=4){let t=.04+(Math.max(r[e],r[e+1],r[e+2])-Math.min(r[e],r[e+1],r[e+2]))/255;i+=r[e]*t,a+=r[e+1]*t,o+=r[e+2]*t,s+=t*255}return new X().setRGB(i/s,a/s,o/s,rr)}var s8=e=>[e.id,e.title,e.author,e.genre,e.design,e.image].join(`
`),c8=`
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,l8=e=>new tp({uniforms:{..._y},vertexShader:c8,fragmentShader:`
varying vec3 vW;
${by}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec3 col;
  ${e}
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb += dither(gl_FragCoord.xy);
}`}),u8=`
  col = wallColor(vW);
  // dark: 縦の木製ルーバー。1 本ごとに木目の濃さを変え、間は奥の闇
  float n = (vW.x + uPan.x) / .2, id = floor(n), x = fract(n) - .5, aa = fwidth(n);
  float face = 1. - smoothstep(.33 - aa, .33 + aa, abs(x));
  float round = .62 + .5 * sqrt(max(0., 1. - sq(x / .36))) - x * .35;
  float grain = .78 + .34 * hash(vec2(id, 3.)) + .22 * (noise(vec2((vW.x + uPan.x) * 34., vW.y * 1.3 + id * 7.)) - .5);
  vec3 slats = col * mix(.10, round * grain, face);
  // light: 漆喰のごくわずかなコテむら
  vec3 plaster = col * (.988 + .024 * noise(vW.xy * vec2(2.3, 1.7)) + .008 * noise(vW.xy * 19.));
  col = mix(slats, plaster, uLight);
  // 選んだ 1 枚へ、真上から細く絞った灯りを落とす
  if (uSpot.w > 0.) {
    float t = uSpot.y + 2.3 - vW.y;
    float cone = (1. - smoothstep(.45, 1., abs(vW.x - uSpot.x) / (.22 + max(t, 0.) * .52))) * smoothstep(0., .7, t) * exp(-max(0., t - 1.) * .42);
    col += uWall * uGlow * cone * uSpot.w * mix(.62, .28, uLight) * mix(mix(.25, 1., face), 1., uLight);
  }
  // 床との取り合いの陰
  col *= mix(.45, 1., smoothstep(0., mix(.9, .35, uLight), vW.y + .12));`,d8=`
  col = floorColor(vW);
  // 研ぎ出しの石の粒（light のみ）。遠くでは平均色へ溶かしてちらつきを防ぐ
  float px = fwidth(vW.x) + fwidth(vW.z);
  float speck = noise(vW.xz * 46.) * .6 + noise(vW.xz * 17.) * .4;
  col *= 1. + (speck - .5) * .06 * uLight * (1. - smoothstep(.004, .022, px));
  // dark のカウンターは黒く染めた無垢板。灯りの当たるところだけ木目が浮く
  float board = noise(vec2(vW.x * .9, vW.z * 26.)) * .55 + noise(vec2(vW.x * 2.6 + 7., vW.z * 90.)) * .45;
  col *= 1. + (board - .5) * .75 * (1. - uLight) * min(1., deckPool(vW) * 1.6);
  col *= mix(.55, 1., smoothstep(0., 1.1, vW.z - WALL_Z));`,f8=.465,p8=py.S-.03-f8,m8=py.S-.06,h8=p8/m8,g8=1024,_8=g8/m8,v8=Math.round(py.D*_8),y8=Math.round(.31500000000000006*_8);function b8(e,t,n,r,i){let a=t.match(/[A-Za-z0-9À-ɏ.,'&%!?+#/]+|[\s\S]/gu)||[],o=t=>t.length>2?e.measureText(t).width+n*.12:/\s/.test(t)?n*.45:n*1.06,s=[],c=0;for(;c<a.length&&s.length<i;){if(s.length===i-1){s.push(a.slice(c).join(``).trim());break}let e=0,t=c;for(;t<a.length&&e+o(a[t])<=r;)e+=o(a[t++]);if(t===c&&t++,t<a.length){let e=c+Math.ceil((t-c)*.55),n=[];for(let r=t;r>e;r--)/[\s」』）)、。！？!?―—:：]/.test(a[r-1])&&n.push(r);for(let r=t;r>e;r--)/[ぁ-ん]/.test(a[r-1])&&/[一-鿿々ァ-ヶ「『]/.test(a[r])&&n.push(r);for(t=n[0]??t;t>c+1&&/[ー、。」』）)っゃゅょッャュョ]/.test(a[t]);)t--}s.push(a.slice(c,t).join(``).trim()),c=t}return s.filter(Boolean)}var x8=(()=>{let e=py.S/2,t=py.D/2,n=[[0,[0,0,1],[-e,-e,t],[e,-e,t],[e,e,t],[-e,e,t]],[1,[-1,0,0],[-e,-e,-t],[-e,-e,t],[-e,e,t],[-e,e,-t]],[2,[1,0,0],[e,-e,t],[e,-e,-t],[e,e,-t],[e,e,t]],[2,[0,1,0],[-e,e,t],[e,e,t],[e,e,-t],[-e,e,-t]],[2,[0,-1,0],[-e,-e,-t],[e,-e,-t],[e,-e,t],[-e,-e,t]],[3,[0,0,-1],[e,-e,-t],[-e,-e,-t],[-e,e,-t],[e,e,-t]]],r=[],i=[],a=[],o=[],s=[];n.forEach(([e,t,...n],c)=>{n.forEach(n=>{r.push(...n),i.push(...t),o.push(e)}),a.push(0,0,1,0,1,1,0,1),s.push(...[0,1,2,0,2,3].map(e=>e+c*4))});let c=new sc;return c.setAttribute(`position`,new Z(r,3)),c.setAttribute(`normal`,new Z(i,3)),c.setAttribute(`uv`,new Z(a,2)),c.setAttribute(`aFace`,new Z(o,1)),c.setIndex(s),c})(),S8=`
${by}
attribute float aFace;
varying vec2 vUv; varying vec3 vW, vN; varying float vFace;
void main() {
  vUv = uv; vFace = aFace;
  vec3 p = position;
  // 鏡像は床から MIRROR_DEPTH で消えるので、見えない上側は塗らない
  if (determinant(mat3(modelMatrix)) < 0.) {
    float top = MIRROR_DEPTH / length(modelMatrix[1].xyz);
    p.y = min(p.y, top - ${(py.S/2).toFixed(1)});
    vUv.y = min(vUv.y, top / ${py.S.toFixed(1)});
  }
  vec4 w = modelMatrix * vec4(p, 1.);
  vW = w.xyz;
  vN = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,C8=`
uniform sampler2D tCover, tObi;
uniform vec3 uPaper, uBlank;
uniform float uFade, uObiOn, uShade;
varying vec2 vUv; varying vec3 vW, vN; varying float vFace;
${by}
const float SPINE = ${(v8/(v8+y8)).toFixed(4)};
float line(float x, float at, float w) { return 1. - smoothstep(0., w, abs(x - at)); }

void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), R = reflect(-V, N);
  float fres = pow(1. - clamp(dot(N, V), 0., 1.), 5.);
  // 床に映る像は、床から離れるほどぼける
  float blur = clamp(-vW.y, 0., 1.) * 2.3;
  vec3 lamp = mix(uGlow, vec3(1.), .55);
  vec3 col, plastic = mix(vec3(.030, .026, .024), vec3(.50, .50, .49), uLight);
  float gloss = 1.;

  if (vFace < .5) {
    vec2 p = vUv * 2.;
    float aa = fwidth(p.x) + 1e-4, ay = fwidth(p.y) + 1e-4;
    float e = min(min(p.x, 2. - p.x), min(p.y, 2. - p.y));

    // ヒンジ側のトレイ: 半透明の樹脂に細かなリブ
    float rib = .5 + .5 * cos((p.x - ${.03.toFixed(3)}) * 6.2832 / .0176);
    rib = mix(rib, .5, smoothstep(.004, .012, aa));
    vec3 tray = mix(vec3(.010), vec3(.115, .112, .108), rib * rib) * mix(1., 2.1, uLight);
    tray += lamp * .16 * line(p.x, .052, .012) * mix(.5, 1., uLight);
    col = tray;

    // 帯
    vec2 q = vec2((p.x - ${.15.toFixed(3)}) / ${.31500000000000006.toFixed(3)}, (p.y - ${.03.toFixed(3)}) / ${m8.toFixed(3)});
    vec3 obi = mix(uPaper, texture2D(tObi, vec2(SPINE + q.x * (1. - SPINE), q.y), blur - .35).rgb, uObiOn);
    obi *= .97 + .03 * smoothstep(0., .1, q.x);
    col = mix(col, obi, smoothstep(${.15.toFixed(3)} - aa, ${.15.toFixed(3)} + aa, p.x));

    // 表紙
    vec2 a = vec2((p.x - ${f8.toFixed(3)}) / ${p8.toFixed(4)}, q.y);
    vec3 art = mix(uBlank, texture2D(tCover, a, blur - .35).rgb, uFade);
    // 帯の紙厚が落とす影
    art *= mix(.55, 1., smoothstep(0., .022, p.x - ${f8.toFixed(3)}));
    col = mix(col, art, smoothstep(${f8.toFixed(3)} - aa, ${f8.toFixed(3)} + aa, p.x));

    // 冊子を押さえる 4 つのツメ
    vec2 t = vec2(abs(abs(p.x - 1.215) - .42) / .085, min(p.y, 2. - p.y) / .062);
    float tab = 1. - smoothstep(.86, 1., length(t));
    float rim = smoothstep(.72, .9, length(t)) * tab;
    col = mix(col, col * .86 + lamp * mix(.030, .075, uLight), tab * .8) + lamp * rim * .10;

    // 透明な縁。天井の灯りで上辺が光り、下辺は沈む
    float inner = smoothstep(${.03.toFixed(3)} - aa, ${.03.toFixed(3)} + aa, e);
    vec3 rimCol = plastic + lamp * (.05 + .55 * line(e, .004, max(.006, aa * 1.2)) + .16 * line(e, ${.03.toFixed(3)}, max(.005, aa)));
    rimCol *= mix(.45, 1.15, smoothstep(0., 2., p.y));
    col = mix(rimCol, col, inner);

    // 天窓の映り込み。見る角度で滑る
    float u = R.y - R.x * .62;
    float pane = smoothstep(.0, .006 + aa * .15, u - .004) * (1. - smoothstep(.02, .22, u));
    float slit = smoothstep(.0, .004 + aa * .15, u + .022) * (1. - smoothstep(-.012, -.006, u));
    float sweep = exp(-sq((abs(R.x) - .52) / .13)) * .55;
    col = col * (1. - .05 * pane) + lamp * (pane * .062 + slit * .04 + sweep * .13) * mix(.85, 1.15, uLight) * inner;
  } else if (vFace < 1.5) {
    vec3 obi = mix(uPaper, texture2D(tObi, vec2(vUv.x * SPINE, vUv.y), blur - .3).rgb, uObiOn);
    float e = min(vUv.x, 1. - vUv.x);
    col = mix(plastic + lamp * .22, obi, smoothstep(.02, .09, e)) * .9;
  } else if (vFace > 2.5) {
    // 裏: 帯と同じ色の紙の中央に、表と同じ絵を小さく刷る
    vec2 a = vec2((vUv.x - .5) / ${(h8*.8).toFixed(4)} + .5, (vUv.y - .5) / .8 + .5);
    vec2 w = fwidth(a), b = smoothstep(vec2(0.), w, a) * smoothstep(vec2(0.), w, 1. - a);
    vec3 art = mix(uBlank, texture2D(tCover, a, blur - .35).rgb, uFade);
    float e = min(min(vUv.x, 1. - vUv.x), min(vUv.y, 1. - vUv.y));
    col = mix(plastic + lamp * .22, mix(uPaper * .62, art, b.x * b.y), smoothstep(.008, .02, e)) * .8;
  } else {
    // 側面の樹脂: 前後の縁だけ光を拾う
    float e = min(vUv.x, 1. - vUv.x), f = min(vUv.y, 1. - vUv.y);
    float k = N.y > .5 ? min(vUv.y, 1. - vUv.y) : e;
    col = plastic * 1.5 + lamp * (.42 * (1. - smoothstep(0., .22, k)) + .10 * line(k, .42, .08)) * mix(.6, 1., uLight);
  }
  // 明るい部屋では、脇のジャケットもあまり暗く沈まない
  col = col * mix(uShade, pow(max(uShade, 0.), .5), uLight) + lamp * fres * .30 * mix(.5, 1., uLight);
  gl_FragColor = vec4(applyMirror(col, vW), 1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb += dither(gl_FragCoord.xy);
}`,w8=null,T8=[];function E8(e){let t=null,n={..._y,tCover:{value:null},tObi:{value:null},uPaper:{value:new X},uBlank:{value:new X},uFade:{value:0},uObiOn:{value:0},uShade:{value:1}},r=new tp({uniforms:n,vertexShader:S8,fragmentShader:C8}),i=w8??=s2(),a=()=>{let e=new no,t=new ul(r2,i);return t.position.x=py.PEEK,e.add(new ul(x8,r),t),[e,t]},[o,s]=a(),[c,l]=a(),u=null,d=!0,f={object:o,mirror:c,disc:s,mirrorDisc:l,item:null,get blank(){return!!f.item&&!n.uObiOn.value},setItem(e){f.item!==e&&(f.item=e,u=null,d=!0,n.uObiOn.value=n.uFade.value=0,n.tCover.value=n.tObi.value=null,t&&T8.push(t),t=null,e&&(n.uPaper.value.set(Sy(e)[0]),n.uBlank.value.copy(n.uPaper.value).multiplyScalar(.72)))},print(){f.item&&(t=function(){let e=T8.pop();if(e)return e;let t=Object.assign(document.createElement(`canvas`),{width:v8+y8,height:g8});return{ctx:t.getContext(`2d`,{willReadFrequently:!0}),tex:a8(t)}}(),function(e,t){let[n,r]=Sy(t),{title:i,label:a}=E(t.title),o=t.authors.join(`　`),s=v8+y8;e.fillStyle=n,e.fillRect(0,0,s,g8),e.fillStyle=r,e.font=`600 27px ${hy.mincho}`,e2(e,i,v8/2,40,27,660),e.font=`400 20px ${hy.gothic}`,e2(e,o,v8/2,742,20,250);let c=v8;e.font=`600 54px ${hy.mincho}`;let l=b8(e,i,54,834,2);l.length===1?e2(e,l[0],c+y8-58,40,54,834):(e.font=`600 43px ${hy.mincho}`,b8(e,i,43,834,2).forEach((t,n)=>e2(e,t,c+y8-33-n*53,40,43,834))),e.font=`500 26px ${hy.gothic}`,e2(e,o,c+27,44,26,824),e.globalAlpha=.45,e.fillRect(c+13,896,y8-26,1.5),e.globalAlpha=1,e.textAlign=`center`,e.textBaseline=`alphabetic`;let u=c+y8/2,d=y8-24;e.font=`600 24px ${hy.gothic}`;let f=Cy(t),p=a||(f?``:pu(t.genre));p&&e.fillText(p,u,g8-(f?78:58),d),e.font=`400 24px ${hy.gauge}`,f&&e.fillText(f,u,g8-(p?38:58),d)}(t.ctx,f.item),t.tex.needsUpdate=!0,n.tObi.value=t.tex,n.uObiOn.value=1)},bind(t){let r=f.item&&e.get(f.item)?.tex;return t||=d,d=!1,!r||r===u?!1:(n.tCover.value=u=r,t&&(n.uFade.value=1),!0)},setOrder(e){for(let t of[o,c])t.children.forEach((t,n)=>{t.renderOrder=e+n*.5})},setShade(e){n.uShade.value=e},setPeek(e){s.position.x=l.position.x=py.PEEK+(e-1)*(e<1?.1:.2),s.visible=l.visible=e>-1.95},sync(){c.position.copy(o.position),c.quaternion.copy(o.quaternion),c.scale.copy(o.scale)},update(e){return!u||n.uFade.value>=1?!1:(n.uFade.value=Math.min(1,n.uFade.value+e*4.5),!0)}};return f}var ex=py.S/2,tx=Math.tan(28*Math.PI/360),nx=`
varying vec3 vW, vN;
${by}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// 天井のダウンライトに照らされた面の明るさ
float lit(vec3 N) { return .30 + .55 * max(0., N.y) + .50 * max(0., dot(N, normalize(vec3(-.25, .45, .85)))); }
// 磨いた真鍮。上を向いた面は灯りを、立った面はカメラ側のほの暗い室内を映す
vec3 brass(vec3 N, vec3 V) {
  vec3 R = reflect(-V, N), base = mix(vec3(.80, .43, .13), vec3(.95, .66, .31), uLight);
  float sky = smoothstep(-.2, .9, R.y), strip = exp(-sq((R.y - .42) / .12));
  return base * (mix(.10, .34, uLight) + .26 * max(0., N.z) + .5 * sky + 1.1 * strip);
}
`,rx=`
  gl_FragColor = vec4(applyMirror(col, vW), 1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb += dither(gl_FragCoord.xy);
`,ix=(e,t,n,r={})=>new tp({uniforms:{..._y,...r},vertexShader:`
varying vec3 vW, vN;
${e}
void main() {
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = modelMatrix * instanceMatrix;
  #endif
  vec4 w = m * vec4(position, 1.);
  vW = w.xyz;
  vN = mat3(m) * normal;
  ${t}
  gl_Position = projectionMatrix * viewMatrix * w;
}`,fragmentShader:e.replace(/^attribute.*$/gm,``)+nx+n}),ax=.1,ox=0,sx=1,cx=2;function lx(e,t,n,r=ox){let i=[],a=[],o=[],s=[],c=[],l=(e,t,n,[r,l])=>{let u=i.length/3;e.forEach((e,c)=>{i.push(...e),a.push(...t),o.push(...n[c]),s.push(r,l)});for(let t=2;t<e.length;t++)c.push(u,u+t-1,u+t)},u=e.map(e=>e[0]),d=e.map(e=>e[1]),f=Math.min(...u),p=Math.min(...d),m=[Math.max(...u)-f,Math.max(...d)-p],h=e.map(([e,t])=>[e-f,t-p]);l([...e].reverse().map(([e,t])=>[n,t,e]),[1,0,0],[...h].reverse(),m),l(e.map(([e,n])=>[t,n,e]),[-1,0,0],h,m),e.forEach(([r,i],a)=>{let[o,s]=e[(a+1)%e.length],c=Math.hypot(o-r,s-i),u=n-t,d=c>u,f=[[0,0],[0,u],[c,u],[c,0]].map(([e,t])=>d?[e,t]:[t,e]);l([[t,i,r],[n,i,r],[n,s,o],[t,s,o]],[0,-(o-r)/c,(s-i)/c],f,d?[c,u]:[u,c])});let g=new sc,_=i.length/3,v=ni([...i.slice(0,9),n].join())%97;return g.setAttribute(`position`,new Z(i,3)),g.setAttribute(`normal`,new Z(a,3)),g.setAttribute(`uv`,new Z(o,2)),g.setAttribute(`aSize`,new Z(s,2)),g.setAttribute(`aBoard`,new Z(Array.from({length:_},()=>[v,r]).flat(),2)),g.setIndex(c),g}var ux=(e,t,n,r)=>[[e,n],[t,n],[t,r],[e,r]],dx=()=>ix(`
attribute vec2 aSize, aBoard; attribute float aDim;
varying vec2 vUv, vSize, vBoard; varying float vSide, vX;
`,`
  vUv = uv; vSize = aSize; vBoard = aBoard; vX = position.x; vSide = aDim;`,`
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), col;
  vec2 e = min(vUv, vSize - vUv);
  if (vBoard.y > .5 && vBoard.y < 1.5) {
    // 金具: 叩いた面のうねりと、2 本の丸ねじ
    vec3 n = normalize(N + .05 * vec3(noise(vUv * 31.) - .5, noise(vUv * 29. + 7.) - .5, 0.));
    col = brass(n, V) * (.82 + .3 * noise(vUv * vec2(9., 60.)));
    float s = length(vec2(vUv.x - vSize.x * .5, abs(vUv.y - vSize.y * .5) - vSize.y * .30));
    col *= 1. - .55 * (1. - smoothstep(.024, .030, s)) + .75 * (1. - smoothstep(.016, .024, s));
    col *= smoothstep(0., .008, min(e.x, e.y)) * .5 + .5;
  } else {
    // 板: 年輪の縞と細い導管。角は手ずれで白く、木口は黒ずむ
    vec2 g = vUv + vec2(vBoard.x * 3.7, vBoard.x * 1.3);
    float bend = noise(vec2(g.x * .9, g.y * 2.)) * .22;
    float ring = noise(vec2(g.x * .5, (g.y + bend) * 17.)), pore = noise(vec2(g.x * 5., g.y * 130.));
    vec3 a = mix(vec3(.060, .030, .016), vec3(.60, .40, .21), uLight), b = mix(vec3(.170, .088, .044), vec3(.86, .66, .42), uLight);
    col = mix(a, b, ring * .75 + pore * .35) * (.82 + .36 * hash(vec2(floor(vBoard.x + .5), 5.)));
    float wear = 1. - smoothstep(0., .022 + .02 * noise(g * 14.), min(e.x, e.y));
    col = mix(col, mix(vec3(.33, .19, .10), vec3(.93, .80, .60), uLight), wear * .55);
    // 釘
    vec2 k = vec2(min(vUv.x, vSize.x - vUv.x) - .05, abs(vUv.y - vSize.y * .5) - vSize.y * .24);
    if (vSize.x > 1.) col *= 1. - .7 * (1. - smoothstep(.008, .013, length(k)));
    float light = lit(N);
    // 箱の内側は、ジャケットの陰で奥ほど暗い
    if (vBoard.y > 1.5 || N.x * vX < -.1 || (N.z > .5 && vW.z < ${(C6.front-.1).toFixed(2)})) light *= .12 + .5 * smoothstep(.2, 1.1, vW.y);
    // 足元と、板の合わせ目の陰
    light *= mix(.55, 1., smoothstep(0., .22, abs(vW.y)));
    col = col * light * mix(mix(vec3(1.), uGlow, .55) * 1.05, vec3(.80), uLight) + col * uAmb * mix(.35, .08, uLight);
  }
  col *= mix(1., mix(.42, .92, uLight), vSide); // 左右の箱は一歩引いた暗さ
  ${rx}
}`);function fx(){let e=Object.assign(document.createElement(`canvas`),{width:768,height:176}),t=e.getContext(`2d`),n=new nu(e);n.colorSpace=rr,n.anisotropy=8;let r=1.36*e.height/e.width,i=new ul(new mf(1.36,r),ix(`varying vec2 vUv;`,`vUv = uv;`,`
uniform sampler2D tCard; uniform float uDim;
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  vec2 e = min(vUv, 1. - vUv) * vec2(${1.36.toFixed(3)}, ${r.toFixed(3)});
  float rim = min(e.x, e.y);
  vec3 col = texture2D(tCard, vUv).rgb * mix(.40, .92, uLight) * mix(uGlow, vec3(1.), .6);
  col *= mix(.55, 1., smoothstep(.018, .034, rim));
  col = mix(brass(normalize(N + vec3(0., rim < .009 ? .5 : -.35, 0.)), V), col, smoothstep(.016, .019, rim));
  col *= mix(1., mix(.62, .94, uLight), uDim);
  ${rx}
}`,{tCard:{value:n},uDim:{value:0}})),a=null;return{mesh:i,set(r){if(r===a)return;a=r;let{width:i,height:o}=e;t.fillStyle=`#e8dcc2`,t.fillRect(0,0,i,o),t.fillStyle=`#2a1a10`,t.fillRect(44,34,i-88,2),t.fillRect(44,o-36,i-88,2),t.textAlign=`center`,t.textBaseline=`middle`,t.font=`600 74px ${hy.mincho}`,t.fillText(r,i/2,o/2+3,i-110),n.needsUpdate=!0}}}var px={r:1.02,collar:.3,shoulder:2.1,top:2.76};function mx({scene:e,renderer:t}){let n=new no,r=function(){let e=w6.side*2+1,t=new to,n=new no,r=new no,i=new xl(function(){let{half:e,floor:t,front:n,back:r,lip:i,side:a}=C6,o=e-ax,s=r-ax,c=n+ax,l=[lx(ux(r,n,0,t),-o,o,cx)],u=e=>Math.min(c,c+(e-i)/(a-i)*(r+1.2-c)),d=.028,f=(a-d*2)/3;for(let t=0;t<3;t++){let n=t*(f+d),a=n+f,p=n<i&&a>i?[[s,n],[c,n],[c,i],[u(a),a],[s,a]]:[[s,n],[u(n),n],[u(a),a],[s,a]];for(let t of[-e,o])l.push(lx(p,t,t+ax));l.push(lx(ux(s,r,n,a),-o,o))}let p=i/2;l.push(lx(ux(n,c,0,p-d/2),-o,o),lx(ux(n,c,p+d/2,i),-o,o));let m=.012,h=i-.05;for(let t of[-1,1]){let n=[t*(e-.3),t*(e+m)].sort((e,t)=>e-t);l.push(lx(ux(c,c+m,.05,h),...n,sx)),l.push(lx(ux(c-.3,c+m,.05,h),...[t*e,t*(e+m)].sort((e,t)=>e-t),sx))}return uy(l)}(),dx(),e),a=new xl(i.geometry,i.material,e),o=new pl(new Float32Array(e),1);i.geometry.setAttribute(`aDim`,o),a.instanceMatrix=i.instanceMatrix,i.frustumCulled=a.frustumCulled=!1,r.scale.y=-1,r.add(a);let s=Array.from({length:e},fx);return n.add(i,r,...s.map(e=>e.mesh)),{group:n,place(n,r){let a=r.names.length;if(_y.uCrate.value.set(C6.half,C6.front+ax,C6.back-ax,a?n:0),!n)return;let c=Math.round(r.at),l=[-w6.side,w6.side];for(let n=c-w6.side;n<=c+w6.side;n++){let c=rb(n,e),l=(n-r.at)*w6.pitch,u=s[c],d=u.mesh.visible=ab(n,a);t.position.x=l,t.scale.setScalar(+d),t.updateMatrix(),i.setMatrixAt(c,t.matrix),d&&(o.array[c]=u.mesh.material.uniforms.uDim.value=sb(n,r),u.set(r.names[rb(n,r.names.length)]),u.mesh.position.set(l,C6.lip/2,C6.front+ax+.006))}i.instanceMatrix.needsUpdate=o.needsUpdate=!0,ib(a)||([l[0],l[1]]=[Math.max(l[0],-c),Math.min(l[1],a-1-c)]),_y.uAisle.value.set((c-r.at)*w6.pitch,l[0],l[1])}}}(),i=function(){let e=T6.z+py.D/2+.05,t=e-vy,n=new xl(uy([new ou(60,.13,t).translate(0,-.065,vy+t/2),new ou(60,.075,.03).translate(0,.0225,e+.017)]),ix(`varying float vLip, vUnder;`,`vLip = step(${(e+.001).toFixed(4)}, position.z); vUnder = position.y < -.12 ? 1. : -7.;`,`
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), col;
  float x = vW.x + uPan.x, near = exp(-sq((vW.x - uSpot.x) / .9)) * step(vW.y, uSpot.y) * step(uSpot.y - ${T6.gapY.toFixed(2)}, vW.y) * uSpot.w;
  if (vLip > .5 && N.y > -.5) {
    // 真鍮の縁。ジャケットの間からこぼれる灯りで、列ごとに艶が寄る
    float lamp = .5 + .5 * cos(x / uPan.y * 6.2832);
    col = brass(N, V) * (.50 + .45 * lamp + .9 * near) * (.94 + .12 * noise(vec2(x * 40., vW.y * 300.)));
  } else if (N.y < -.5) {
    col = uGlow * mix(1.25, 1.0, uLight); // 棚板の裏に仕込んだ灯り
  } else {
    float ring = noise(vec2(x * .5, vW.y * 60. + 3.)), pore = noise(vec2(x * 5., vW.y * 210.));
    col = mix(mix(vec3(.020, .010, .005), vec3(.52, .36, .20), uLight), mix(vec3(.062, .031, .015), vec3(.76, .58, .37), uLight), ring * .7 + pore * .4);
    col *= lit(N) * (1. + near);
    // 灯りは板の下端に回り込んで、細い光の線になる
    col += uGlow * max(0., vUnder) * mix(.95, .55, uLight);
  }
  ${rx}
}`),5);n.frustumCulled=!1;let r=new ul(new mf(1,1).translate(0,-.5,0),new tp({uniforms:_y,transparent:!0,depthWrite:!1,blending:2,vertexShader:`varying vec2 vUv; varying float vH; void main() { vUv = uv; vH = length(modelMatrix[1].xyz); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`varying vec2 vUv; varying float vH; ${by}
void main() {
  float t = 1. - vUv.y, w = mix(.10, 1., t), x = abs(vUv.x - .5) * 2.;
  float a = (1. - smoothstep(w * .35, w, x)) * smoothstep(0., .12, t) * mix(1., .22, smoothstep(1. - 2.7 / vH, 1. - 2. / vH, t)) * (1. - smoothstep(1. - .5 / vH, 1., t));
  gl_FragColor = vec4(uGlow * a * uSpot.w * mix(.016, .010, uLight), 1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb += dither(gl_FragCoord.xy) * step(.001, a);
}`}));r.renderOrder=200;let i=new no;i.add(n,r);let a=new to,o=0;return{group:i,place(e,t,i,s,c){if(e&&t!==o){o=t,n.count=t+1;for(let e=0;e<=t;e++)a.position.y=pb(t-1,t)-ex+e*T6.gapY,a.updateMatrix(),n.setMatrixAt(e,a.matrix);n.instanceMatrix.needsUpdate=!0}_y.uGallery.value.set(pb(t-1,t)-ex,T6.gapY,t,e),_y.uPan.value.set(i,s);let l=pb(0,t)+ex+1.6;r.visible=c.k*e>0,r.position.set(c.x,l,T6.z+.9),r.scale.set(3.3,Math.max(.01,l-c.y+ex+.3),1),_y.uSpot.value.set(c.x,c.y,0,c.k*e)}}}(),a=function(){let{r:e,collar:t,shoulder:n,top:r}=px,i=[[1.2,0],[1.2,.1],[1.15,.125],[1.15,.2],[1.09,.23],[1.09,t],[e,t+.001]],a=[[e,t+.002],[e,n]];for(let t=1;t<=14;t++){let i=t/14*1.44;a.push([e*Math.cos(i),n+(r-n-.12)*Math.sin(i)])}a.push([.09,r-.06],[.05,r],[.001,r+.01]);let o=e=>new pf(e.map(([e,t])=>new J(e,t)),72),s=ix(``,``,`
float glow(float d, float w) { return w * w / (d * d + w * w); }
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), col;
  vec3 lamp = mix(uGlow, vec3(1.), .4);
  float y = abs(vW.y);
  if (y < ${t.toFixed(2)}) {
    // 口金。ローレットの刻みが台と一緒に回る
    float a = atan(vW.x, vW.z - uRing.x) - uRing.z;
    col = brass(N, V) * (.7 + .3 * smoothstep(-.4, .4, sin(a * 96.) * step(.125, y) * step(y, .2)));
    col += vec3(1., .36, .07) * .5 * smoothstep(.16, .30, y);
  } else {
    // 奥行きのある中身を、視線に正対する面へ描く
    vec2 side = normalize(vec2(V.z, -V.x));
    float s = dot(vW.xz - vec2(0., uRing.x), side), rim = abs(s) / ${e.toFixed(2)}, tilt = V.y / length(V.xz);
    float fres = pow(1. - max(0., dot(N, V)), 3.);
    float up = (y - ${t.toFixed(2)}) / ${(n-t).toFixed(2)};
    vec3 amber = vec3(1., .33, .055);
    // 煙色のガラスにこもる灯り
    col = mix(vec3(.010, .0055, .003), vec3(.30, .17, .07), uLight);
    col += amber * (.030 + .13 * exp(-up * 2.8)) * (1. - rim * rim * .6) * (1. - smoothstep(.7, 1.5, up));
    // 円筒に並ぶ 10 本のフィラメント。手前を横切るものほど明るい
    float span = smoothstep(.10, .14, up) * (1. - smoothstep(.91, .95, up));
    for (int i = 0; i < 10; i++) {
      float f = float(i) * .62832 + uRing.z, front = .5 + .5 * cos(f - atan(V.x, V.z));
      float x = s - sin(f - atan(V.x, V.z)) * .66;
      float coil = .82 + .18 * sin(y * 96. + float(i));
      col += amber * (glow(x, .010) * 1.5 * coil + exp(-abs(x) * 13.) * .16) * mix(.12, 1., front * front) * span;
      col += vec3(1., .66, .28) * (1. - smoothstep(.004, .011, abs(x))) * 1.5 * front * front * span;
    }
    // 芯の陽極: 縦に襞の付いた黒い箱
    float core = (1. - smoothstep(.355, .37, abs(s))) * smoothstep(.13, .135, up) * (1. - smoothstep(.925, .93, up));
    vec3 plate = mix(vec3(.022, .018, .016), vec3(.10, .085, .07), uLight) * (.6 + .5 * cos(s * 42.)) + amber * .07 * (1. - up);
    col = mix(col, plate + amber * glow(abs(abs(s) - .18), .008) * .30, core * .82);
    // フィラメントを張る 2 枚の円盤
    for (int i = 0; i < 2; i++) {
      float h = i == 0 ? .12 : .94, w = sqrt(max(0., 1. - sq(s / .80)));
      float e = (up - h) * ${(n-t).toFixed(2)} / max(.03, tilt * .80);
      float disc = (1. - smoothstep(w, w + .06, abs(e))) * step(abs(s), .80);
      vec3 mica = mix(vec3(.085, .050, .026), vec3(.40, .28, .16), uLight) + amber * (i == 0 ? .30 : .16) * (1. - .5 * abs(s));
      col = mix(col, mica + lamp * .35 * (1. - smoothstep(.0, .10, abs(abs(e) - w))) , disc * .8);
    }
    // 頭部の内側に付いた銀色のゲッター膜
    float getter = smoothstep(${(n+.02).toFixed(2)}, ${(n+.34).toFixed(2)}, y);
    vec3 R = reflect(-V, N);
    vec3 silver = mix(vec3(.05, .036, .026), vec3(.27, .22, .17), uLight) + lamp * (mix(.55, .34, uLight) * exp(-sq((R.y - .75) / .16)) + .10 * smoothstep(0., 1., R.y)) + amber * .12 * (1. - smoothstep(.2, .9, N.y));
    col = mix(col, silver, getter * .92);
    // ガラスの縁と、両脇の縦長の映り込み
    col += amber * fres * .40 + lamp * fres * .12;
    col += lamp * (.30 * exp(-sq((s + .70) / .035)) + .13 * exp(-sq((s - .78) / .05))) * smoothstep(.0, .12, up) * (1. - smoothstep(.86, 1.02, up));
  }
  ${rx}
}`),c=uy([o(i),o(a)]),l=new ul(c,s),u=new ul(c,s),d=new no;d.scale.y=-1,d.add(u);let f=new no;return f.position.z=E6.z,f.add(l,d),{group:f,place(e,t){_y.uRing.value.set(E6.z,E6.radius,t,e)}}}(),o=function(){let e=e=>new pf(e.map(([e,t])=>new J(e,t)),20),t=yy.tubeY,n=vy+.2,r=[[.072,0],[.072,.21]];for(let e=1;e<=6;e++)r.push([.072*Math.cos(e/6*1.5),.21+.075*Math.sin(e/6*1.5)]);let i=new xl(uy([e(r).translate(0,t-.13,n),e([[.001,-.09],[.05,-.085],[.088,-.03],[.088,.012],[.072,.013]]).translate(0,t-.13,n),new ou(.03,.03,.2).toNonIndexed().translate(0,t-.18,n-.1)].map(e=>e.index?e.toNonIndexed():e)),ix(`varying float vY, vGlass;`,`vY = position.y - ${(t-.13).toFixed(3)}; vGlass = step(${(t-.116).toFixed(3)}, position.y);`,`
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), col = brass(N, V) * .8;
  if (vY > .0145) {
    float s = dot(N, normalize(vec3(V.z, 0., -V.x))), px = distance(vW, cameraPosition) * uPixel;
    float wire = (1. - smoothstep(.002, .010 + px, abs(abs(s * .072) - .020))) * smoothstep(.02, .05, vY) * (1. - smoothstep(.19, .225, vY));
    col = vec3(1., .33, .055) * (.16 + .55 * exp(-s * s * 5.) * (1. - smoothstep(.06, .30, vY))) + vec3(1., .62, .24) * wire * 1.6;
    col += uGlow * .5 * smoothstep(.75, 1., abs(s)) + uGlow * .35 * smoothstep(.225, .27, vY);
  }
  ${rx}
}`),20),a=new to;for(let e=0;e<20;e++)a.position.x=(e-10+.5)*yy.tube,a.updateMatrix(),i.setMatrixAt(e,a.matrix);let o=!0;return{group:i,setTheme(e){o=e!==`light`},place(e){let t=o&&innerHeight>=500?e:0;i.visible=t>0,_y.uBulb.value=t}}}();n.add(r.group,i.group,a.group,o.group),e.add(n);let s=new J;return{group:n,setTheme(e){o.setTheme(e)},place({flow:e,crate:n,wall:c,ring:l,pan:u,gap:d,turn:f,rows:p,spot:m,aisle:h}){r.group.visible=n>0,i.group.visible=c>0,a.group.visible=l>0,r.place(n,h),i.place(c,p,u,d,m),a.place(l,f),o.place(e),_y.uPixel.value=2*tx/t.getDrawingBufferSize(s).y}}}var hx=2,gx=3,_x=22,vx=.42,yx=1e6,bx=()=>({position:new Y,quaternion:new ri,shade:1,peek:0});function xx(e,{scene:t,covers:n,idle:r}){let i=new no,a=new no;a.scale.y=-1,i.add(a),t.add(i);let o=new Map,s=fb(e),c=e===`crate`,l=1,u=1,d=1,f=1,p=[{name:``,items:[],at:0,pos:0,slot:0}],m=0,h=p[0].items,g=0,_=null,v=null,y=null,b=null,x=``;function S(e,t){let s=Math.floor(e/yx),c=e%yx,l=p[s].items[c],u=r.findIndex(e=>e.item===l&&(t!==`spot`||e.rack===s));if(t&&u<0)return null;let d=u>=0?r.splice(u,1)[0]:r.shift()||Object.assign(E8(n),{key:0,rack:0,index:0,hover:0,focus:0,now:bx()});return Object.assign(d,{key:e,rack:s,index:c,hover:0,focus:0}),d.object.parent!==i&&(i.add(d.object),a.add(d.mirror)),d.setItem(l),o.set(e,d),d}function C(e){o.delete(e.key),e.object.visible=e.mirror.visible=!1,r.push(e)}function w(e,t,n){return s.pose(e,Math.floor(t/l)-n,t%l,l,d),e}function T(e,t,n,r,i){return w(e,t,n.pos),e.position.x=(r-i.at)*w6.pitch,r===i.lit&&t===Math.round(n.pos)&&(e.position.y+=.14*i.glow),e.shade*=1-vx*sb(r,i),e}let E=bx(),D=new ws(new Y,1.9);function O(t,n,r){let i=Math.floor(t.index/l)-n;t.now.hide=e===`wall`&&Math.abs(i)>u/2+.49;let a=w(t.now,t.index,n);s.react(a,i,t.hover,t.focus,f),a.position.x+=g,c&&(a.shade*=1-vx*sb(p[m].slot,r))}let k={group:i,dirty:!0,setView(e,t){let n=p;p=e.map(({name:e,items:t,at:r})=>{let i=n.find(t=>t.name===e),a=i?.pos??r;return{name:e,items:t,at:r,pos:Math.abs(a-r)<3?a:r,slot:i?.slot??0}}),m=t,h=p[m].items,x=``;for(let e of[...o.values()])C(e);k.dirty=!0},setGrid(e,t){({rows:l,cols:u,gap:d}=e),f=t,k.dirty=!0},release(){for(let e of[...o.values()])C(e);x=``,n.want(e,[],!1),k.dirty=!0},has:e=>[...o.values()].some(({item:t})=>t&&e.has(t.id)),ask(){x=``,k.dirty=!0},hidden(e){let t=_===null?null:o.get(m*yx+_);t&&(t.object.visible=!0),_=e,k.dirty=!0},setHover(e){e!==v&&(v=e,k.dirty=!0)},select(e){e!==y&&(y=e,k.dirty=!0)},layout(t,r,i,a){let d=b===null||!r?0:Math.abs(t-b)/r*l;b=t;let[f,w]=s.reach(u),A=m*yx;c&&(p[m].pos=t,p[m].slot=i.goal-(ib(p.length)?p.length*Math.round((i.goal-i.at)/p.length):0),g=(p[m].slot-i.at)*w6.pitch);let j=new Set;for(let e=Math.round(t)-f;e<=Math.round(t)+w;e++)for(let t=0;t<l;t++)h[e*l+t]&&j.add(A+e*l+t);let M=c&&function(e,t,n){let r=!1,i=Math.round(t.at),[a,o]=s.reach(0);for(let s=i-w6.side;s<=i+w6.side;s++){let i=rb(s,p.length),c=p[i];if(i===m||!ab(s,p.length))continue;c.slot=s,c.pos!==c.at&&(c.pos=Math.abs(c.at-c.pos)<.002?c.at:c.pos+(c.at-c.pos)*(1-Math.exp(-n*8.5)),r=!0);let l=Math.round(c.pos);for(let n=Math.max(0,l-a);n<=l+o&&n<c.items.length;n++)D.center.copy(T(E,n,c,s,t).position),t.frustum.intersectsSphere(D)&&e.add(i*yx+n)}return r}(j,i,r);for(let e of[...o.values()])j.has(e.key)||C(e);for(let e of[`spot`,`book`])for(let t of j)o.has(t)||S(t,e);let N=[];for(let e of j){let n=o.get(e)||S(e),a=n.rack===m,c=n.index;for(let[e,t]of[[`hover`,+(a&&v===c)],[`focus`,+(a&&y===c)]])Math.abs(t-n[e])>.002?(n[e]+=(t-n[e])*(1-Math.exp(-r*11)),M=!0):n[e]=t;a?O(n,t,i):T(n.now,c,p[n.rack],p[n.rack].slot,i);let l=!a||c!==_&&!n.now.hide;n.object.visible=l,n.mirror.visible=l&&a&&s.mirror,n.object.position.copy(n.now.position),n.object.quaternion.copy(n.now.quaternion),l&&(n.sync(),n.setShade(n.now.shade),n.setPeek(n.now.peek),N.push(n))}let P=e=>e.rack===m?Math.abs(Math.floor(e.index/l)-t)-e.focus*.4:3+Math.abs(e.index-p[e.rack].pos)+Math.abs(e.now.position.x);N.sort((e,t)=>P(e)-P(t));let F=d>_x*Math.sqrt(l),I=c&&i.at!==i.goal,ee=F||I?1:hx,te=I?1:gx;N.forEach((e,t)=>{if(e.setOrder(t),te>0&&e.bind(F)&&(te--,I&&(ee=0)),e.rack===m||Math.abs(e.index-p[e.rack].pos)<1.5){for(;e.blank&&ee>0;)e.print(),ee--;e.blank&&(M=!0)}e.update(r)&&(M=!0)}),te<=0&&(M=!0);let L=N.map(e=>e.item),R=a+L.map(({id:e})=>e).join();!F&&R!==x&&(x=R,n.want(e,L,a)),F&&(M=!0),k.dirty=M},homeOf(e,t){let n=b===t?o.get(m*yx+e):void 0;if(n)return n.now;let r=w(bx(),e,t);return r.position.x+=g,r},pick(e,t=null){let n=[...o.values()].filter(e=>e.rack===m&&e.object.visible),r=e.intersectObjects([...n.map(e=>e.object),...t?[t]:[]],!0)[0]?.object.parent;return r?r===t?_:n.find(e=>e.object===r).index:null},slotAt(e){let t=[...o.values()].filter(e=>e.rack!==m&&e.object.visible),n=e.intersectObjects(t.map(e=>e.object),!0)[0];return n?p[t.find(e=>e.object===n.object.parent).rack].slot:null}};return k}var Sx=Math.PI*2,Cx=Math.tan(28*Math.PI/360),wx=160,Tx=8.5,Ex=(e,t,n)=>Math.max(t,Math.min(n,e)),e5=()=>({position:new Y,target:new Y,ox:0,oy:0});function t5(e,t,n,r,i,a,o,s){let c=Math.min(n.w/r,n.h/i,a),l=t.h/(2*Cx*c);return e.target.copy(o),e.position.set(o.x,o.y+l*Math.sin(s),o.z+l*Math.cos(s)),e.ox=t.w/2-(n.x+n.w/2),e.oy=t.h/2-(n.y+n.h/2),c}function n5(e,t,n,r=n.h){e.position.copy(t.position),e.lookAt(t.target),e.aspect=n.w/n.h,e.setViewOffset(n.w,n.h,t.ox,t.oy,n.w,r),e.updateMatrixWorld()}function r5(){let e=new J,t=new J;return{to:e,now:t,get moving(){return t.distanceToSquared(e)>1e-6},sway(n,r){t.lerp(e,1-Math.exp(-r*5));let i=n.position.distanceTo(n.target)/8.4;n.position.x+=t.x*.16*i,n.position.y+=t.y*-.06*i}}}function i5(e,t,n,{onIndex:r,onBox:i,onAisle:a,onPlayRequest:o,onFlip:s}){let{size:c,covers:l,reducedMotion:u}=n,d=fb(e),f=e===`wall`,p=e===`crate`,m=t.getContext(`2d`,{alpha:!1}),h=xx(e,n),g=new fm(28,1,.1,80),_=e5(),v=e5(),y=r5(),b=[],x=1,S=1,C=1,w=200,T=0,E=0,D=0,O=0,k=!1,A=!1,j=0,M={at:0,goal:0,v:0,lit:null,on:!1,glow:0,names:[``],frustum:new Tl},N={x:0,y:pb(0,1),k:1},P={flow:+(e===`flow`),crate:+p,wall:+f,ring:+(e===`ring`),pan:0,gap:1,turn:0,rows:1,spot:N,aisle:M},F=new X(`#6a5a4a`),I=new X().copy(F),ee=new Ei,te=new Y,L=new Eo;function R(){Ce.dirty=!0,n.wake()}function ne(){b[D]&&I.copy(l.tintOf(b[D]))}let z=()=>Math.max(0,b.length-1),B=e=>Math.floor(e/x),re=e=>gb(e,S,B(z())),ie=e=>Ex(e,re(0),re(1/0));function ae(e){O=B(e)-E,h.select(e),e!==D&&(D=e,ne())}function oe(){A=!1,T=E=re(B(D)),ae(D)}function V(e){A=!0;let t=Math.round(e),i=n.coming(Ce)&&!f?b[t]:void 0;n.finishClosing();let a=i?b.findIndex(({id:e})=>e===i.id):-1;E=ie(a<0?e:e+a-t);let o=f?Math.min(z(),Ex(Math.round(E+O),0,B(z()))*x+D%x):Math.round(E);o!==D&&(D=o,h.select(o),ne(),r(o))}function H(e){V(re(e)),O=B(D)-E,u&&(T=E),R()}function se(e,t=!1){n.finishClosing(),A=!1,Se(null),e=Ex(Math.round(e),0,z()),E=re(Math.abs(B(e)-E)>(S-1)/2?B(e):E);let i=e!==D;ae(e),i&&r(e),(t||u)&&(T=E),R()}function ce(){M.at=M.goal,M.v=0}function le(){if(!p)return 0;let e=h.slotAt(ue);if(e!==null)return e-M.goal;let t=Math.round(M.at),n=0,r=1/0;for(let e=t-w6.side;e<=t+w6.side;e++){if(!ab(e,M.names.length))continue;let t=(e-M.at)*w6.pitch;L.min.set(t-C6.half,0,C6.back),L.max.set(t+C6.half,C6.side,C6.front);let i=e===M.goal?1/0:ue.ray.intersectBox(L,te)?.distanceTo(ue.ray.origin)??1/0;i<r&&(r=i,n=e-M.goal)}return n}let ue=new oh,de=new J,fe=null,pe=!1,me=!1,he=new J,ge=0,_e=(e,r=n.coming(Ce)??{canvas:t,camera:g})=>{let i=r.canvas.getBoundingClientRect();de.set((e.clientX-i.left)/i.width*2-1,1-(e.clientY-i.top)/i.height*2),ue.setFromCamera(de,r.camera)};p&&S6(t,{on(e){return e.pointerType===`mouse`||!b.length?!1:(_e(e,{canvas:t,camera:g}),function(e,t){let n=new Eo(new Y(-eb,C6.floor,C6.z-Math.min(12,t)*.29-.45),new Y(eb,2.3,C6.z+.1)),r=new Eo(new Y(-eb,C6.lip,C6.z),new Y(eb,1,C6.front));return e?[n,r]:[n]}(D,z()-D).some(e=>ue.ray.intersectsBox(e)))},get at(){return T},get last(){return z()},pull(e){V(e),T=E,R()},drop:H},{grab(){n.finishClosing(),pe=!0,Se(null),t.style.cursor=`grabbing`;let{at:e,goal:r}=M,i=Math.max(1,M.names.length),a=rb(r,i),o=e=>ib(i)?e:Ex(e,0,i-1);return{at:e,lo:Math.min(e,a?o(Math.min(e,r)-1):r),hi:Math.max(e,a<i-1?o(Math.max(e,r)+1):r),pitch:w*w6.pitch}},slide(e){M.at=e,R()},leave(e,n){pe=!1,t.style.cursor=``,e&&i(e,!1);let r=Tx*Math.abs(M.goal-M.at);M.v=Ex(n*1e3,-r,r),R()}}),addEventListener(`pointerdown`,()=>{me=!1},!0),t.addEventListener(`pointerdown`,e=>{e.button||fe||(he.set(e.clientX,e.clientY),p&&e.pointerType!==`mouse`?me=!0:(fe={id:e.pointerId,x:e.clientX,y:e.clientY,pos:T,moved:!1,caught:!1,samples:[[e.timeStamp,T]]},f&&Math.abs(E-T)>.3&&(fe.caught=!0,V(T)),t.setPointerCapture(e.pointerId)))}),t.addEventListener(`pointermove`,e=>{if(e.pointerType===`mouse`&&!u&&y.to.set(e.clientX/c.w*2-1,e.clientY/c.h*2-1),!fe){e.pointerType===`mouse`&&(U=e,R());return}if(e.pointerId!==fe.id)return;let r=e.clientX-fe.x,i=e.clientY-fe.y,a=Math.hypot(r,i);if(!fe.moved){if(a<7||e.pointerType!==`mouse`&&Math.abs(i)>=Math.abs(r))return;if(p&&Math.abs(r)>=Math.abs(i)){fe=null;return}fe.moved=!0,n.finishClosing(),Object.assign(fe,{pos:T,samples:[[fe.samples[0][0],T]]}),fe.x+=r/a*7,fe.y+=i/a*7,t.style.cursor=`grabbing`,Se(null)}let o=fe.pos+d.drag(e.clientX-fe.x,e.clientY-fe.y,w,C);fe.samples.push([e.timeStamp,o]),fe.samples.length>6&&fe.samples.shift(),V(o),T=E,R()});let ve=e=>{if(!fe||e.pointerId!==fe.id)return;let{moved:n,caught:r,samples:i}=fe;if(fe=null,me=e.type===`pointerup`&&!n&&!r,t.style.cursor=``,n){let[t,n]=i[0],[r,a]=i.at(-1),o=e.timeStamp-r<80&&r>t?(a-n)/(r-t):0,s=f?S*2:45;H(T+Ex(o*260,-s,s))}else(r||f&&E!==re(E))&&H(T)};t.addEventListener(`pointerup`,ve),t.addEventListener(`pointercancel`,ve),t.addEventListener(`click`,e=>{if(!me||(me=!1,Math.hypot(e.clientX-he.x,e.clientY-he.y)>=20))return;_e(e);let t=h.pick(ue,n.coming(Ce)?.object),r=t===null?void 0:b[t];if(r&&p&&Math.abs(M.goal-M.at)>=.1)return;let a=r?0:le();if(a){i(a,!0);return}if(!r)return;n.finishClosing();let s=b.findIndex(({id:e})=>e===r.id);s<0||(f||s===D&&Math.abs(E-T)<.5?o(s):se(s))}),t.addEventListener(`pointerleave`,()=>{U=null,y.to.set(0,0),Se(null),M.on=!1,R(),t.style.cursor=``}),t.addEventListener(`wheel`,e=>{if(!b.length||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;if(p){(e.timeStamp-ye.time>160||e.deltaX*ye.sum<0)&&(ye.sum=0),ye.time=e.timeStamp,Math.abs(ye.sum)<40&&Math.abs(ye.sum+=e.deltaX)>=40&&i(Math.sign(e.deltaX),!1);return}Se(null);let t=e.deltaX*(e.deltaMode===1?33:e.deltaMode===2?c.h:1);V(E+(Math.abs(t)>=80?Math.sign(t)*Math.max(1,Math.round(Math.abs(t)/110)):t/(f?w*C:70))),clearTimeout(ge),ge=window.setTimeout(()=>{!k&&!fe&&(H(E),U=e)},130),R()},{passive:!0});let ye={time:0,sum:0},U=null,be=null,xe=0;function Se(e){e!==be&&(be=e,h.setHover(e),clearTimeout(xe),f&&e!==null&&e!==D&&(xe=window.setTimeout(()=>{!k&&!fe&&b[e]&&(ae(e),r(e),R())},wx)))}let Ce={name:e,canvas:t,camera:g,shelf:h,view:_,gaze:y,amb:F,dirty:!0,seen:!1,near:!1,height:1,get index(){return D},get item(){return b[D]},homeOf:()=>h.homeOf(D,T),touch:R,goTo:se,choose:ae,center:oe,has:e=>!!b[e],repaint(e){b[D]&&e.has(b[D].id)&&ne(),Ce.near&&h.has(e)&&(h.ask(),R())},setOut(e){k=e,h.hidden(e?D:null)},present(e){f&&Math.abs(B(e)-re(T))<S/2?(Se(null),T=E=re(T),ae(e)):se(e,!0),fe=null,t.style.cursor=``},frame(e){Ce.height=Math.max(1,t.clientHeight);let n=hb(e),r=d.shot?.(e)??_b(n);if(w=t5(_,c,e,r.w,r.h,r.max,r.at,r.elevation),f){let e=n.rows!==x||n.cols!==S;({rows:x,cols:S,gap:C}=n),h.setGrid(n,_.position.distanceTo(_.target)),e&&oe()}Ce.dirty=!0},setView(e,t,n,r){let i=b[D]?.id;b=e[t].items;let a=e.length,o=M.names,s=b.length?e.map(e=>e.name):[],c=s.length===o.length&&s.every((e,t)=>e===o[t]),l=o.indexOf(e[t].name);M.names=s,u||!p||k||!Ce.near||l<0?(M.goal=t,ce()):c?ib(a)?M.goal=r?M.goal+r*rb((t-M.goal)*r,a):Math.round(M.at)+ob(Math.round(M.at),t,a):M.goal=t:(M.at=t-ob(M.at,l,o.length),M.goal=t,M.lit=null),D=Ex(n,0,z()),Se(null),M.on=!1,h.setView(e,t),f&&i&&b[D]?.id===i&&Math.abs(B(D)-E)<=S/2?(T=E=ie(E),ae(D)):oe(),h.hidden(k?D:null),ne(),R()},step(e,r=null){r||function(){if(!U||fe||pe||T!==E||M.at!==M.goal)return;_e(U);let e=!n.coming(Ce),r=e?h.pick(ue):null,i=r===null&&e?le():0;t.style.cursor=r===null&&!i?`grab`:`pointer`,Se(r),M.on=i!==0,i&&(M.lit=M.goal+i),U=null,Ce.dirty=!0}();let i=function(e){let t=f?S*1.6:26;Math.abs(E-T)>t&&(T=E-Math.sign(E-T)*t);let n=E-T;return n?(T=Math.abs(n)<8e-4?E:T+n*(1-Math.exp(-e*8.5)),!0):!1}(e);if(i=function(e){let t=M.glow+(+M.on-M.glow)*(1-Math.exp(-e*11)),n=Math.abs(t-M.glow)>.002;if(n&&(M.glow=t),pe||M.at===M.goal&&!M.v)return n;let r=Tx,i=Math.exp(-8.5*e),a=M.at-M.goal,o=(M.v+r*a)*e;return M.at=M.goal+(a+o)*i,M.v=(M.v-r*o)*i,(u||Math.abs(M.at-M.goal)<8e-4&&Math.abs(M.v)<.01)&&ce(),!0}(e)||i||!!r,Math.max(Math.abs(F.r-I.r),Math.abs(F.g-I.g),Math.abs(F.b-I.b))>=.002&&(F.lerp(I,1-Math.exp(-e*3.2)),i=!0),!(i||=Ce.dirty||h.dirty||y.moving))return!1;r||Ce.look(e);let{projectionMatrix:a,matrixWorldInverse:o}=r??g;return p&&M.frustum.setFromProjectionMatrix(ee.multiplyMatrices(a,o)),h.layout(T,e,M,Ce.seen),p&&j!==(j=Math.round(T))&&A&&s(),Ce.dirty=!1,!0},props(t){if(f){P.pan=T*C,P.gap=C,P.rows=x;let e=be??D,n=(e===D?O:B(e)-T)*C-N.x,r=pb(e%x,x)-N.y;N.x+=n*(1-Math.exp(-t*12)),N.y+=r*(1-Math.exp(-t*12)),Math.abs(n)+Math.abs(r)>.004&&(Ce.dirty=!0)}return e===`ring`&&(P.turn=-T*Sx/E6.n),p&&a(M.at,w*w6.pitch),P},look(e){v.position.copy(_.position),v.target.copy(_.target),v.ox=_.ox,v.oy=_.oy,y.sway(v,e),n5(g,v,c,Ce.height)},copy(e,n){(t.width!==e.width||t.height!==n)&&(t.width=e.width,t.height=n),m.drawImage(e,0,e.height-n,e.width,n,0,0,e.width,n)},release(){h.release(),Ce.dirty=!0}};return t.addEventListener(`contextrestored`,R),Ce}var a5=py.R/150,o5={dark:{key:`#ffe2bd`,keyI:135,env:.9,shadow:.62,ao:.75},light:{key:`#fff6e8`,keyI:135,env:.8,shadow:.3,ao:.42}};function s5({renderer:e,scene:t,reducedMotion:n}){e.shadowMap.enabled=!0,e.shadowMap.type=3,e.shadowMap.autoUpdate=!1;let r=new no;r.position.copy(my);let i=new no;i.scale.setScalar(a5),r.add(i);let a=new Map,o=new yc({transparent:!0,depthWrite:!1,toneMapped:!1}),s=new ul(new mf(1,1),o);s.rotation.x=-Math.PI/2,s.position.y=.4,s.renderOrder=1;let c=new bf({depthWrite:!1}),l=new ul(new mf(1600,1300),c);l.rotation.x=-Math.PI/2,l.position.y=.6,l.receiveShadow=!0,l.renderOrder=2,i.add(s,l);let u=new mm(`#fff`,0,0,.3,.6,2);u.position.set(-2.6,6.6,2.4),u.target=new to,r.add(u,u.target),u.castShadow=!0,u.shadow.mapSize.set(2048,2048),u.shadow.camera.near=4,u.shadow.camera.far=11,u.shadow.bias=-4e-4,u.shadow.normalBias=.006,u.shadow.radius=3.5,u.shadow.blurSamples=14;let d=u.position.clone().normalize(),f=new gm(`#fff`,0,1.6,2);i.add(f);let p=t4(),m=[new Y(0,0,14),...[.23,.35,.64,.7,.76,.82,.9].map(e=>p.getPointAt(e)),e4.clone(),new Y(0,-4,236)],h=m.map(()=>new Y),g=new Y(0,-22,230),_=new Y,v={x:0,z:0,r:0,lift:1},y=new Map,b=new Map,x,S=`dark`,C=0,w=0,T=0,E=0,D=0,O=0,k=!0,A={angle01:0,lift01:1};function j(e){let t=b.get(e);if(t)return t;let n=function(){let e=new no,t=new no,n=new no,r=new no,i=new no;t.position.set(c2.x,0,c2.z),n.position.copy(u2),n.add(r),e.add(t,n,i);let a=(e,t,n,r=0,i=0,a=0,o=!0)=>{let s=new ul(t,n);return s.position.set(r,i,a),s.castShadow=o,s.receiveShadow=!0,e.add(s),s},o=u2.x,s=u2.z;return{body:e,platter:t,yaw:n,arm:r,lever:i,add:a,gimbal(e){a(n,$(21,21,2.6,64),e.metal,0,-13.7,0);for(let t of[-1,1]){a(n,x2(4.5,27,13,1.8),e.metal,t*18,0,0);let r=a(n,$(4.6,4.6,3,32),e.accent,t*21,3,0);r.rotation.z=Math.PI/2}w2(a(r,$(11,11,30,48),e.metal,0,0,1)),w2(a(r,$(12,12,4,48),e.accent,0,0,16));let t=a(r,$(3,3,34,24),e.metal);t.rotation.z=Math.PI/2},pipe(e,t=t4(),n=4.3){return a(r,new yf(t,120,n,24),e.metal)},head(e){let t=new no;t.position.copy(e4),t.rotation.y=-d2,r.add(t),w2(a(t,$(6.2,6.2,9,40),e.accent,0,0,0)),w2(a(t,$(5,5,5,40),e.metal,0,0,6));let n=new od;n.moveTo(-6,6),n.lineTo(6,6),n.quadraticCurveTo(10.5,12,10.5,20),n.lineTo(10,50),n.quadraticCurveTo(9.8,53,7,53),n.lineTo(-7,53),n.quadraticCurveTo(-9.8,53,-10,50),n.lineTo(-10.5,20),n.quadraticCurveTo(-10.5,12,-6,6);for(let e of[-4.6,4.6]){let t=new ad;t.moveTo(e-1.7,14),t.lineTo(e+1.7,14),t.lineTo(e+1.9,24),t.lineTo(e-1.9,24),t.closePath(),n.holes.push(t)}let i=a(t,new df(n,{depth:2.6,bevelEnabled:!0,bevelSize:1,bevelThickness:1,bevelSegments:3,curveSegments:10}),e.shell);i.rotation.x=Math.PI/2,i.position.y=1.6;for(let n of[-6.2,6.2])a(t,$(1.5,1.5,2,16),e.accent,n,2.9,36);a(t,x2(15,12,25,1.6),e.cart,0,-9,36),a(t,x2(12,4,9,1),e.black,0,-16,41),a(t,new lu(1.1,.15,4.5,12),e.metal,0,-19.75,44);let o=new td(new Y(9,0,44),new Y(22,0,45),new Y(27,9,49));return a(t,new yf(o,20,1.15,10),e.metal),t},rest(t,n=t4()){let r=n.getSpacedPoints(200).reduce((e,t)=>Math.abs(t.z-100)<Math.abs(e.z-100)?t:e),i=o+r.x*Math.cos(p2)-100*Math.sin(p2),c=s+100*Math.cos(p2);a(e,$(7,8.5,5,40),t.plate,i,65.5,c),a(e,$(3.2,3.2,u2.y-63-9,24),t.metal,i,(u2.y+63-9)/2,c);let l=a(e,new vf(6.4,1.7,12,32,Math.PI),t.black,i,u2.y-1,c);l.rotation.z=Math.PI},cue(t){a(e,$(6.5,7.5,15,40),t.plate,o+47,70.5,s+34),i.position.set(o+47,78,s+34),w2(a(i,$(1.5,1.5,34,16),t.metal,0,0,17)),w2(a(i,$(3.4,2.8,12,24),t.black,0,0,35))}}}(),r=v6[e].build(n),i=Object.assign(r,{name:e,kit:n,theme:null,palette:o5[S],points:r.points??m});if(i.points.length!==10)throw Error(`points の点数が disc.ts の ARM_POINTS と違います`);return b.set(e,i),i}function M(e){e.theme!==S&&(e.theme=S,e.palette={...o5[S],...v6[e.name].palette[S]},e.setTheme(e.palette,S))}let N=()=>{x.power?.(C,x.palette),f.intensity=(x.lamp?.intensity??0)*(x.palette.lamp??1)*C},P=()=>{x.tick?.(D,C),F.spindle.y=(c2.y+(x.hover??0))*a5},F={group:r,armPoints:h,keyDir:d,spindle:c2.clone().multiplyScalar(a5),get toggles(){return[...x.toggle,x.kit.platter]},armShade:0,prepare(n,r){let i=j(n);return M(i),e.compileAsync(i.kit.body,r,t)},setModel(n){x&&i.remove(x.kit.body),x=j(n),M(x),i.add(x.kit.body),x.kit.body.visible=k;let{w:r=453,d:l=353,round:d=!1,x:p=0,z:m=0}=x.foot??{};s.position.x=p,s.position.z=m,s.scale.set(r*1.6,l*1.83,1),a.has(d)||a.set(d,function(e){let t=document.createElement(`canvas`);t.width=t.height=256;let n=t.getContext(`2d`);return Object.assign(n,{shadowColor:`#000`,shadowBlur:26,shadowOffsetX:256}),n.translate(-256,0),e?(n.beginPath(),n.ellipse(128,128,80,70,0,0,7),n.fill()):n.fillRect(48,58,160,140),new nu(t)}(d)),o.map=a.get(d),o.needsUpdate=!0,x.lamp&&(f.position.copy(x.lamp.position),f.color.set(x.lamp.color),f.distance=x.lamp.distance??1.6);let h=x.palette;u.color.set(h.key),u.intensity=h.keyI,c.opacity=h.shadow,o.opacity=h.ao,y.has(S)||y.set(S,function(e,t){let n=new uo,r=(e,t,r,i,a,o,s)=>{let c=new ul(new mf(r,i),new yc({color:new X(e).multiplyScalar(t),side:2}));c.position.set(a,o,s),c.lookAt(0,0,0),n.add(c)},i=e=>n.add(new ul(new ou(24,14,24),new yc({color:e,side:1})));t===`dark`?(i(`#1c130d`),r(`#ffca8c`,6,8,1.2,-3,5.8,-7),r(`#ffb469`,6,1.4,6,-9,3,1),r(`#fff0dc`,3.4,4,2.4,3,6.4,3),r(`#8a5a34`,1.3,16,10,0,-5,7),r(`#9fb0cc`,1.6,5,6,10,3,2),r(`#ffd9ad`,2.2,11,1.1,1,1.5,11),r(`#d89a55`,1.8,14,.5,0,.8,-10)):(i(`#a9a7a3`),r(`#ffffff`,5,9,5,-2,6.8,-4),r(`#fffaf0`,3.4,5,7,-10,3,3),r(`#ffffff`,2.4,4,3,5,6.5,5),r(`#26262a`,1,9,1.6,2,2.6,-11),r(`#3a3a3d`,1,2.5,6,11,2,1),r(`#2c2c2f`,1,12,1.2,0,1.2,11),r(`#d8d3ca`,1.1,16,10,0,-5,7));let a=new pg(e),o=a.fromScene(n,.015).texture;return a.dispose(),n.traverse(e=>{e instanceof ul&&(e.geometry.dispose(),e.material.dispose())}),o}(e,S)),t.environment=y.get(S),t.environmentIntensity=h.env,x.kit.platter.rotation.y=-O,x.spin?.(O),x.lid?.(T),N(),P(),F.setArm(A.angle01,A.lift01)},setTheme(e){S=e,x&&F.setModel(x.name)},restore(){y.clear(),F.setModel(x.name)},setArm(e,t){Object.assign(A,{angle01:e,lift01:t});let{yaw:n,arm:a,lever:o}=x.kit,s=e<=1?p2+(m2-p2)*e:m2+(h2-m2)*(e-1);if(n.rotation.y=-s,a.rotation.x=-g2*t,o.rotation.x=-.12-.5*t,r.updateWorldMatrix(!0,!0),x.points.forEach((e,t)=>h[t].copy(e).applyMatrix4(a.matrixWorld)),_.copy(g).applyMatrix4(a.matrixWorld),x.needle){let e=i.worldToLocal(_.clone());Object.assign(v,{x:e.x,z:e.z,r:Math.hypot(e.x-c2.x,e.z-c2.z),lift:t}),x.needle(v)}F.armShade=Math.min(1,Math.max(0,e)*1.5)*(1-.35*t)*(x.shade??1),F.touchShadows()},setPlatter(e){e!==O&&(O=e,x.kit.platter.rotation.y=-e,x.spin?.(e))},setPower(e){w=+!!e},setShown(e){e!==k&&(x.kit.body.visible=k=e,F.touchShadows())},setLid(e){return E=+!!e,T!==E},touchShadows(){e.shadowMap.needsUpdate=!0},update(e){let t=!1;return C!==w&&(C+=Math.sign(w-C)*Math.min(e*2.6,Math.abs(w-C)),N(),t=!0),T!==E&&(T=n?E:T+Math.sign(E-T)*Math.min(e*(E?1.1:2.4),Math.abs(E-T)),x.lid?.(T),t=!0),x.tick&&(C>0||t)&&(n||(D+=e*C),P(),t||=!n),t}};return F}var c5=Math.PI*2,l5=c5*100/3/60,u5=Math.tan(28*Math.PI/360),d5=50*Math.PI/180,f5=.12,p5=(e,t,n)=>Math.max(t,Math.min(n,e)),m5=(e,t,n)=>e+(t-e)*n,h5=e=>e*e*(3-2*e),g5={inOut:e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,out:e=>1-(1-e)**3,in:e=>e*e,arm:h5};function _5(e,t,n,r,{hall:i,onDeckToggle:a,onCue:s,onSettled:c,groove:l}){let{reducedMotion:u}=r;if(!document.createElement(`canvas`).getContext(`webgl2`))return null;let f;try{f=new oy({canvas:e,antialias:!0,powerPreference:`high-performance`})}catch{return null}f.toneMapping=4;let p=new uo,m=new fm(28,1,.1,80),h=new fm(28,1,.1,80),g=function(e){let t=new ul(new mf(60,20),l8(u8));t.position.set(0,10,vy);let n=new ul(new mf(60,64),l8(d8));return n.rotation.x=-Math.PI/2,n.position.set(0,0,vy+32),n.renderOrder=-10,t.renderOrder=100,n.material.depthWrite=!1,e.add(t,n),{setTheme(e){let t=gy[e];_y.uWall.value.set(t.wall),_y.uGlow.value.set(t.glow),_y.uFloorNear.value.set(t.floorNear),_y.uFloorFar.value.set(t.floorFar),_y.uLight.value=t.light},setTint(e){_y.uAmb.value.copy(e)},setDeck(e,t){_y.uDeck.value.set(t.x,t.y,t.z,e)}}}(p),v=function(e,t){let n=new Map,r=new Map,i=[],a=null,o=!1;async function s(){if(o)return;o=!0;let r=performance.now();for(let o;o=[a,...i].find(e=>e&&!n.has(s8(e)));){let i=Object.assign(document.createElement(`canvas`),{width:t8,height:Math.round(t8/e)});i.getContext(`2d`,{willReadFrequently:!0});let a=s8(o);await d(i,o);let s=a8(i);s.needsUpdate=!0,n.set(a,{item:o,canvas:i,tex:s,tint:o8(i)}),t(o),performance.now()-r<r8||(await new Promise(requestAnimationFrame),r=performance.now())}o=!1;let s=new Set([a,...i].map(e=>e&&s8(e)));for(let[e,{tex:t}]of n){if(n.size<=Math.max(n8,s.size+40))break;s.has(e)||(t.dispose(),n.delete(e))}}return{get(e){let t=s8(e),r=n.get(t);return r?(n.delete(t),n.set(t,r),r):null},want(e,t,n){r.set(e,{items:t,seen:n}),i=[...r.values()].sort((e,t)=>+t.seen-e.seen).flatMap(e=>e.items);for(let{title:e,author:n}of t)b(e+n);n&&_(t.map(({id:e})=>e)),s()},request(e){a=e,e&&_([e.id]),s()},tintOf:e=>n.get(s8(e))?.tint??new X(Sy(e)[0])}}(h8,function(e){W(new Set([e.id])),S.item&&e.id===S.item.id&&(S.bind(!1),tt(S.item),yt())}),y=mx({scene:p,renderer:f}),x=s5({renderer:f,scene:p,reducedMotion:u});p.add(x.group);let S=E8(v);S.disc.visible=S.mirrorDisc.visible=!1;let C=function(){let e=s2(),t=new lu(py.R,py.R,py.R*n2,144).rotateX(Math.PI/2).translate(0,0,-py.R*n2/2),n=e.uniforms;return{mesh:new ul(t,e),material:e,setVinyl(e){n.uVinyl.value=e},setLabel(e){n.tLabel.value=e,n.uLabelOn.value=1},setArm(e,t,r){e.forEach((e,t)=>n.uArm.value[t].copy(e)),n.uArmK.value=t,n.uKeyDir.value.copy(r)}}}(),w=C.mesh.clone(),T=new ul(C.mesh.geometry,new yc({colorWrite:!1,depthWrite:!1,side:2}));T.castShadow=!0,C.mesh.add(T);let D=new no;D.scale.y=-1,D.add(S.mirror,w);let O=new no;O.add(S.object,C.mesh,D),O.visible=!1,p.add(O);let k=`shelf`,A=!1,j=null,M=!1,N=!1,P=0,F=0,I=0,ee=null,te=!0,L=0,R={w:1,h:1,ratio:0},ne=null,z={shelf:e5(),deck:e5()},B={position:new Y,quaternion:new ri,scale:1},re=r5(),ie={scene:p,covers:v,size:R,reducedMotion:u,wake:yt,finishClosing:at,idle:[],coming:t=>A&&t===V?{object:S.object,canvas:e,camera:m}:null},ae=o.map(({id:e})=>i5(e,n[e],ie,i(e))),oe=e=>ae.find(t=>t.name===e),V=ae[0],H={cam:0,out:0,fly:0,land:0,jacket:0,pull:0,arm:0,lift:1,flip:0},se=new Map;function ce(e,t,n,r=g5.inOut,i=0){return se.get(e)?.done(!1),yt(),new Promise(a=>{se.set(e,{to:t,from:null,t:u?0:-i,dur:u?.001:Math.max(.001,n),ease:r,done:a})})}function le(e){for(let[t,n]of Object.entries(e))se.get(t)?.done(!1),se.delete(t),H[t]=n}let ue=e=>new Promise(t=>setTimeout(t,u?0:e*1e3));function de(){let e=new Y(0,.36,V.view.position.z-1.2);x.group.position.set(0,0,e.z),t5(z.deck,R,ne.deck,3.34,2.5,400,e,d5),n5(h,z.deck,R),function(){let e=ne.deck,t=ne.slot||{x:e.x+e.w*.2,y:-300,size:200},n=new Y((t.x+t.size/2)/R.w*2-1,1-(t.y+t.size/2)/R.h*2,.5).unproject(h).sub(h.position).normalize(),r=h.getWorldDirection(new Y);B.position.copy(h.position).addScaledVector(n,3.6/n.dot(r)),B.scale=t.size*.95*2*u5*3.6/R.h/py.S,B.quaternion.copy(h.quaternion).multiply(new ri().setFromEuler(new la(0,.2,0)))}(),pe(),dt.arm=-1}let fe=()=>V.canvas.getBoundingClientRect().top-e.getBoundingClientRect().top;function pe(){let{position:e,target:t,ox:n,oy:r}=V.view;z.shelf.position.copy(e),z.shelf.target.copy(t),z.shelf.ox=n,z.shelf.oy=r-fe()}let me=new ri,he=new Y,ge=new ri().setFromEuler(new la(-Math.PI/2,0,0)),_e=new ri,ve=new Y(0,0,1),ye=new Y,U=new Y,be=new Y,xe=new Y;function Se(e){if(e){ee=null,N=!u;return}if(N=!1,P<.05){P=0;return}let t=c5-rb(F+I,c5);t<1.4&&(t+=c5),t>P*3&&(t=P*.4),ee={from:F,travel:t,t:0,dur:2*t/P}}async function Ce(e){Se(!0),x.setPower(!0);let t=1+p5(l(),0,1);(Math.abs(H.arm-t)>4e-4||se.has(`arm`))&&await ce(`arm`,t,1.05,g5.arm,.15),e()&&await ce(`lift`,0,.62,g5.arm)&&e()&&(s(`needle`),c(`deck`))}async function we(e){H.lift<1&&!se.has(`lift`)&&s(`lift`),ce(`lift`,1,.28,g5.out),e&&await ce(`arm`,0,.2+.45*Math.min(1,H.arm),g5.arm,.16)}async function Te(e,t,n=0){let r=t?.62:1;n&&(await ue(n),!e())||(I=-F,s(`slide`),ce(`out`,1,.62*r,g5.inOut),await ce(`fly`,1,1.35*r,g5.inOut,.42*r)&&e()&&await ce(`land`,1,.34,g5.in)&&e()&&(s(`land`),M?await Ce(e):c(`deck`)))}async function Ee(e,t){Se(!1),ee=null,H.land>0&&(await ce(`land`,0,.22,g5.out),!t())||(P=0,ce(`out`,0,.42*e,g5.inOut,.62*e*Math.max(.2,H.fly)),await ce(`fly`,0,.85*e*Math.max(.15,H.fly),g5.inOut))}function et(e){j=e,S.setItem(e),S.blank&&S.print(),S.bind(!0),v.request(e),tt(e),yt()}function tt(e){C.material.uniforms.tLabel.value?.dispose(),C.setLabel(function(e,t){let n=document.createElement(`canvas`);n.width=n.height=768;let r=n.getContext(`2d`),[i,a]=Sy(e);r.fillStyle=i,r.fillRect(0,0,768,768);let o=410.88;if(t){let{width:e,height:n}=t,i=Math.max(768/e,o/n),a=o/i;r.drawImage(t,(e-768/i)/2,Math.max(0,(n-a)*.3),768/i,a,0,0,768,o)}else{r.save(),r.beginPath(),r.rect(0,0,768,o),r.clip(),r.globalAlpha=.16,r.strokeStyle=a,r.lineWidth=3;for(let e=70;e<384;e+=20)r.beginPath(),r.arc(384,384,e,0,7),r.stroke();r.restore()}r.fillStyle=a,r.globalAlpha=.9,r.fillRect(0,o,768,3),r.globalAlpha=1;let s=e=>Math.sqrt(Math.max(0,354**2-(e-384)**2));r.textAlign=`center`,r.textBaseline=`middle`;let{title:c,label:l}=E(e.title),u=c.replace(/[！-～]/g,e=>/[Ａ-Ｚａ-ｚ０-９．]/.test(e)?e.normalize(`NFKC`):e),d=54,f;for(;r.font=`600 ${d}px ${hy.mincho}`,f=t2(r,u,s(444.88+d*1.24*2.4)*2,3),!(d<=42||f.length<=2&&!f.at(-1)?.endsWith(`…`));d-=4);let p=438.88+d*.62;for(let e of f)r.fillText(e,384,p),p+=d*1.24;p+=6,r.font=`500 27px ${hy.gothic}`,r.globalAlpha=.86,r.fillText(t2(r,e.author,s(p+14)*2,1)[0]||``,384,p),(p+=38)<710&&(r.font=`500 22px ${hy.gothic}`,r.globalAlpha=.66,r.fillText(t2(r,l||Cy(e)||pu(e.genre),s(p+12)*2,1)[0]||``,384,p)),r.globalAlpha=.5,r.strokeStyle=a,r.lineWidth=2.5,r.beginPath(),r.arc(384,384,370,.13,Math.PI-.13),r.stroke(),r.globalAlpha=1;let m=new nu(n);return m.colorSpace=rr,m.anisotropy=8,m}(e,v.get(e)?.canvas))}function W(e){for(let t of ae)t.repaint(e)}function nt(t){t?(e.style.visibility=`visible`,u||e.animate({opacity:[0,1]},200)):(!u&&e.style.visibility===`visible`&&G(200),e.style.visibility=`hidden`)}function G(t){gt(0);let n=document.createElement(`canvas`);n.className=`glass old`,n.width=e.width,n.height=e.height,n.getContext(`2d`).drawImage(e,0,0),e.after(n),n.animate({opacity:[1,0]},t).onfinish=()=>n.remove()}async function rt(e){if(k!==`deck`||!V.has(e))return;let t=++L;V.choose(e),V.center(),V.setOut(!0),M=!0,await we(!0),t===L&&(await Ee(.8,()=>t===L),t===L&&(ce(`flip`,1,.42,g5.inOut).then(()=>le({flip:0})),await ue(.21),t===L&&(V.item&&et(V.item),await ue(.15),t===L&&Te(()=>t===L,!0))))}async function it(){if(k!==`deck`)return;let e=++L;k=`shelf`,A=!0,M=!1,x.setPower(!1),V.item&&j!==V.item&&et(V.item),pe(),await we(!0),e===L&&(ce(`cam`,0,1.35,g5.inOut,.1),ce(`jacket`,0,1.2,g5.inOut,.1),await Ee(1.15,()=>e===L),e===L&&(await Promise.all([`cam`,`jacket`,`out`].map(e=>new Promise(t=>{let n=se.get(e);if(!n)t();else{let e=n.done;n.done=n=>{e(n),t()}}}))),e===L&&(fb(V.name).pull.lengthSq()&&await ce(`pull`,0,.42,g5.inOut),e===L&&at())))}function at(){A&&(nt(!1),A=!1,L++,le({cam:0,out:0,fly:0,land:0,jacket:0,pull:0,arm:0,lift:1,flip:0}),ee=null,N=!1,P=F=0,O.visible=!1,x.group.visible=!1,v.request(null),V.gaze.now.copy(re.now),V.setOut(!1),V.step(0),ht(V,0),V.touch(),c(`shelf`))}let ot=new oh,st=!1,ct={x:0,y:0},lt=null,ut=t=>{let n=e.getBoundingClientRect();return ot.setFromCamera(new J((t.clientX-n.left)/R.w*2-1,1-(t.clientY-n.top)/R.h*2),m),H.land===1&&ot.intersectObjects([C.mesh,...x.toggles],!0).length>0};addEventListener(`pointerdown`,()=>{st=!1},!0),e.addEventListener(`pointerdown`,e=>{e.button||(ct={x:e.clientX,y:e.clientY})}),e.addEventListener(`pointerup`,e=>{st=Math.hypot(e.clientX-ct.x,e.clientY-ct.y)<7}),e.addEventListener(`pointermove`,e=>{e.pointerType===`mouse`&&(u||re.to.set(e.clientX/R.w*2-1,e.clientY/R.h*2-1),lt=e,yt())}),e.addEventListener(`pointerleave`,()=>{lt=null,re.to.set(0,0),e.style.cursor=``,yt()}),e.addEventListener(`click`,e=>{st&&k===`deck`&&ut(e)&&a(),st=!1});let dt={arm:-1,lift:-1,fly:-1,land:-1,stale:!0,lid:!1},ft={frames:0,ratio:0,slow:0,still:null,cap:0,quick:0,part:0,work:0},pt=e5(),mt=performance.now();function ht(t,n){if(x.group.visible)return;for(let{shelf:e}of ae)e.group.visible=e===t.shelf;y.group.visible=!0,y.place(t.props(n)),g.setTint(t.amb),g.setDeck(0,x.group.position);let r=i8.count,i=t.height;f.setViewport(0,0,R.w,i),f.setScissor(0,0,R.w,i),f.setScissorTest(!0),f.render(p,t.camera),f.setScissorTest(!1),f.setViewport(0,0,R.w,R.h),t.copy(e,Math.round(i*ft.ratio)),ft.part=Math.max(ft.part,i8.count>r?.25:1),ft.frames++}function gt(e){let t=H.cam,n=t<.985,r=function(e,t,n,r){return e.position.lerpVectors(t.position,n.position,r),e.target.lerpVectors(t.target,n.target,r),e.ox=m5(t.ox,n.ox,r),e.oy=m5(t.oy,n.oy,r),e}(pt,z.shelf,z.deck,t);if(re.sway(r,e),n5(m,r,R),n){let t=performance.now();V.step(e,m),ft.work=(performance.now()-t)/1e3,y.place(V.props(e))}for(let{shelf:e}of ae)e.group.visible=n&&e===V.shelf;y.group.visible=n,g.setTint(V.amb),function(){let e=V.homeOf(),{pull:t,arc:n,mirror:r}=fb(V.name),i=H.jacket,a=m5(1,B.scale,i);S.object.position.copy(e.position).addScaledVector(t,H.pull).lerp(B.position,i),S.object.position.y+=Math.sin(i*Math.PI)*n,S.setShade(m5(e.shade,1,Math.max(H.pull,i))),S.object.quaternion.slerpQuaternions(e.quaternion,B.quaternion,i),H.flip>0&&H.flip<1&&S.object.quaternion.multiply(me.setFromEuler(new la(0,(H.flip<.5?H.flip:H.flip-1)*Math.PI,0))),S.object.scale.setScalar(a);let o=py.PEEK*.85+H.out*py.S;ye.set(o,0,0).applyQuaternion(S.object.quaternion).multiplyScalar(a).add(S.object.position);let s=he.copy(x.spindle).add(x.group.position);xe.copy(s).y+=1.1,U.copy(ye).add(be.set(.5,.7,1.3)),be.copy(xe),be.y+=.9,be.z-=.6;let c=H.fly,l=1-c,u=C.mesh;u.position.set(0,0,0).addScaledVector(ye,l*l*l).addScaledVector(U,3*l*l*c).addScaledVector(be,3*l*c*c).addScaledVector(xe,c*c*c),u.position.y=m5(u.position.y,s.y,H.land),u.quaternion.slerpQuaternions(S.object.quaternion,ge,h5(c));let d=rb(F+I,c5);u.quaternion.multiply(_e.setFromAxisAngle(ve,c<1?h5(c)*(c5-d):-d)),u.scale.setScalar(m5(a,1,h5(c))),C.setVinyl(h5(p5((c-.12)/.7,0,1))),T.scale.setScalar(Math.max(.001,h5(p5((c-.8)/.2,0,1)))),D.visible=r&&H.cam<.6,S.sync(),w.position.copy(u.position),w.quaternion.copy(u.quaternion),w.scale.copy(u.scale)}(),x.setShown(t>f5),(Math.abs(H.arm-dt.arm)>4e-4||H.lift!==dt.lift)&&x.setArm(dt.arm=H.arm,dt.lift=H.lift);let i=H.fly===dt.fly&&H.land===dt.land;i||(dt.stale=!0),dt.stale&&(i||ft.frames%3==0)&&(dt.stale=!1,x.touchShadows()),dt.stale&&yt(),dt.fly=H.fly,dt.land=H.land,x.setPlatter(F),dt.lid=H.land===1&&H.arm>=1&&(dt.lid||H.lift===0),x.setLid(dt.lid)&&yt(),C.setArm(x.armPoints,x.armShade*H.land,x.keyDir),g.setDeck(t,x.group.position);let a=i8.count,o=f.shadowMap.needsUpdate;f.render(p,m),ft.part=o||i8.count>a?.25:1,ft.frames++}let _t=0,vt=!0;function yt(){te=!0,!_t&&vt&&(mt=performance.now(),_t=requestAnimationFrame(bt))}function bt(t){_t=requestAnimationFrame(bt);let n=Math.max(0,t-mt)/1e3;if(mt=t,function(e){let t=()=>Math.max(.024,ft.cap*1.4),n=t();return ft.still?ft.still.push(e)<6||(ft.cap=ft.still.sort((e,t)=>e-t)[1],Object.assign(ft,{still:null,slow:0}),t()<n*1.25&&Ct(Math.max(1,ft.ratio-.5)),yt(),!1):(ft.quick=e<ft.cap*.7?ft.quick+1:0,ft.quick>12&&(ft.cap=0),ft.slow=Math.max(0,ft.slow+(e-ft.work>n?ft.part:-ft.part/2)),ft.slow<=24||ft.ratio<=1?!1:(ft.still=[],!0))}(n))return;ft.part=ft.work=0;let r=Math.min(n,.05),i=te;te=!1;let a=!1;if(x.group.visible)lt&&k===`deck`&&(e.style.cursor=ut(lt)?`pointer`:``,lt=null),a=function(e){let t=se.size>0;for(let[t,n]of se){if(n.t+=e,n.t<0)continue;n.from??=H[t];let r=Math.min(1,n.t/n.dur);H[t]=m5(n.from,n.to,n.ease(r)),r===1&&(se.delete(t),n.done(!0))}return t}(r),a=function(e){let t=function(){if(!M||H.lift>0||H.arm<1||se.has(`arm`))return!1;let e=1+p5(l(),0,1),t=Math.abs(e-H.arm)>4e-4;return H.arm=e,t}();if(ee){ee.t=Math.min(ee.dur,ee.t+e);let t=ee.t/ee.dur;return F=ee.from+ee.travel*(1-(1-t)*(1-t)),P=2*ee.travel*(1-t)/ee.dur,t===1&&(F%=c5,P=0,ee=null),!0}return N?(P=Math.min(l5,P+e*l5*1.1),F=(F+P*e)%c5,!0):t}(r)||a,a=S.update(r)||a,a=x.update(r)||a,x.group.visible&&((a||=re.moving||H.cam<.985&&(V.dirty||V.shelf.dirty))||i)&&gt(r);else{xt===`ready`&&(xt=`done`,x.touchShadows(),f.setScissorTest(!0),f.setScissor(0,0,8,8),St(()=>{f.render(p,h),f.render(p,ae[0].camera)}),f.setScissorTest(!1));let e=performance.now(),t=ae.filter(e=>e.seen&&e.step(r)),n=t.length?void 0:ae.find(e=>e.near&&!e.seen&&e.step(r));n&&t.push(n),ft.work=(performance.now()-e)/1e3;for(let e of t)ht(e,r);a=t.length>0,xt===`cold`&&a&&(xt=`compiling`,St(()=>f.compileAsync(p,h)).then(()=>{xt=`ready`,yt()}))}a||i||te||(cancelAnimationFrame(_t),_t=0)}let xt=`cold`;function St(e){let[t,n]=[x.group.visible,O.visible];x.group.visible=O.visible=!0,x.setShown(!0),y.place({...oe(`crate`).props(0),flow:1,wall:1,ring:1});let r=e();return x.group.visible=t,O.visible=n,r}function Ct(e){Object.assign(ft,{ratio:e,slow:0,still:null}),f.setPixelRatio(e),f.setSize(R.w,R.h,!1);for(let e of ae)e.dirty=!0;yt()}function wt(){let t=Math.max(1,e.clientWidth),n=Math.max(1,e.clientHeight),r=Math.min(window.devicePixelRatio||1,2);(R.w!==t||R.h!==n||R.ratio!==r)&&(Object.assign(R,{w:t,h:n,ratio:r}),ft.cap=0,Ct(r))}e.addEventListener(`webglcontextrestored`,()=>{x.restore();for(let e of ae)e.dirty=!0;yt()});let Tt=(e,n)=>{let r=new IntersectionObserver(t=>{for(let{target:n,isIntersecting:r}of t){let t=ae.find(({canvas:e})=>e===n);t[e]!==r&&(t[e]=r,e===`near`&&!r?t.release():t.shelf.ask())}yt()},{root:t,rootMargin:n});for(let{canvas:e}of ae)r.observe(e)};return Tt(`near`,`100% 0px`),Tt(`seen`,`0px`),g.setTheme(r.theme),y.setTheme(r.theme),x.setTheme(r.theme),x.setModel(r.deck),x.group.visible=!1,e.style.visibility=`hidden`,wt(),{setView(e,t,n,r,i=0){at();let a=oe(e),o=k===`deck`&&a===V&&a.item===j;a.setView(t,n,r,i),o&&a.item&&a.item!==j&&et(a.item)},goTo:(e,t)=>oe(e).goTo(t),open:function(e,t){let n=oe(e);if(!n.has(t))return;at(),V=n,de(),n.present(t),re.now.copy(n.gaze.now),re.to.copy(n.gaze.to);let r=++L;k=`deck`,M=!0,et(n.item),O.visible=!0,n.setOut(!0),x.group.visible=!0,nt(!0);let i=fb(e).pull.lengthSq()?.34:0;ce(`pull`,1,.5,g5.out),ce(`cam`,1,1.75,g5.inOut,.3+i),ce(`jacket`,1,1.45,g5.inOut,.5+i),Te(()=>r===L,!1,i)},change:e=>void rt(e),eject:()=>void it(),setPlaying:function(e,t=!1){if(k!==`deck`||e===M||(M=e,x.setPower(e),H.land<1||se.has(`land`)||j!==V.item))return;let n=++L;e?Ce(()=>n===L):(we(t),Se(!1))},track:yt,recue(){if(k!==`deck`||!M||H.land<1||se.has(`land`)||j!==V.item)return;let e=++L;we(!1),Ce(()=>e===L)},repaint(e){W(e),S.item&&e.has(S.item.id)&&v.request(S.item)},scrolled(){A&&Math.abs(V.view.oy-fe()-z.shelf.oy)>1&&at()},setTheme(e){g.setTheme(e),x.setTheme(e),y.setTheme(e);for(let e of ae)e.dirty=!0;yt()},setDeck(e){k===`deck`&&!u&&G(160),x.setModel(e),yt()},prepareDeck(e){let{visible:t}=x.group;x.group.visible=!0;let n=x.prepare(e,h);return x.group.visible=t,n},setFocus(e){ne=e,wt(),function(){if(ne){for(let e of ae)e.frame(ne.halls[e.name]);de(),yt()}}()},pause(){vt=!1,cancelAnimationFrame(_t),_t=0},resume(){vt=!0,yt()}}}var v5=6e4;function y5(e,t=()=>Date.now()){let n=null,r=0,i=0,a={minutes:e,get running(){return n!==null},get elapsed(){return Math.min((a.minutes||1/0)*v5,r+(n===null?0:Math.min(180*v5,Math.max(0,t()-n))))},get groove(){return Math.min(1,a.elapsed/((a.minutes||20)*v5))},get done(){return a.minutes>0&&a.groove===1},start(){n??=t()},stop(){r=a.elapsed,n=null},reset(){n=null,r=i=0},take(){let e=Math.max(i,Math.floor(a.elapsed/v5)),t=e-i;return i=e,t}};return a}function b5(e){let t=e.minutes?Math.ceil((e.minutes*v5-e.elapsed)/1e3):Math.floor(e.elapsed/1e3);return`${Math.floor(t/60)}:${String(t%60).padStart(2,`0`)}`}var x5=(e,t,n)=>Math.max(t,Math.min(n,e)),S5=e=>`${e.title}	${e.author}	${e.genre}	${e.design}	${e.image}`,C5=(e,t=JSON.stringify(c))=>[t,...e.map(e=>`${e.id}	${S5(e)}`)].join(`
`),w5=e=>e===`all`?`すべてのジャンル`:pu(e),T5=(e,t)=>e.findIndex(e=>e.id===t),E5=matchMedia(`(prefers-reduced-motion: reduce)`).matches,e7=(e,t)=>Object.fromEntries(e.map(e=>[e.id,t(e)])),t7=class{el=S(`div`,{class:`record-view`});back=S(`button`,{type:`button`,class:`back`,onclick:()=>this.eject()},l(`prev`),`棚にもどる`);decks=S(`div`,{class:`decks picks`,role:`group`,"aria-label":`プレーヤーの機種`},...f.map((e,t)=>S(`button`,{type:`button`,"data-deck":e,title:`${v6[e].note}（${t+1}）`,onclick:()=>void this.chooseDeck(e)},l(e),v6[e].label)));mute=Sb(`音`,O.sound?`sound`:`mute`,()=>{this.setSound(!O.sound),s(O.sound?`音を出します`:`音をすべて消しました`)},`mute`);host;stage;flat;sound=function(e){let t=null,n=null,r=null,i={enabled:e,get context(){return t},unlock(){i.enabled&&(t||(t=new AudioContext,n=function(e){let t=e.createGain();t.gain.value=.5;let n=e.createDynamicsCompressor();n.threshold.value=-18,n.ratio.value=12,n.attack.value=.002,n.release.value=.12;let r=e.createWaveShaper();return r.curve=Float32Array.from({length:1025},(e,t)=>.5*Math.tanh((t/512-1)*2)),t.connect(n).connect(r).connect(e.destination),t}(t)),t.state!==`running`&&t.resume().catch(()=>{}))},cue(e){e!==`land`&&i.hush(),i.enabled&&n&&t?.state===`running`&&(r=e8[e](t,n,t.currentTime+.01)||r)},hush(){try{r?.stop()}catch{}r=null},set(e){i.enabled=e,e?i.unlock():(i.hush(),t?.suspend().catch(()=>{}))}};return i}(O.sound);bgm=null;all=[];boxes=[];box=c.genre;picked=c.genre;filter=c.genre;spots=new Map;mode=`shelf`;playing=!1;stale=!1;asked=``;look=``;live=!1;glass=S(`canvas`,{class:`glass`,"aria-hidden":`true`});sections=o.map(({id:e,name:t})=>new Cb(e,t,{go:(e,t)=>this.go(t,e),start:(e,t)=>this.start(t,e),fav:e=>{this.now=e,this.toggleFav()},jump:e=>this.jump(e),clear:()=>this.host.clear()}));page=S(`div`,{class:`halls`},...this.sections.map(({el:e})=>e));crate=this.sections.find(({id:e})=>e===`crate`);now=this.sections[0];deckArea=S(`div`,{class:`deck-area`});slot=S(`div`,{class:`slot`,"aria-hidden":`true`});heading=S(`h2`,{tabindex:-1});by=S(`span`);from=S(`span`);facts=S(`p`,{class:`facts`});number=S(`p`,{class:`facts`});read=S(`span`);noteFav=S(`button`,{type:`button`,class:`fav`,onclick:()=>this.toggleFav()},l(`star`),`お気に入り`);status=y(`読書状態`,Ti,`unread`,e=>this.set({status:e},`「${Ti.find(({id:t})=>t===e).name}」にしました`));rating=w(0,e=>this.set({rating:e}));noteGenre=S(`select`,{"aria-label":`ジャンル`,onchange:()=>this.set({genre:this.noteGenre.value},`ジャンルを「${pu(this.noteGenre.value)}」にしました`)});shelves=S(`div`,{class:`line`});memo=S(`textarea`,{maxlength:2e3,"aria-label":`読書メモ`,placeholder:`書いたそばから保存されます`,spellcheck:`false`,oninput:()=>{clearTimeout(this.timer),this.timer=window.setTimeout(()=>this.saveMemo(),350)},onchange:()=>this.saveMemo()});notes=S(`article`,{class:`liner`,"aria-label":`ライナーノーツ`},this.slot,this.heading,S(`p`,{class:`credit`},this.by,this.from),this.facts,this.number,this.read,S(`div`,{class:`line log`},this.noteFav,this.status),S(`div`,{class:`line`},S(`span`,{},`評価`),this.rating),S(`div`,{class:`line`},S(`span`,{},`ジャンル`),this.noteGenre),this.shelves,S(`span`,{class:`memo-head`},`読書メモ`),this.memo,S(`button`,{type:`button`,class:`plain more`,onclick:()=>{let e=this.item();e&&this.host.open(e.id)}},`本の詳細・手直し`));toggle=S(`button`,{type:`button`,class:`play`,onclick:()=>this.turn(!this.playing)});discPrev=S(`button`,{type:`button`,onclick:()=>this.go(this.now.index-1)},l(`disc-prev`),`前の盤`);discNext=S(`button`,{type:`button`,onclick:()=>this.go(this.now.index+1)},l(`disc-next`),`次の盤`);side=y5(O.side);disc=``;beat=0;wasDown=!1;sides=y(`レコード片面の長さ`,T.map(e=>({id:String(e),name:e?`${e}分`:`フリー`})),String(O.side),e=>this.setSide(Number(e)));clock=S(`output`,{class:`clock`,"aria-live":`off`});tune=S(`button`,{type:`button`,class:`tune`,"aria-expanded":`false`,"aria-controls":`tuner`,onclick:()=>this.openTuner(!this.tuner.checkVisibility())},l(`note`),`BGM`);tuneName=S(`p`,{class:`tune-name`});music=S(`button`,{type:`button`,class:`toggle`,onclick:()=>this.setMusic(!(O.sound&&O.music))},`BGM を流す`);tuner=S(`div`,{class:`tuner`,id:`tuner`,role:`group`,"aria-label":`読書 BGM`,hidden:!0},this.tuneName,this.music,this.level(`BGM の音量`,`volume`),this.level(`針の音`,`crackle`));endText=S(`p`);endDone=S(`button`,{type:`button`,onclick:()=>{this.set({status:`done`},`「読了」にしました`),this.closeEnd()}},`読了にする`);end=S(`div`,{class:`side-end`,role:`group`,"aria-label":`片面が終わりました`,hidden:!0},S(`b`,{},`片面が終わりました`),this.endText,S(`div`,{},S(`button`,{type:`button`,class:`primary`,onclick:()=>{this.end.hidden=!0,this.memo.focus(),this.memo.scrollIntoView({block:`center`})}},`一言メモを残す`),this.endDone,S(`button`,{type:`button`,onclick:()=>this.turn(!0)},`もう片面`)),Sb(`閉じる`,`close`,()=>this.closeEnd()));transport=S(`div`,{class:`transport`},S(`div`,{class:`side-row`},this.sides,this.clock,this.tune),S(`div`,{class:`keys`,role:`group`,"aria-label":`プレーヤーの操作`},this.discPrev,this.toggle,this.discNext,S(`button`,{type:`button`,class:`eject`,onclick:()=>this.eject()},l(`eject`),`取り出す`)),this.tuner);deckUi=S(`section`,{class:`deck-ui`,"aria-label":`ターンテーブル`,inert:!0},this.deckArea,this.notes,this.transport,this.end);spoken=S(`p`,{class:`sr`,"aria-live":`polite`});constructor(e){this.host=e;let t={hall:e=>{let t=this.sections.find(t=>t.id===e);return{onIndex:e=>this.setIndex(e,t),onBox:(e,t)=>this.slideBox(e,t,t),onAisle:(e,t)=>this.placeTabs(e,t),onPlayRequest:e=>this.start(e,t),onFlip:()=>this.rustle()}},onDeckToggle:()=>this.turn(!this.playing),onCue:e=>this.cue(e),onSettled:e=>{e===`shelf`&&this.mode===`shelf`&&this.stale&&this.arrange()},groove:()=>this.side.groove},n=_5(this.glass,this.page,e7(this.sections,({canvas:e})=>e),{theme:this.light(),deck:O.deck,reducedMotion:E5},t);this.flat=!n;let r=S(`div`,{class:`flat`});if(this.stage=n??new yb(e7(this.sections,({art:e})=>e),r,t,E5),this.el.classList.toggle(`no-3d`,this.flat),this.decks.hidden=this.flat,this.flat){for(let{canvas:e,art:t}of this.sections)e.replaceWith(t);this.page.prepend(S(`p`,{class:`hint`},`この端末では 3D を使えないため、平面で表示しています。`))}this.el.append(this.page,this.flat?r:this.glass,this.deckUi,this.spoken),this.showDecks(),this.showSound(),this.showClock(),this.page.addEventListener(`scroll`,()=>{this.live&&(this.stage.scrolled(),this.mode===`shelf`&&this.locate())},{passive:!0}),e.top.addEventListener(`wheel`,({deltaY:e,deltaMode:t,ctrlKey:n})=>{this.live&&this.mode===`shelf`&&!n&&this.page.scrollBy({top:e*(t?33:1),behavior:`instant`})},{passive:!0}),document.addEventListener(`visibilitychange`,()=>{document.hidden&&this.live&&this.playing&&!this.side.running&&this.count(),!document.hidden&&this.playing&&this.sound.unlock(),this.side.running&&this.tick()}),addEventListener(`pagehide`,()=>{this.side.running&&this.tick()}),this.notes.addEventListener(`scroll`,()=>{this.slot.offsetHeight&&this.measure()},{passive:!0});let i=new ResizeObserver(()=>this.measure());for(let t of[this.el,e.top,...this.sections.map(({caption:e})=>e),this.deckArea,this.slot])i.observe(t);addEventListener(`resize`,()=>{this.live&&(this.measure(),this.showTab(`auto`))}),document.fonts.ready.then(()=>this.measure()),addEventListener(`keydown`,e=>{this.live&&this.key(e)});let a=!1;addEventListener(`pointerdown`,()=>{a=!0},!0),addEventListener(`keydown`,()=>{a=!1},!0);let o=e=>!this.live||!(e instanceof Element)||!!e.closest(`dialog`);for(let e of[`click`,`auxclick`])addEventListener(e,({detail:e,target:t})=>{e&&!o(t)&&t.closest(`a, button`)?.blur()},!0);addEventListener(`change`,({target:e})=>{a&&!o(e)&&e instanceof HTMLSelectElement&&e.blur()});let s=()=>{this.live&&navigator.userActivation?.isActive&&this.sound.unlock()};for(let e of[`pointerdown`,`pointerup`,`click`,`keydown`])addEventListener(e,s,!0)}update(e,t=!1){let n=C5(e);if(n===this.look)return this.refresh(e);if(this.look=n,this.all=e,this.mode===`deck`){let t=p.get(this.now.view[this.now.index]?.id??``),n=JSON.stringify(c)!==this.asked;n&&t&&this.now===this.crate&&e.includes(t)&&(this.picked=this.box);let r=this.now===this.crate?this.boxFor(e,n):c.genre;if(!t||n&&(!e.includes(t)||r!==`all`&&r!==t.genre))this.eject();else if(!n){this.stale=!0;let e=e=>p.get(e.id)??e;if(this.boxes[0].items.some(t=>S5(t)!==S5(e(t)))){this.boxes=this.boxes.map(({key:t,items:n})=>({key:t,items:n.map(e)}));for(let e of this.sections)e.view=this.list(e),this.post(e)}this.render();return}}this.arrange(t)}refresh(e){this.all=e,this.asked=JSON.stringify(c);for(let e of this.sections)this.mode===`shelf`&&e.drawMarks(),e.show();this.record()}repaint(e){for(let{items:t}of this.boxes)for(let n of t)e.has(n.id)&&(n.image=p.get(n.id)?.image??n.image);this.look=C5(this.all,this.asked),this.stage.repaint(e)}playBook(e){this.arrange();let t=T5(this.now.view,e);if(this.mode===`deck`&&t>=0)return t===this.now.index?this.turn(!0):this.go(t);this.mode===`deck`&&this.eject();let n=t>=0?this.now:this.sections[0],r=T5(n.view,e);r<0||(this.jump(n.id,`instant`),this.start(r,n))}resume(){this.live=!0,document.body.dataset.mode=this.mode,document.body.dataset.layout=this.now.id,this.stage.resume(),this.extent=``,this.measure(),this.showTab(`auto`),this.wasDown&&this.count(),this.wasDown=!1}pause(){this.live&&(this.saveMemo(),this.wasDown=this.side.running,this.hold(),this.sound.hush(),this.playMusic(),this.live=!1,delete document.body.dataset.mode,delete document.body.dataset.layout,delete document.body.dataset.scrolled,this.stage.pause())}retheme(){this.stage.setTheme(this.light())}light(){return O.theme===`night`?`dark`:`light`}item(){return this.now.item}boxFor(e,t){let n=c.genre===this.filter?t?this.picked:this.box:c.genre;return n===c.genre||e.some(({genre:e})=>e===n)?n:`all`}list(e){let t=e===this.crate?this.box:this.filter;return this.boxes.find(e=>e.key===t)?.items??[]}arrange(e=!1){this.stale=!1;let t=JSON.stringify(c),n=t!==this.asked;this.asked=t;let r=new Map(this.sections.map(t=>[t,e?void 0:t.view[t.index]?.id]));this.boxes=(e=>[{key:`all`,items:e},...i.map(t=>({key:t,items:e.filter(e=>e.genre===t)})).filter(({items:e})=>e.length)])(this.all);let a=this.boxFor(this.all,n);c.genre===this.filter&&p.items.some(({genre:e})=>e===this.picked)||(this.picked=a),e&&c.genre!==this.filter&&a!==this.box?(this.remember(),r.set(this.crate,this.spots.get(a))):e&&this.spots.clear(),this.box=a,this.filter=c.genre;for(let t of this.sections){let i=this.list(t),a=T5(i,r.get(t));t.fill(i,a>=0?a:e||n?0:t.index),this.post(t)}this.showTabs(),this.render()}post(e,t=0){let{id:n,view:r,index:i}=e;if(e!==this.crate)return this.stage.setView(n,[{name:w5(this.filter),items:r,at:i}],0,i);let a=this.boxes.findIndex(({key:e})=>e===this.box);if(a<0)return this.stage.setView(n,[{name:w5(this.box),items:[],at:0}],0,0);this.stage.setView(n,this.boxes.map(({key:e,items:t},n)=>({name:w5(e),items:t,at:n===a?i:Math.max(0,T5(t,this.spots.get(e)))})),a,i,t)}remember(){let e=this.crate.view[this.crate.index]?.id;e&&this.spots.set(this.box,e)}showTabs(){let{tabs:e}=this.crate;for(;e.children.length>this.boxes.length;)e.lastChild.remove();for(;e.children.length<this.boxes.length;){let t=e.children.length;e.append(S(`button`,{type:`button`,onclick:()=>this.choose(this.boxes[t].key)}))}this.boxes.forEach(({key:t,items:n},r)=>{let i=e.children[r];i.textContent=t===`all`?`すべて`:pu(t).replaceAll(`・`,`・​`),i.title=`${bb(n.length)} 冊`,xb(i,t===this.box)}),this.placeTabs(),this.showTab()}showTab(e=E5?`auto`:`smooth`){let{tabs:t}=this.crate,n=t.querySelector(`[aria-pressed="true"]`);n&&t.scrollTo({left:n.offsetLeft-(t.clientWidth-n.offsetWidth)/2,behavior:e})}spread={at:0,pitch:0};placeTabs(e=this.spread.at,t=this.spread.pitch){t!==this.spread.pitch&&this.crate.tabs.style.setProperty(`--pitch`,`${t.toFixed(1)}px`),this.spread={at:e,pitch:t};let n=this.crate.tabs.children,r=n.length;for(let i=0;i<r;i++)n[i].style.setProperty(`--x`,`${(ob(e,i,r)*t).toFixed(1)}px`)}choose(e,t=0){if(e===this.box||this.stale&&(this.arrange(),!this.boxes.some(t=>t.key===e)))return;this.remember(),this.box=this.picked=e,this.now=this.crate;let n=this.list(this.crate);this.crate.fill(n,Math.max(0,T5(n,this.spots.get(e)))),this.post(this.crate,t),this.showTabs(),this.render()}slideBox(e,t=!1,n=!0){if(this.mode!==`shelf`)return;let r=e=>this.boxes.findIndex(t=>t.key===e),i=()=>{let t=this.boxes.length,i=Math.max(0,r(this.box))+e;return this.boxes[n&&ib(t)?rb(i,t):x5(i,0,t-1)].key},a=i();this.stale&&(this.arrange(),t||(a=i())),r(a)>=0&&this.choose(a,Math.sign(e))}setIndex(e,t=this.now){e!==t.index&&t.view[e]&&(t.index=e,this.mode===`shelf`&&(this.now=t),this.render())}go(e,t=this.now){if(t.view.length){if(e=x5(e,0,t.view.length-1),this.stale&&this.mode===`shelf`){let{id:n}=t.view[e];this.arrange();let r=T5(t.view,n);e=r<0?t.index:r}e!==t.index&&(this.mode===`deck`?(this.sound.unlock(),this.hold(),this.fresh(t.view[e].id),this.playing=!0,this.stage.change(e)):this.stage.goTo(t.id,e),this.setIndex(e,t))}}render(){let{now:e}=this,t=this.item();if(this.say(t?`${t.title}、${t.author}、${bb(e.view.length)}冊中${bb(e.index+1)}冊目`:`条件に合う本がありません`),e.show(),!t)return;let n=E(t.title);this.heading.textContent=n.title,this.heading.classList.toggle(`long`,n.title.length>40),this.by.textContent=t.author,this.from.textContent=n.label,this.from.hidden=!n.label,this.discPrev.disabled=e.index===0,this.discNext.disabled=e.index===e.view.length-1,this.record(),this.showPlaying()}noted=``;record(){let e=this.item();if(!e)return;e.id!==this.noted&&(this.saveMemo(),this.noted=e.id,this.notes.scrollTop=0,this.shelves.replaceChildren(S(`span`,{},`棚`),v(e.id)));let t=x(e,`primary cta`);if(!t.isEqualNode(this.read)){let e=this.read===document.activeElement;this.read.replaceWith(t),this.read=t,e&&t.focus({preventScroll:!0})}this.facts.textContent=[e.pages?`${e.pages} ページ`:`ページ数 未取得`,e.added&&`${new Date(e.added).toLocaleDateString(`ja-JP`,{timeZone:`UTC`})} に追加`,e.doneOn&&`${e.doneOn.replaceAll(`-`,`/`)} に読了`,e.minutes&&`累計 ${a(e.minutes)}`].filter(Boolean).join(`　`),this.number.textContent=`品番 ${Cy(e)}`,this.number.hidden=!Cy(e),xb(this.noteFav,e.fav),this.status.select(e.status),this.rating.show(e.rating),g(this.noteGenre,[...fu,{id:`none`,name:`未分類`}],e.genre),this.shelves.hidden=!p.shelves.length,C(this.shelves.lastElementChild),!this.timer&&this.memo.value!==e.memo&&(this.memo.value=e.memo),this.endDone.hidden=e.status===`done`,this.playMusic()}set(e,t=``){let n=this.item();n&&m(p.set(n.id,e)).then(e=>{e&&t&&s(t)})}toggleFav(){let e=this.item();e&&this.set({fav:!e.fav},e.fav?`お気に入りから外しました`:`お気に入りに入れました`)}timer=0;saveMemo(){clearTimeout(this.timer),this.timer&&this.memo.value!==p.get(this.noted)?.memo&&m(p.set(this.noted,{memo:this.memo.value})),this.timer=0}showPlaying(){this.toggle.replaceChildren(l(this.playing?`pause`:`play`),this.playing?`一時停止`:`再生`)}showSound(){this.mute.replaceChildren(l(O.sound?`sound`:`mute`)),xb(this.mute,O.sound),xb(this.music,O.sound&&O.music),this.tune.classList.toggle(`off`,!O.sound||!O.music)}speaking=0;say(e){clearTimeout(this.speaking),this.speaking=window.setTimeout(()=>{this.spoken.textContent=e},450)}setMode(e){this.mode=e,document.body.dataset.mode=e,document.body.dataset.layout=this.now.id,this.page.inert=e!==`shelf`,this.deckUi.inert=e!==`deck`,this.end.hidden=!0,this.openTuner(!1),this.host.closeTools(),this.measure()}start(e,t=this.now){this.mode===`shelf`&&t.view[e]&&(this.setIndex(e,t),this.now=t,this.sound.unlock(),this.fresh(t.view[e].id),this.playing=!0,this.setMode(`deck`),this.render(),this.stage.open(t.id,e),this.heading.focus({preventScroll:!0}))}eject(){this.mode===`deck`&&(this.saveMemo(),this.playing=!1,this.hold(),this.fresh(``),this.jump(this.now.id,`instant`),this.setMode(`shelf`),this.stage.eject(),this.now.play.focus({preventScroll:!0}))}turn(e){this.mode===`deck`&&(this.sound.unlock(),e&&this.side.done&&this.side.reset(),this.closeEnd(),this.playing=e,this.stage.setPlaying(e),e||this.hold(),this.showPlaying(),this.showClock())}rustled=0;rustle(){performance.now()-this.rustled<70||(this.rustled=performance.now(),this.sound.cue(`flip`))}cue(e){this.sound.cue(e),e===`needle`&&this.count(),e===`lift`&&this.hold(),this.playMusic()}count(){this.side.start(),this.beat||=window.setInterval(()=>this.tick(),1e3),this.playMusic(),this.showClock()}hold(){this.side.stop(),clearInterval(this.beat),this.beat=0,this.credit(),this.playMusic(),this.showClock()}fresh(e){this.disc=e,this.side.reset(),this.closeEnd(),this.showClock()}closeEnd(){this.end.contains(document.activeElement)&&this.toggle.focus({preventScroll:!0}),this.end.hidden=!0}async credit(){let e=this.side.take();e&&this.disc&&await m(p.addMinutes(this.disc,e))}tick(){let e=this.credit();this.showClock(),this.stage.track(),this.side.done&&(this.playing=!1,this.stage.setPlaying(!1,!0),this.hold(),this.showPlaying(),e.then(()=>{this.side.done&&(this.endText.textContent=`${this.side.minutes} 分の読書を記録しました。この本の累計は ${a(p.get(this.disc)?.minutes??0)}です。`,this.tuner.contains(document.activeElement)&&this.tune.focus({preventScroll:!0}),this.openTuner(!1),this.end.hidden=!1,this.say(`片面が終わりました。${this.endText.textContent}`))}))}setSide(e){D({side:e}),this.credit(),this.side.minutes=e,this.side.reset(),this.closeEnd(),this.playing&&this.stage.recue(),this.showClock()}showClock(){this.clock.textContent=this.side.minutes?`残り ${b5(this.side)}`:b5(this.side),this.clock.title=this.side.minutes?`片面の残り時間`:`読んでいる時間`}setSound(e){D({sound:e}),this.sound.set(e),this.showSound(),this.playMusic()}setMusic(e){if(D({music:e}),e&&!O.sound)return this.setSound(!0);this.showSound(),this.playMusic()}level(e,t){let n=S(`input`,{type:`range`,min:0,max:100,step:5,value:Math.round(O[t]*100),oninput:()=>{D({[t]:Number(n.value)/100}),this.playMusic()}});return S(`label`,{},S(`span`,{},e),n)}playMusic(){let e=this.item(),t=this.sound.context;if(this.tuneName.textContent=e?`${pu(e.genre)}：${R[e.genre].name}`:``,!t||!e||!this.side.running||!O.sound||!O.music)return this.bgm?.stop();this.bgm??=function(e,t){let n=`length`in e?e.length/e.sampleRate:0,r=()=>typeof document<`u`&&document.hidden,i=(t,n)=>{let r=e.createGain();return r.gain.value=t,r.connect(n),r},a=e.createWaveShaper();a.curve=Float32Array.from({length:4097},(e,t)=>{let n=t/2048-1,r=Math.abs(n)-.4;return r>0?Math.sign(n)*(.4+.26*Math.tanh(r/.26)):n}),a.connect(t);let o=i(1,a),s=i(0,a),c=e.createBiquadFilter(),l=e.createBiquadFilter();c.type=`highpass`,c.frequency.value=34,l.type=`lowpass`,l.frequency.value=4200,l.Q.value=-3,c.connect(l).connect(o);let u=e.createConvolver();u.connect(c);let d=(t,n)=>{t.cancelScheduledValues(e.currentTime),t.setTargetAtTime(Math.max(0,Math.min(1,n||0)),e.currentTime,.08)},f=new Map,p=new Map,m,h=null,g,_=new Map;function v(){m=void 0;let t=performance.now()+(r()?200:4);for(let[r,i]of p){let a=i.next();for(;!a.done&&(n||performance.now()<t);)a=i.next();if(!a.done)break;p.delete(r);let o=a.value,s=e.createBuffer(o.length,o[0].length,r===H?e.sampleRate:k);if(o.forEach((e,t)=>s.copyToChannel(e,t)),f.set(r,s),!n&&performance.now()>=t)break}p.size&&(m=setTimeout(v,0)),n||h?.fill()}function y(e,t){return!f.has(e)&&!p.has(e)&&(p.set(e,t()),n?v():m??=setTimeout(v,0)),f.get(e)}let b=e=>Math.round(e/3)*3,x=(e,t)=>y(`${e}:${b(t)}`,()=>L[e].draw(b(t))),S=()=>y(H,function*(){let t=Math.floor(e.sampleRate*2.4),n=[new Float32Array(t),new Float32Array(t)];for(let r of n){let n=0;for(let i=0;i<t;i++){let a=i/e.sampleRate;n+=(j()-n)*(.08+.4*Math.exp(-a/.5)),r[i]=n*Math.min(1,a/.02)*Math.exp(-a/.5)*Math.min(1,(t-1-i)/8e3),i%2e4==0&&(yield)}}return n});return typeof document<`u`&&document.addEventListener(`visibilitychange`,()=>h?.fill()),{play(t){h?.genre!==t&&(h=function(t,a){let o=R[t],[l,d]=_.get(t)??[8*Math.floor(Math.random()*500),0],p=V(t,l),m=p.notes.filter(e=>e.bar>=d),h=-p.bars[d],g=!1,v=!1,y=[],C=new Set,w=[],T=[],E=[],D=[0,3].flatMap(e=>[{voice:`crackle`,side:e,gain:0},...o.bed?[{...o.bed,side:e}]:[]]),O=()=>{for(let e of m)x(o.parts[e.part].voice,e.midi)},k=e=>(w.push(e),e);function j(e,t,...n){C.add(e),e.onended=()=>{C.delete(e);for(let t of[e,...n])t.disconnect()},e.start(t)}function M(e,t){let n=k(i(1,e)),r=k(i(0,n));return r.gain.setValueCurveAtTime(Float32Array.from({length:65},(e,t)=>Math.sin(t/64*Math.PI/2)),t,2),T.push(n),r}function N({at:t,len:n,midi:r,vel:i,part:a},s){let{voice:c}=o.parts[a],{attack:l,release:u,bright:d,loop:f}=L[c],p=h+t,m=p+Math.max(n,l),g=e.createBufferSource(),_=e.createBiquadFilter(),v=e.createGain();g.buffer=s,g.playbackRate.value=2**((r-b(r))/12),g.loop=!!f,_.type=`lowpass`,_.Q.value=-3;let y=Math.min(5e3,d*(.45+i)+A(r));_.frequency.value=y,f&&(_.frequency.setValueAtTime(y*.5,p),_.frequency.linearRampToValueAtTime(y,p+l),_.frequency.setTargetAtTime(y*.4,m,u)),v.gain.value=0,v.gain.setValueAtTime(0,p),v.gain.linearRampToValueAtTime(i**1.5,p+l),v.gain.setTargetAtTime(0,m,u),g.connect(_).connect(v).connect(E[a]),j(g,p,_,v),g.stop(m+u*7)}O(),S();for(let{voice:e,side:t}of D)x(e,t);return{genre:t,fill(){if(v)return;if(!g){a?.fill();let t=m[0].at+5;if(!S()||!D.every(({voice:e,side:t})=>x(e,t))||!m.every(e=>e.at>t||x(o.parts[e.part].voice,e.midi)))return;{let t=e.currentTime+.1;h+=t+.5,g=!0,a?.end(2),a=null;let n=new Set([H,...[...o.parts,...D].map(({voice:e})=>e)]);for(let e of f.keys())n.has(e.split(`:`)[0])||f.delete(e);u.buffer??=S();let r=k(i(o.gain,M(c,t))),l=k(i(o.gain,M(u,t)));for(let{gain:t,pan:n=0,send:a=0}of o.parts){let o=k(e.createStereoPanner());o.pan.value=n,o.connect(r),o.connect(k(i(a,l))),E.push(k(i(t,o)))}let d=k(e.createBiquadFilter());d.type=`lowpass`,d.frequency.value=4500,d.connect(M(s,t));for(let{voice:n,side:a,gain:o}of D){let s=e.createBufferSource(),c=e.createStereoPanner();s.buffer=x(n,a),s.loop=!0,c.pan.value=a?.8:-.8,s.connect(c).connect(o?k(i(o,r)):d),j(s,t,c)}}}let _=e.currentTime,b=n||_+(r()?100:5);for(;;){for(;m.length&&h+m[0].at<b;){let e=m[0];if(h+e.at>_+.02){let t=x(o.parts[e.part].voice,e.midi);if(!t)return;N(e,t)}m.shift()}for(;d<p.chords.length&&h+p.bars[d]<b;d++)y.push([h+p.bars[d],l,d]);for(;y.length>1&&y[1][0]<=_;)y.shift();if(m.length||h+p.bars.at(-1)>=b)return;h+=p.bars.at(-1),p=V(t,++l),[m,d]=[p.notes,0],O()}},end(n){if(v=!0,a?.end(n),!g)return;let r=e.currentTime;for(;y.length>1&&y[1][0]<=r;)y.shift();y[0]&&_.set(t,[y[0][1],y[0][2]]);for(let{gain:e}of T)e.setValueAtTime(1,r),e.linearRampToValueAtTime(0,r+n);for(let e of C)e.stop(r+n+.05);setTimeout(()=>{for(let e of w)e.disconnect()},(n+.3)*1e3)}}}(t,h),g??=setInterval(()=>h?.fill(),1e3),h.fill())},stop(){h?.end(1.2),h=null,clearInterval(g),g=void 0},setVolume(e){d(o.gain,e)},setCrackle(e){d(s.gain,e)}}}(t,t.destination),this.bgm.setVolume(O.volume),this.bgm.setCrackle(O.crackle),this.bgm.play(e.genre)}openTuner(e){this.tuner.hidden=!e,this.tune.setAttribute(`aria-expanded`,String(e))}jump(e,t=E5?`instant`:`smooth`){let{el:n,play:r}=this.sections.find(t=>t.id===e);document.activeElement?.closest(`.hall`)&&!n.contains(document.activeElement)&&r.focus({preventScroll:!0}),n.scrollIntoView({block:`start`,behavior:t})}at=0;edge(e){return e.el.offsetTop-(e===this.sections[0]?0:this.bar)}locate(){let{scrollTop:e,clientHeight:t}=this.page,n=e+t/2;this.now=this.sections.findLast(({el:e})=>e.offsetTop<=n)??this.sections[0],this.at=(e-this.edge(this.now))/this.now.el.offsetHeight,document.body.toggleAttribute(`data-scrolled`,e>4)}showDecks(){for(let e of this.decks.children)xb(e,e.dataset.deck===O.deck)}async chooseDeck(e){this.mode!==`deck`||this.flat||e===O.deck||(D({deck:e}),this.showDecks(),await this.stage.prepareDeck(e).catch(()=>{}),e===O.deck&&this.stage.setDeck(e))}bar=0;extent=``;frames(){let e=getComputedStyle(this.el),t=t=>parseFloat(e.getPropertyValue(`--safe-${t}`))||0,n=e=>{let{left:n,top:r,width:i}=e.el.getBoundingClientRect(),a=e.id===`wall`,o=e===this.sections[0]?this.bar:a?12:0,[s,c]=a?[t(`left`),t(`right`)]:[0,0];return{x:n-this.el.getBoundingClientRect().left+s,y:o,w:i-s-c,h:Math.max(80,e.caption.getBoundingClientRect().top-r-o)}},r=this.deckArea.getBoundingClientRect(),i=this.slot.getBoundingClientRect();return{halls:e7(this.sections,n),deck:{x:r.x,y:r.y,w:r.width,h:r.height},slot:i.height?{x:i.x,y:i.y,size:Math.min(i.width,i.height)}:null}}measure(){if(!this.live||!this.el.clientWidth)return;this.mode===`shelf`&&(this.bar=this.host.top.getBoundingClientRect().bottom);let e=`${this.page.clientWidth}x${this.page.clientHeight}`;e!==this.extent&&(this.extent=e,this.page.scrollTop=this.edge(this.now)+this.at*this.now.el.offsetHeight),this.stage.setFocus(this.frames());for(let e of this.sections)e.drawMarks()}key(e){if(e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||document.querySelector(`dialog[open]`))return;let t=e.target;if(e.key===`Escape`){t.matches(`input:not([type=range]), textarea, select`)?(e.preventDefault(),t.blur()):e.repeat||this.eject();return}if(t.matches(`input:not([type=range]), textarea, select`))return;let n=e.shiftKey?10:1,r=t=>()=>{e.repeat||t()};if((this.now.scrubbing(t)&&!e.shiftKey||t.closest(`.tuner input`))&&/^(Arrow|Page|Home|End)/.test(e.key))return;let{page:i,now:a,mode:s}=this,c=s===`shelf`,{top:l,bottom:u}=t.getBoundingClientRect(),d=c&&t.closest(`.hall`)&&(u<=this.bar||l>=innerHeight);if((e.key===`Enter`||e.key===` `)&&t.closest(`a, button`)&&!d)return;let p=e=>()=>this.go(a.index+e),m=t=>c&&a===this.crate&&e.shiftKey?r(()=>this.slideBox(t)):p(t*n),h=t=>()=>i.scrollBy({top:t,behavior:E5||e.repeat?`instant`:`smooth`}),g=(i.clientHeight-this.bar)*.9,_={ArrowLeft:m(-1),ArrowRight:m(1),f:r(()=>this.toggleFav()),...c?{ArrowUp:h(-70),ArrowDown:h(70),PageUp:h(-g),PageDown:h(g),Home:h(-i.scrollHeight),End:h(i.scrollHeight)," ":h(e.shiftKey?-g:g),Enter:r(()=>this.start(a.index))}:{PageUp:p(-20),PageDown:p(20),Home:()=>this.go(0),End:()=>this.go(a.view.length-1)," ":r(()=>this.turn(!this.playing))}};c?o.forEach(({id:e},t)=>{_[t+1]=()=>this.jump(e)}):f.forEach((e,t)=>{_[t+1]=()=>void this.chooseDeck(e)});let v=_[e.key.length===1?e.key.toLowerCase():e.key];v&&(e.preventDefault(),v())}};export{t7 as RecordView};