/* Home page of Q400 Systems Pro: a living Q400 made of light, from night into daylight. Developed by Samson T.
   One soft scroll value drives the whole page. Places are measured one time, never while you scroll. */
(function(){
var $=function(s){return document.querySelector(s)},A=function(s){return [].slice.call(document.querySelectorAll(s))},R=document.documentElement,LITE=R.classList.contains('lite'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,body=document.body,sky=$('.sky'),stick=$('.stick'),scenes=A('.scene'),pad=$('.dawn .pad'),dawn=$('.dawn'),deck=$('.deck'),belt=$('.belt'),cards=A('.card'),line=$('.line ol'),steps=[].slice.call(line.children),words=[],down=$('.down'),end=$('.end'),ix=$('.idx'),idx=A('.idx button'),touch=navigator.maxTouchPoints>0;
var cl=function(v,a,b){return v<a?a:v>b?b:v},sm=function(v){v=cl(v,0,1);return v*v*(3-2*v)};
var q=$('.say2 p');q.textContent.trim().split(/\s+/).forEach(function(w,i){if(!i)q.textContent='';var s=document.createElement('span');s.textContent=w;q.append(s,' ');words.push(s)});
var at=0,H=innerHeight,W=innerWidth,M={},cur=scrollY,dirty=true,last=0,land=0,uid=0,was={};
/* the bar of the browser comes and goes on a phone or tablet: the page keeps one height, so nothing jumps */
function stableH(){var h=innerHeight;if(touch){var a=Math.max(screen.width,screen.height),b=Math.min(screen.width,screen.height),s=innerWidth>innerHeight?b:a;h=Math.max(h,Math.min(h+96,s-(innerWidth>=700?44:50)))}return Math.round(h)}
function setH(){H=stableH();W=innerWidth;R.style.setProperty('--H',H+'px')}
function resized(){var l=innerWidth>innerHeight;if(innerWidth!==W||l!==land||!touch||innerHeight>H+4){land=l;setH();measure()}R.style.setProperty('--gap0',Math.max(0,H-innerHeight)+'px');dirty=true}
function box(e){var t=0,x=e;while(x){t+=x.offsetTop;x=x.offsetParent}return{t:t,h:e.offsetHeight}}
function measure(){M={sky:box(sky),dawn:box(dawn),pad:box(pad),q:box(q),deck:box(deck),line:box(line),end:box(end),belt:belt.scrollWidth/2,card:cards[0].offsetHeight};dirty=true}
function put(e,k,v){var n=(e._i||(e._i=++uid))+k;if(was[n]===v)return;was[n]=v;if(k==='o')e.style.opacity=v;else if(k==='t')e.style.transform=v;else if(k==='v')e.style.visibility=v;else e.style.setProperty(k,v)}
idx.forEach(function(b,i){b.onclick=function(){scrollTo({top:M.sky.t+(M.sky.h-H)*i/3,behavior:calm?'auto':'smooth'})}});
function lay(y){
 body.classList.toggle('dark',body.classList.contains('open')||y+46<M.dawn.t+M.dawn.h-H*.3);
 var m=cl((H*.8-(M.line.t-y))/(H*.42),0,1);put(line,'--done',m.toFixed(4));steps.forEach(function(s,i){s.classList.toggle('on',m>=i/3+.02)});
 if(LITE)return;
 at=cl((y-M.sky.t)/(M.sky.h-H),0,1)*3;
 scenes.forEach(function(e,i){var d=at-i,o=i===3?sm((d+.32)/.24):sm(1-(Math.abs(d)-.14)/.24);if(!i&&d<0)o=1;put(e,'o',o.toFixed(3));put(e,'v',o<.01?'hidden':'visible');if(i<3&&!calm){put(e,'--y',(-d*110).toFixed(1)+'px');put(e,'--s',(1-Math.min(.12,Math.abs(d)*.16)).toFixed(4))}});
 put(ix,'--at',at.toFixed(3));idx.forEach(function(b,i){b.classList.toggle('on',Math.round(at)===i)});put(down,'o',cl(1-at*5,0,.8).toFixed(2));put(down,'v',at>.2?'hidden':'visible');
 var k=sm((H*1.05-(M.pad.t-y))/(H*.98));put(pad,'--tilt',calm?'0deg':(38*(1-k)).toFixed(2)+'deg');put(pad,'--grow',calm?1:(.8+.2*k).toFixed(4));
 var n=cl((H*.86-(M.q.t-y))/(H*.42+M.q.h*.4),0,1)*words.length;words.forEach(function(w,i){put(w,'o',(.16+.84*cl(n-i,0,1)).toFixed(2))});
 var dt=M.deck.t-y;if(dt<H*1.2&&dt+M.deck.h>-H*.2||!cards.set){cards.set=1;var f=cl((H*.55-dt)/(M.deck.h-H*.6),0,1)*cards.length;cards.forEach(function(c,i){var u=calm?(f>i?1:0):sm((f-i)/.8),deep=cl(f-i-1,0,3),rot=[-5,4,-3,6,-4,2][i%6];put(c,'t','translate3d(0,'+((1-u)*(H*.5+M.card*.75)-deep*9).toFixed(1)+'px,0) rotate('+(rot+(1-u)*14).toFixed(2)+'deg) scale('+(1-deep*.035).toFixed(3)+')')})}
 /* the real aircraft turns towards you as you arrive */
 if(window.Q4TURN&&Q4TURN.scroll&&!calm)Q4TURN.scroll(-13*(1-sm((y+H*1.02-M.end.t)/(H*1.0))))}
addEventListener('resize',resized);new ResizeObserver(function(){measure()}).observe($('#main'));if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);document.addEventListener('q4menu',function(){dirty=true});
/* parts of the page rise softly when they come into view, one after the other */
(function(){var L=A('.seat .wrap>*,.seat .look,.all h2,.all li,.see .wrap>*,.see .wipe,.lit .wrap>*,.lit .lamps,.kit2 .top>*,.bento article,.line h2,.line li,.end h2,.end .acts');if(calm||LITE||!('IntersectionObserver' in window))return;L.forEach(function(e){e.classList.add('rise');var n=[].indexOf.call(e.parentNode.children,e);e.style.setProperty('--d',Math.min(n%6,5)*80+'ms')});var io=new IntersectionObserver(function(q){q.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);setTimeout(function(){x.target.classList.remove('rise','in')},1700)}})},{rootMargin:'0px 0px -8% 0px'});L.forEach(function(e){io.observe(e)})})();

/* ---------- the light ---------- */
var g,cv,P,S,K,F,n=0,ok=false,Q=Math.min(devicePixelRatio||1,2),part=1,slow=0,slowN=0,rnd,ptr=[9,9],to=[9,9],shapes=[],hd,wide=1,T0=performance.now(),start=0,drift=0;
/* kinds of points: 0 skin, 1 and 2 left and right propeller, 3 windows, 4 exhaust, 5 engine core, 6 air through the engine, 7 air behind the propeller */
var COM='uniform mat3 ra,rb;uniform vec4 oa,ob;uniform float asp,tm;vec4 see(vec3 p,out float z,out vec2 s){z=3.5-p.z;s=p.xy*3.1/z;return vec4(s.x/asp,s.y,(z-1.)/5.*2.-1.,1.);}';
var VS='precision highp float;attribute vec3 a,an,b,bn,h;attribute vec4 ka,kb;uniform float t,px,arc,sp,fa,fb,fl;uniform vec3 hl,hr,ph;uniform vec2 ptr,ez;varying vec4 c;'+COM+
'mat2 rot(float w){float x=cos(w),y=sin(w);return mat2(x,y,-y,x);}'+
'vec3 ramp(float x){return x<.42?mix(vec3(.16,.45,1.),vec3(.72,.9,1.),x/.42):x<.58?mix(vec3(.72,.9,1.),vec3(1.,.62,.16),(x-.42)/.16):mix(vec3(1.,.5,.1),vec3(.85,.16,.05),(x-.58)/.42);}'+
/* what moves by itself: propellers, air, hot gas */
'void live(inout vec3 p,inout vec3 m,float k,float f,inout vec3 al,inout float em,inout float vis){'+
 'if(f<.5){if(k>.5&&k<2.5){vec3 o=k<1.5?hl:hr;mat2 r=rot(tm*7.5);p.xy=r*(p.xy-o.xy)+o.xy;m.xy=r*m.xy;}else if(k>2.5&&k<3.5){em=.95;}else if(k>3.5){al=vec3(1.,.45,.12);em=.8;}}'+
 'else if(f<1.5){float L=ez.y-ez.x;if(k>5.5){float x=fract((ez.y-p.z)/L+tm*.16+h.z*.3);float j=x*1.5-.15;p.z=ez.y-j*L;float sq=mix(1.,.55,smoothstep(0.,.5,j))*mix(1.,1.5,smoothstep(.9,1.35,j));p.xy=vec2(0.,(-.0775))+(p.xy-vec2(0.,-.0775))*sq;p.xy=vec2(0.,-.0775)+rot(j*2.4)*(p.xy-vec2(0.,-.0775));al=ramp(clamp(j,0.,1.));em=1.35;vis=smoothstep(0.,.1,x)*(1.-smoothstep(.75,1.,x));}'+
  'else if(k>4.5){float x=clamp((ez.y-p.z)/L,0.,1.);al=ramp(x);em=.28+.5*smoothstep(.44,.56,x)*(1.-smoothstep(.56,1.,x))*(.82+.18*sin(tm*23.+h.x*40.));}}'+
 'else if(f<2.5){float w=tm*2.1;if(k>6.5){float x=fract(-p.z+tm*.3);p.xy=ph.xy+rot(w-x*3.6)*(p.xy-ph.xy)*(1.-.16*x);p.z=-x*1.7+ph.z;al=vec3(.45,.72,1.);em=.9;vis=.75*smoothstep(0.,.06,x)*(1.-smoothstep(.45,1.,x));}else if(k>.5){mat2 r=rot(w);p.xy=r*(p.xy-ph.xy)+ph.xy;m.xy=r*m.xy;}}'+
 'else{em=1.;}}'+
'void main(){float k=clamp(t*1.7-h.x*.7,0.,1.);k=k*k*(3.-2.*k);vec3 a1=a,n1=an,b1=b,n2=bn,ca=ka.rgb,cb=kb.rgb;float ea=0.,eb=0.,va=1.,vb=1.;live(a1,n1,ka.w,fa,ca,ea,va);live(b1,n2,kb.w,fb,cb,eb,vb);'+
'vec3 X=ra*a1*oa.w+oa.xyz,Y=rb*b1*ob.w+ob.xyz,p=mix(X,Y,k);float u=sin(3.14159*k);vec3 d=normalize(h-.5+.0001);'+
'float w=tm*.35+h.y*6.28;p+=d*u*(.35+h.z*1.15)+vec3(sin(w+p.y*3.),cos(w*.9+p.x*3.),sin(w*1.1))*u*.16;'+
'vec3 st=vec3(fract(h.x+tm*(.004+.012*h.z)),h.y,h.z);p=mix(p,(st-.5)*vec3(7.,4.6,4.),sp);'+
'float z;vec2 s;vec4 o=see(p,z,s);vec2 q=s-ptr;float r=length(q);o.xy+=q/(r+.001)*smoothstep(.34,0.,r)*.10*(1.-sp)/vec2(asp,1.);if(sp>.5)o.z=.9;gl_Position=o;'+
'vec3 N=normalize(mix(ra*n1,rb*n2,k)+.0001);float f=mix(smoothstep(-.1,.3,N.z),.75,max(u,sp));float e=mix(f,1.,max(arc*k,clamp(mix(ea,eb,k),0.,1.)));e*=mix(va,vb,k);'+
'float L=max(dot(N,normalize(vec3(-.7,.45,.5))),0.),Z=max(dot(N,normalize(vec3(.85,-.15,.45))),0.),T=max(dot(N,normalize(vec3(.1,.9,.55))),0.);'+
'vec3 al=mix(ca,cb,k);float em=mix(ea,eb,k);vec3 lit=vec3(.10,.38,1.)*(.42+1.15*L)+vec3(1.,.62,.18)*pow(Z,1.3)*1.2+vec3(.8,.9,1.)*pow(T,2.)*1.1+vec3(.85,.93,1.)*fl*(.35+.9*T);'+
'vec3 C=al*al*lit*1.5+al*em;vec3 G=mix(vec3(.22,.5,1.),h.z>.62?vec3(1.,.72,.32):vec3(.9,.95,1.),step(.45,h.y));C=mix(C,G,max(u*.6,max(sp,arc*k)));'+
'gl_PointSize=px*(.8+h.z*1.25)*mix(1.,1.7,sp*h.y)*3.5/z*mix(1.,1.35,step(5.5,ka.w)*(1.-k));c=vec4(C,e*mix(.95,.55,sp)*smoothstep(.2,1.,z));}';
var FS='precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.18,d)*c.a;gl_FragColor=vec4(c.rgb*a,a*.6);}';
/* the body under the points: you cannot see through the aircraft any more */
var VB='precision highp float;attribute vec3 v,m;uniform float fl;varying vec3 c;'+COM+'void main(){vec3 p=ra*v*oa.w+oa.xyz;float z;vec2 s;gl_Position=see(p,z,s);vec3 N=normalize(ra*m);float L=max(dot(N,normalize(vec3(-.7,.45,.5))),0.),Z=max(dot(N,normalize(vec3(.85,-.15,.45))),0.),T=max(dot(N,normalize(vec3(.1,.9,.55))),0.);float f=pow(1.-clamp(N.z,0.,1.),3.);'+
'c=vec3(.008,.028,.085)+vec3(.03,.12,.36)*L+vec3(.15,.085,.04)*pow(Z,2.)+vec3(.10,.15,.25)*T*T+vec3(.05,.17,.5)*f*.6+vec3(.1,.13,.2)*fl*(.3+T);}';
var FB='precision mediump float;varying vec3 c;uniform float o;void main(){gl_FragColor=vec4(c*o,o);}';
/* lamps: a hot centre, a soft halo and a thin streak, like a camera sees them at night */
var VL='precision highp float;attribute vec3 v,l;attribute float w;uniform float px;varying vec3 c;'+COM+'void main(){vec3 p=ra*v*oa.w+oa.xyz;float z;vec2 s;gl_Position=see(p,z,s);gl_Position.z-=.012;gl_PointSize=px*w*3.5/z;c=l;}';
var FL='precision mediump float;varying vec3 c;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float a=smoothstep(.5,0.,d);float i=exp(-d*34.)*2.2+exp(-d*11.)*.5*a+exp(-abs(q.y)*90.)*exp(-abs(q.x)*9.)*.45*a;vec3 k=c*i+vec3(1.)*exp(-d*60.)*max(c.r,max(c.g,c.b));gl_FragColor=vec4(k,0.);}';
/* the horizon: a thin bright rim, blue air above it, warm where the sun is coming up */
var VQ='attribute vec2 v;varying vec2 u;void main(){u=v;gl_Position=vec4(v,0.,1.);}';
var FQ='precision highp float;varying vec2 u;uniform float asp,k,top,rad;void main(){vec2 p=vec2(u.x*asp,u.y);float d=length(p-vec2(0.,top-rad))-rad;vec3 base=vec3(.004,.027,.086)+vec3(.012,.06,.2)*(1.-k)*exp(-length(p-vec2(asp*.35,.05))*1.3);float gr=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);if(k<.002){gl_FragColor=vec4(base+(gr-.5)/160.,1.);return;}float s=exp(-p.x*p.x*(1.6/(asp*asp)*3.));float o=max(d,0.),i=max(-d,0.);vec3 c=base;'+
'c+=vec3(.05,.28,.95)*exp(-o*3.4)*(.2+.8*s)*(1.-.72*s*s)*step(0.,d)*k;c+=mix(vec3(.35,.7,1.),vec3(1.,.74,.36),s*s)*exp(-o*13.)*(.15+.95*s)*step(0.,d)*k;c+=vec3(1.,.42,.08)*exp(-o*5.)*s*s*s*1.5*step(0.,d)*k;c+=mix(vec3(.8,.9,1.),vec3(1.,.9,.72),s)*exp(-abs(d)*(80.-46.*s))*(.18+1.1*s*s)*k;'+
'c+=(vec3(.02,.16,.62)*exp(-i*2.6)+vec3(1.,.4,.08)*exp(-i*5.)*s*s*.75)*step(d,0.)*k;gl_FragColor=vec4(c+(gr-.5)/160.,1.);}';
function prog(v,f){var p=g.createProgram();[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]].forEach(function(x){var s=g.createShader(x[0]);g.shaderSource(s,x[1]);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(s));g.attachShader(p,s)});g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error('link');var U={},L={},i,k=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(i=0;i<k;i++){var m=g.getActiveUniform(p,i).name;U[m]=g.getUniformLocation(p,m)}k=g.getProgramParameter(p,g.ACTIVE_ATTRIBUTES);for(i=0;i<k;i++){m=g.getActiveAttrib(p,i).name;L[m]=g.getAttribLocation(p,m)}return{p:p,u:U,a:L}}
function buf(d,el){var b=g.createBuffer(),t=el?g.ELEMENT_ARRAY_BUFFER:g.ARRAY_BUFFER;g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW);return b}
/* 12 bytes for each point: place, direction, kind and the paint colour of the 3D model. Every shape is filled up to the same number of points */
function open_(b,o,k){var v=new DataView(b,o,k*12),r=new Float32Array(n*10);for(var i=0;i<n;i++){var j=(i%k)*12,w=i*10,c=v.getUint16(j+10,true);for(var z=0;z<3;z++){r[w+z]=v.getInt16(j+z*2,true)/32767;r[w+3+z]=v.getInt8(j+6+z)/127}r[w+6]=(c>>11)/31;r[w+7]=(c>>5&63)/63;r[w+8]=(c&31)/31;r[w+9]=v.getUint8(j+9)}return r}
/* where each shape stands: turn, tilt, size, left/right, up/down. Wide screens / upright screens */
var POSE=[{y:-1.0,x:.2,s:1.52,w:[.52,-.03],u:[0,.42],us:.77,sway:.2},{y:1.2,x:.16,s:1.02,w:[-.98,.02],u:[0,.42],us:.56,sway:.2},{y:.52,x:.06,s:1.02,w:[.74,0],u:[0,.44],us:.74,sway:.12}];
function mat(y,x,z){var a=Math.cos(y),b=Math.sin(y),c=Math.cos(x),d=Math.sin(x),e=Math.cos(z),f=Math.sin(z);/* column order: Rx*Ry*Rz */
 var Y=[[a,0,b],[0,1,0],[-b,0,a]],X=[[1,0,0],[0,c,-d],[0,d,c]],Z=[[e,-f,0],[f,e,0],[0,0,1]];function T(A,B){return A.map(function(r){return[0,1,2].map(function(j){return r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]})})}var m=T(X,T(Y,Z));return[m[0][0],m[1][0],m[2][0],m[0][1],m[1][1],m[2][1],m[0][2],m[1][2],m[2][2]]}
var I3=[1,0,0,0,1,0,0,0,1],RAD=1.9,TOP=-.2,arcB;
function size(){if(!cv)return;var w=stick.clientWidth,h=stick.clientHeight,a=Math.round(w*Q),b=Math.round(h*Q);if(!w||!h)return;if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}wide=w/h;g.viewport(0,0,a,b);if(size.w!==wide){size.w=wide;TOP=wide>1?-.12:-.02;RAD=wide>1?1.45*wide:2.1;arc()}}
function arc(){var o=new Float32Array(n*10),i;for(i=0;i<n;i++){var f=rnd[i*3]+rnd[i*3+1]-1,th=f*Math.min(1.3,wide*1.15/RAD),r=RAD+Math.pow(rnd[i*3+2],3)*.22;o[i*10]=Math.sin(th)*r*3.5/3.1;o[i*10+1]=(Math.cos(th)*r-RAD+TOP)*3.5/3.1;o[i*10+5]=1;o[i*10+6]=o[i*10+7]=o[i*10+8]=1}if(arcB){g.bindBuffer(g.ARRAY_BUFFER,arcB);g.bufferData(g.ARRAY_BUFFER,o,g.STATIC_DRAW)}else arcB=buf(o);shapes[3]=arcB}
function pose(i,tm,d){if(i===3)return{m:I3,o:[0,0,0,1]};var p=POSE[i],port=wide<1,s=port?p.us*Math.min(1.36,wide/.5):p.s*Math.min(1,wide/1.45),o=port?p.u:p.w,m=calm?0:tm;d=calm?0:cl(d,-1,1);
 /* the camera keeps moving a little while you scroll: the aircraft banks away, the engine and the propeller turn towards you */
 return{m:mat(p.y+[.75,.7,-.6][i]*d+Math.sin(m*.22)*p.sway,p.x+[0,.1,.1][i]*d+Math.sin(m*.31)*.04,[-.38,0,0][i]*d+(i?0:Math.sin(m*.4)*.045)),o:[port?o[0]:o[0]*wide/1.6,o[1]+(i?0:Math.sin(m*.55)*.02),[.34,.16,.3][i]*Math.max(0,d),s]}}
function off(){for(var j=0;j<8;j++)g.disableVertexAttribArray(j)}
function at3(a,c,st,o){if(a===undefined)return;g.enableVertexAttribArray(a);g.vertexAttribPointer(a,c,g.FLOAT,false,st,o)}
function cam(U,A,tm){g.uniformMatrix3fv(U.ra,false,A.m);g.uniform4fv(U.oa,A.o);g.uniform1f(U.asp,wide);if(U.tm)g.uniform1f(U.tm,tm)}
/* white anti-collision lights: two quick flashes, then dark */
function flash(tm){if(calm)return 0;var f=tm%1.35;return Math.exp(-f*26)+(f>.15?Math.exp(-(f-.15)*26):0)}
var LA=[[14.2,2.8,-5.68,1,.05,.03,0],[-14.2,2.8,-5.68,.03,1,.3,0],[0,6.44,-23.78,1,.95,.88,0],[14.22,2.84,-5.95,.86,.93,1,1],[-14.22,2.84,-5.95,.86,.93,1,1],[0,6.95,-21.2,.86,.93,1,1],[0,-.85,-9.4,.86,.93,1,1],[5.49,2.3,-4.55,1,.93,.8,2],[-5.49,2.3,-4.55,1,.93,.8,2],[0,-.95,7.45,1,.93,.8,2]],lb,ld=new Float32Array(LA.length*7);
function lampsOn(A,fl,o){var k=0;LA.forEach(function(l){var i=l[6]===1?fl:l[6]===2?.5:.9;for(var j=0;j<3;j++)ld[k++]=(l[j]-hd.c[j])/hd.r;for(j=3;j<6;j++)ld[k++]=l[j]*i*o;ld[k++]=l[6]===1?70+70*fl:l[6]===2?62:46});g.useProgram(F.p);off();cam(F.u,A,0);g.uniform1f(F.u.px,cv.height/900*(wide<1?.72:1));g.bindBuffer(g.ARRAY_BUFFER,lb);g.bufferData(g.ARRAY_BUFFER,ld,g.DYNAMIC_DRAW);at3(F.a.v,3,28,0);at3(F.a.l,3,28,12);at3(F.a.w,1,28,24);g.depthMask(false);g.blendFunc(g.ONE,g.ONE);g.drawArrays(g.POINTS,0,LA.length);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(true)}
function solid(A,o,fl){g.useProgram(K.p);off();cam(K.u,A,0);g.uniform1f(K.u.o,o);g.uniform1f(K.u.fl,fl*.6);g.bindBuffer(g.ARRAY_BUFFER,K.v);g.enableVertexAttribArray(K.a.v);g.vertexAttribPointer(K.a.v,3,g.SHORT,true,8,0);g.bindBuffer(g.ARRAY_BUFFER,K.m);g.enableVertexAttribArray(K.a.m);g.vertexAttribPointer(K.a.m,3,g.BYTE,true,4,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,K.i);g.drawElements(g.TRIANGLES,hd.t*3,g.UNSIGNED_SHORT,0)}
function frame(ts){requestAnimationFrame(frame);var real=(ts-last)/1000||0,dt=Math.min(.05,real);last=ts;
 var y=scrollY,d=y-cur;if(calm||LITE||Math.abs(d)>H*2.5||Math.abs(d)<.3)cur=y;else cur+=d*(1-Math.exp(-dt*(touch?13:10)));var mv=cur!==frame.c;if(mv||dirty){frame.c=cur;dirty=false;lay(cur)}
 if(LITE)return;
 if(y+H>M.deck.t&&y<M.deck.t+M.deck.h){if(!calm)drift+=dt*70;put(belt,'t','translate3d('+(-((drift+cur*.55)%Math.max(1,M.belt))).toFixed(1)+'px,-50%,0)')}
 if(!ok||document.hidden||y>=M.sky.t+M.sky.h)return;
 /* a slower device gets a little less detail in place of stops and jumps */
 if(real>0&&real<.25){slow+=real;if(++slowN>=45){if(slow/slowN>.025&&start&&ts-start>3500){if(Q>1.01){Q=Math.max(1,Q-.35);size()}else if(part>.6)part=Math.max(.6,part-.2);else if(Q>.75){Q=.75;size()}}slow=slowN=0}}
 var tm=(ts-T0)/1000;if(!start)start=ts;ptr[0]+=(to[0]-ptr[0])*.12;ptr[1]+=(to[1]-ptr[1])*.12;
 var intro=calm?1:sm((ts-start)/2600),i=Math.min(2,Math.floor(at)),f=at-i,t=cl((f-.2)/.6,0,1),PA=pose(i,tm,f),PB=pose(i+1,tm,f-1),fl=flash(tm),T=calm?0:tm,body_=i?0:sm(1-t/.16)*sm((intro-.55)/.45);
 g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.clear(g.DEPTH_BUFFER_BIT);g.useProgram(S.p);off();g.bindBuffer(g.ARRAY_BUFFER,S.b);at3(S.a.v,2,0,0);g.uniform1f(S.u.asp,wide);g.uniform1f(S.u.k,sm((at-2.45)/.5));g.uniform1f(S.u.top,TOP);g.uniform1f(S.u.rad,RAD);g.drawArrays(g.TRIANGLES,0,3);
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
 var U=P.u,L=P.a,N=Math.round(n*part);function pts(sp,c){g.uniform1f(U.sp,sp);g.drawArrays(g.POINTS,0,c)}
 function use(){g.useProgram(P.p);off();g.depthMask(false);[[shapes[i],'a'],[shapes[i+1],'b']].forEach(function(s){g.bindBuffer(g.ARRAY_BUFFER,s[0]);at3(L[s[1]],3,40,0);at3(L[s[1]+'n'],3,40,12);at3(L['k'+s[1]],4,40,24)});g.bindBuffer(g.ARRAY_BUFFER,P.h);at3(L.h,3,0,0);
  cam(U,PA,T);g.uniformMatrix3fv(U.rb,false,PB.m);g.uniform4fv(U.ob,PB.o);g.uniform1f(U.px,cv.height/900*(wide<1?1.75:2.05));g.uniform1f(U.arc,i===2?1:0);g.uniform1f(U.fa,i);g.uniform1f(U.fb,i+1);g.uniform1f(U.fl,i?0:fl*(1-t));g.uniform3fv(U.hl,hd.hub[0]);g.uniform3fv(U.hr,hd.hub[1]);g.uniform3fv(U.ph,hd.ph);g.uniform2fv(U.ez,hd.ez);g.uniform2fv(U.ptr,ptr)}
 use();g.uniform1f(U.t,0);pts(1,900);
 if(body_>.01){g.depthMask(true);solid(PA,body_,fl);use()}
 g.uniform1f(U.t,t);pts(1-intro,N);g.depthMask(true);
 if(body_>.01)lampsOn(PA,fl,body_)}
function go(b){hd=JSON.parse(new TextDecoder().decode(new Uint8Array(b,0,600)));cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');g=cv.getContext('webgl',{alpha:false,antialias:false,depth:true,powerPreference:'high-performance'});if(!g)throw new Error('no 3D');
 P=prog(VS,FS);S=prog(VQ,FQ);K=prog(VB,FB);F=prog(VL,FL);S.b=buf(new Float32Array([-1,-1,3,-1,-1,3]));lb=g.createBuffer();n=hd.p[0];rnd=new Float32Array(n*3);for(var i=0;i<n*3;i++)rnd[i]=Math.random();P.h=buf(rnd);
 var o=600;hd.p.forEach(function(k,i){shapes[i]=buf(open_(b,o,k));o+=k*12});
 /* the body: three numbers for each corner, filled up to four */
 var v=new Int16Array(b,o,hd.v*3),v4=new Int16Array(hd.v*4),i4=new Int8Array(hd.v*4);o+=Math.ceil(hd.v*6/4)*4;var m=new Int8Array(b,o,hd.v*3);o+=Math.ceil(hd.v*3/4)*4;for(i=0;i<hd.v;i++)for(var j=0;j<3;j++){v4[i*4+j]=v[i*3+j];i4[i*4+j]=m[i*3+j]}K.v=buf(v4);K.m=buf(i4);K.i=buf(new Uint16Array(b,o,hd.t*3),1);
 cv.style.opacity=0;cv.style.transition='opacity .9s';stick.insertBefore(cv,stick.querySelector('.scene'));size();new ResizeObserver(size).observe(stick);requestAnimationFrame(function(){requestAnimationFrame(function(){cv.style.opacity=1;stick.classList.add('gl')})});
 cv.addEventListener('webglcontextlost',function(e){e.preventDefault();ok=false;stick.classList.remove('gl')});
 stick.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;to=[(e.clientX/stick.clientWidth*2-1)*wide,1-e.clientY/stick.clientHeight*2]});stick.addEventListener('pointerleave',function(){to=[9,9]});ok=true}
var tries=0;function load(){fetch('live.bin?v=1').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){try{go(b)}catch(e){console.warn(e);if(cv)cv.remove()}},function(){if(++tries<8)setTimeout(load,900*tries)})}
if(!LITE)load();
land=innerWidth>innerHeight;setH();resized();measure();requestAnimationFrame(frame);window.Q4HOME=function(){return{ok:ok,at:at,q:Q,part:part}};
})();
