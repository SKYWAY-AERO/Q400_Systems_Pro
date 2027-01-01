/* Home page of Q400 Systems Pro: a Q400 made of light, from night into daylight. Developed by Samson T. */
(function(){
var LITE=document.documentElement.classList.contains('lite'),moved=0,tries=0,fps=0;var $=function(s){return document.querySelector(s)},calm=matchMedia('(prefers-reduced-motion: reduce)').matches,body=document.body,sky=$('.sky'),stick=$('.stick'),scenes=[].slice.call(document.querySelectorAll('.scene')),pad=$('.dawn .pad'),deck=$('.deck'),belt=$('.belt'),cards=[].slice.call(document.querySelectorAll('.card')),line=$('.line ol'),steps=[].slice.call(line.children),words=[],down=$('.down');
var cl=function(v,a,b){return v<a?a:v>b?b:v},sm=function(v){v=cl(v,0,1);return v*v*(3-2*v)};
var q=$('.say2 p');q.textContent.trim().split(/\s+/).forEach(function(w,i){if(!i)q.textContent='';var s=document.createElement('span');s.textContent=w;q.append(s,' ');words.push(s)});
var at=0,H=innerHeight,beltW=0,drift=0,last=0;
var dirty=true,cardH=0,near=function(r){return r.top<H*1.3&&r.bottom>-H*.3},dawn=$('.dawn'),lw=-1;
var ask=false;function light(){ask=dirty=false;H=innerHeight;var p=pad.getBoundingClientRect(),v=dawn.getBoundingClientRect();body.classList.toggle('over',p.top<78&&p.bottom>0);body.classList.toggle('dark',v.bottom>H*.4);if(!line.done){var l=line.getBoundingClientRect();if(l.top<H*.8){line.done=1;line.style.setProperty('--done',1);steps.forEach(function(s){s.classList.add('on')})}}}
function scroll(){if(LITE)return light();dirty=false;H=innerHeight;var r=sky.getBoundingClientRect(),p=pad.getBoundingClientRect(),v=dawn.getBoundingClientRect(),z=q.getBoundingClientRect(),d=deck.getBoundingClientRect(),l=line.getBoundingClientRect();if(!cardH)cardH=cards[0].offsetHeight;at=cl(-r.top/(r.height-H),0,1)*3;
 if(near(r)){scenes.forEach(function(e,i){var d=at-i,o=i===3?sm((d+.32)/.24):sm(1-(Math.abs(d)-.12)/.2);if(o<.01&&e._o<.01)return;e._o=o;e.style.opacity=o;e.style.visibility=o<.01?'hidden':'visible';if(i<3&&!calm)e.style.translate='0 '+(-d*90).toFixed(1)+'px'});down.style.opacity=cl(1-at*5,0,.8)}
 if(near(v)){var k=cl((H*1.05-p.top)/(H*.95),0,1);pad.style.setProperty('--tilt',calm?'0deg':(36*(1-k)).toFixed(2)+'deg');pad.style.setProperty('--grow',calm?1:(.84+.16*k).toFixed(3))}
 body.classList.toggle('over',p.top<86&&p.bottom>0);body.classList.toggle('dark',v.bottom>H*.55);
 var n=Math.ceil(cl((H*.88-z.top)/(H*.5+z.height*.4),0,1)*words.length);if(n!==lw){lw=n;words.forEach(function(w,i){w.classList.toggle('on',i<n)})}
 deck.near=d.top<H&&d.bottom>0;
 if(near(d)||!cards.set){cards.set=1;var f=cl((H*.55-d.top)/(d.height-H*.6),0,1)*cards.length;cards.forEach(function(c,i){var u=calm?(f>i?1:0):sm((f-i)/.8),deep=cl(f-i-1,0,3),rot=[-5,4,-3,6,-4,2][i%6],t='translate3d(0,'+((1-u)*(H*.5+cardH*.75)-deep*9).toFixed(1)+'px,0) rotate('+(rot+(1-u)*14).toFixed(2)+'deg) scale('+(1-deep*.035).toFixed(3)+')';if(t!==c._t){c._t=t;c.style.transform=t}})}
 if(near(l)){var m=cl((H*.82-l.top)/(H*.42),0,1);line.style.setProperty('--done',m.toFixed(3));steps.forEach(function(s,i){s.classList.toggle('on',m>=i/3+.02)})}}
addEventListener('scroll',function(){if(LITE){moved=performance.now();if(!ask){ask=true;requestAnimationFrame(light)}return}dirty=true},{passive:true});addEventListener('resize',function(){beltW=0;cardH=0;dirty=true;if(LITE)light()});addEventListener('load',function(){LITE?light():dirty=true});
/* light points */
var g,cv,P,U,n=0,ok=false,seen=true,ptr=[9,9],ptrTo=[9,9],shapes=[],wide=1,T0=performance.now(),Pq;
var VS='attribute vec3 a,an,b,bn;attribute vec3 h;uniform mat3 ra,rb;uniform vec4 oa,ob;uniform float t,tm,px,asp,arc,sp;uniform vec2 ptr;varying vec4 c;'+
'void main(){float k=clamp(t*1.7-h.x*.7,0.,1.);k=k*k*(3.-2.*k);vec3 A=ra*a*oa.w+oa.xyz,B=rb*b*ob.w+ob.xyz,p=mix(A,B,k);float u=sin(3.14159*k);vec3 d=normalize(h-.5+.0001);'+
'float w=tm*.35+h.y*6.28;p+=d*u*(.35+h.z*1.15)+vec3(sin(w+p.y*3.),cos(w*.9+p.x*3.),sin(w*1.1))*u*.16;p+=d*.0035*sin(tm*1.4+h.z*50.);p=mix(p,(h-.5)*vec3(7.,4.6,4.),sp);'+
'float z=3.5-p.z;vec2 s=p.xy*3.1/z;vec2 q=s-ptr;float r=length(q);s+=q/(r+.001)*smoothstep(.34,0.,r)*.10*(1.-sp);gl_Position=vec4(s.x/asp,s.y,0.,1.);'+
'vec3 N=normalize(mix(ra*an,rb*bn,k)+.0001);float f=mix(smoothstep(-.12,.35,N.z),.75,max(u,sp));float e=mix(f,1.,arc*k);'+
'float L=max(dot(N,normalize(vec3(-.7,.45,.5))),0.),R=max(dot(N,normalize(vec3(.85,-.15,.45))),0.),W=max(dot(N,normalize(vec3(.1,.9,.55))),0.);'+
'vec3 C=vec3(.10,.38,1.)*(.35+1.1*L)+vec3(1.,.62,.18)*pow(R,1.3)*1.25+vec3(.75,.87,1.)*pow(W,2.)*1.0;vec3 G=mix(vec3(.22,.5,1.),h.z>.62?vec3(1.,.72,.32):vec3(.9,.95,1.),step(.45,h.y));C=mix(C,G,max(u*.75,max(sp,arc*k)));'+
'gl_PointSize=px*(.75+h.z*1.5)*mix(1.,1.5,sp*h.y)*3.5/z;c=vec4(C,e*mix(.92,.55,sp)*smoothstep(.2,1.,z));}';
var FS='precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.18,d)*c.a;gl_FragColor=vec4(c.rgb*a,a*.6);}';
var VQ='attribute vec2 v;varying vec2 u;void main(){u=v;gl_Position=vec4(v,0.,1.);}';
/* the horizon: a thin bright rim, blue air above it, warm where the sun is coming up */
var FQ='precision highp float;varying vec2 u;uniform float asp,k,tm,top,rad;void main(){vec2 p=vec2(u.x*asp,u.y);float d=length(p-vec2(0.,top-rad))-rad;float s=exp(-p.x*p.x*(1.6/(asp*asp)*3.));float o=max(d,0.),i=max(-d,0.);vec3 c=vec3(.004,.027,.086);'+
'if(k<.002){c+=vec3(.012,.06,.2)*exp(-length(p-vec2(asp*.35,.05))*1.3);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;gl_FragColor=vec4(c,1.);return;}c+=vec3(.05,.28,.95)*exp(-o*3.4)*(.2+.8*s)*(1.-.72*s*s)*step(0.,d)*k;c+=mix(vec3(.35,.7,1.),vec3(1.,.74,.36),s*s)*exp(-o*13.)*(.15+.95*s)*step(0.,d)*k;c+=vec3(1.,.42,.08)*exp(-o*5.)*s*s*s*1.5*step(0.,d)*k;c+=mix(vec3(.8,.9,1.),vec3(1.,.9,.72),s)*exp(-abs(d)*(80.-46.*s))*(.18+1.1*s*s)*k;'+
'c+=(vec3(.02,.16,.62)*exp(-i*2.6)+vec3(1.,.4,.08)*exp(-i*5.)*s*s*.75)*step(d,0.)*k;c+=vec3(.012,.06,.2)*(1.-k)*exp(-length(p-vec2(asp*.35,.05))*1.3);float gr=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(gr-.5)/160.,1.);}';
function prog(v,f){var p=g.createProgram();[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]].forEach(function(x){var s=g.createShader(x[0]);g.shaderSource(s,x[1]);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(s));g.attachShader(p,s)});g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error('link');var U={},i,k=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(i=0;i<k;i++){var m=g.getActiveUniform(p,i).name;U[m]=g.getUniformLocation(p,m)}return{p:p,u:U}}
function buf(d){var b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,d,g.STATIC_DRAW);return b}
function open_(s){var r=atob(s),l=r.length,u=new Uint8Array(l),i;for(i=0;i<l;i++)u[i]=r.charCodeAt(i);var v=new DataView(u.buffer),k=l/9,o=new Float32Array(k*6);for(i=0;i<k;i++){for(var j=0;j<3;j++){o[i*6+j]=v.getInt16(i*9+j*2,true)/32767;o[i*6+3+j]=v.getInt8(i*9+6+j)/127}}return o}
/* where each shape stands: turn, tilt, size, left/right, up/down. Wide screens / upright screens */
var POSE=[{y:-1.0,x:.2,s:1.4,w:[.58,-.03],u:[0,.44],us:.84,sway:.24},{y:1.2,x:.16,s:1.06,w:[-.78,.02],u:[0,.42],us:.54,sway:.2},{y:.42,x:.05,s:1.02,w:[.74,0],u:[0,.44],us:.74,roll:1}];
function mat(y,x,z){var a=Math.cos(y),b=Math.sin(y),c=Math.cos(x),d=Math.sin(x),e=Math.cos(z),f=Math.sin(z);/* column order: Rx*Ry*Rz */
 var Y=[[a,0,b],[0,1,0],[-b,0,a]],X=[[1,0,0],[0,c,-d],[0,d,c]],Z=[[e,-f,0],[f,e,0],[0,0,1]];function M(A,B){return A.map(function(r){return[0,1,2].map(function(j){return r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]})})}var m=M(X,M(Y,Z));return[m[0][0],m[1][0],m[2][0],m[0][1],m[1][1],m[2][1],m[0][2],m[1][2],m[2][2]]}
var I3=[1,0,0,0,1,0,0,0,1],RAD=1.9,TOP=-.2;
function size(){if(!cv||!g)return;var w=stick.clientWidth,h=LITE?cv.clientHeight:stick.clientHeight,d=Math.min(devicePixelRatio||1,LITE?Math.min(Q,1.25):Q);cv.width=Math.round(w*d);cv.height=Math.round(h*d);wide=w/h;g.viewport(0,0,cv.width,cv.height);TOP=wide>1?-.12:-.02;RAD=wide>1?1.45*wide:2.1;arc()}
var Q=1.5,slow=0,cnt=0;function pace(ms){if(ms<4||ms>250)return;cnt++;slow+=ms;if(cnt<24)return;var a=slow/cnt;cnt=slow=0;if(a>23&&Q>.7){Q=Math.max(.7,Q*.78);size()}}
var arcBuf;function arc(){var o=new Float32Array(n*6),i;for(i=0;i<n;i++){var f=(Math.random()+Math.random()-1),th=f*Math.min(1.3,wide*1.15/RAD),q=Math.pow(Math.random(),3)*.22,r=RAD+q;/* same picture plane as the glow: undo the 3.1/3.5 lens */var x=Math.sin(th)*r,y=Math.cos(th)*r-RAD+TOP;o[i*6]=x*3.5/3.1;o[i*6+1]=y*3.5/3.1;o[i*6+2]=0;o[i*6+5]=1}if(arcBuf){g.bindBuffer(g.ARRAY_BUFFER,arcBuf);g.bufferData(g.ARRAY_BUFFER,o,g.STATIC_DRAW)}else arcBuf=buf(o);shapes[3]=arcBuf}
function bind(b,l,m){g.bindBuffer(g.ARRAY_BUFFER,b);var x=g.getAttribLocation(P.p,l),y=g.getAttribLocation(P.p,m);g.enableVertexAttribArray(x);g.vertexAttribPointer(x,3,g.FLOAT,false,24,0);g.enableVertexAttribArray(y);g.vertexAttribPointer(y,3,g.FLOAT,false,24,12)}
function pose(i,tm){if(i===3)return{m:I3,o:[0,0,0,1]};var p=POSE[i],port=wide<1,s=port?(LITE?Math.min(1.15,wide*1.36):p.us*Math.min(1,wide/.5)):p.s*Math.min(1,wide/1.45),o=port?p.u:p.w,m=calm?0:tm;return{m:mat(p.y+Math.sin(m*.22)*(p.sway||0),p.x+Math.sin(m*.31)*.04,p.roll?-m*.5:0),o:[port?o[0]:o[0]*wide/1.6,o[1],0,s]}}
var hb,sb,start=0,show=0;
function frame(ts){if(LITE&&!ok)return;requestAnimationFrame(frame);if(LITE){if(!seen||document.hidden||ts-moved<220){last=0;return}if(ts-fps<30)return;if(last&&fps){tries++;if(ts-last>75&&++heavy>20){ok=false;stick.classList.remove('gl');cv.remove();return}}fps=ts}else if(dirty)scroll();if(!LITE&&ok&&seen&&last)pace(ts-last);var dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(!LITE&&deck.near){if(!beltW)beltW=belt.scrollWidth/2;if(!calm)drift+=dt*70;var x=-((drift+scrollY*.55)%beltW);belt.style.transform='translate3d('+x.toFixed(1)+'px,-50%,0)'}
 if(!ok||!seen||document.hidden)return;var tm=(ts-T0)/1000;if(!start)start=ts;var intro=1;
 ptr[0]+=(ptrTo[0]-ptr[0])*.12;ptr[1]+=(ptrTo[1]-ptr[1])*.12;show+=(Math.min(at,full?9:.2)-show)*(calm?1:1-Math.pow(.0015,dt));
 var i=Math.min(2,Math.floor(show)),t=cl((show-i-.22)/.56,0,1),dawn=sm((show-2.45)/.5),A=pose(i,tm),B=pose(i+1,tm);
 g.disable(g.BLEND);g.useProgram(Pq.p);g.bindBuffer(g.ARRAY_BUFFER,Pq.b);var v=g.getAttribLocation(Pq.p,'v');for(var j=0;j<6;j++)g.disableVertexAttribArray(j);g.enableVertexAttribArray(v);g.vertexAttribPointer(v,2,g.FLOAT,false,0,0);g.uniform1f(Pq.u.asp,wide);g.uniform1f(Pq.u.k,dawn);g.uniform1f(Pq.u.top,TOP);g.uniform1f(Pq.u.rad,RAD);g.drawArrays(g.TRIANGLES,0,3);
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.useProgram(P.p);U=P.u;for(j=0;j<6;j++)g.disableVertexAttribArray(j);
 bind(shapes[i],'a','an');bind(shapes[i+1],'b','bn');g.bindBuffer(g.ARRAY_BUFFER,hb);var h=g.getAttribLocation(P.p,'h');g.enableVertexAttribArray(h);g.vertexAttribPointer(h,3,g.FLOAT,false,0,0);
 g.uniformMatrix3fv(U.ra,false,A.m);g.uniformMatrix3fv(U.rb,false,B.m);g.uniform4fv(U.oa,A.o);g.uniform4fv(U.ob,B.o);g.uniform1f(U.t,t);g.uniform1f(U.tm,calm?0:tm);g.uniform1f(U.px,cv.height/900*(wide<1?2.3:2.85));g.uniform1f(U.asp,wide);g.uniform1f(U.arc,i===2?1:0);g.uniform2fv(U.ptr,ptr);
 g.uniform1f(U.sp,1-intro);g.drawArrays(g.POINTS,0,n);
 g.uniform1f(U.sp,1);g.uniform1f(U.t,0);g.drawArrays(g.POINTS,0,700)}
var heavy=0,full=false,D1=false;function get(f){var k=0;(function go(){var e=document.createElement('script');e.async=true;e.src=f+(k?'?t='+k:'');e.onerror=function(){e.remove();if(++k<8)setTimeout(go,900*k)};document.head.append(e)})()}
window.Q4GOT=function(){try{if(window.Q4PTS&&!D1){D1=true;begin()}if(D1&&g&&window.Q4PTS2&&!full){['engine','prop'].forEach(function(k,i){shapes[i+1]=buf(open_(Q4PTS2[k]))});Q4PTS2={};full=true}}catch(e){console.warn(e)}};
function begin(){cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');g=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!g)throw new Error('no 3D');
 P=prog(VS,FS);Pq=prog(VQ,FQ);Pq.b=buf(new Float32Array([-1,-1,3,-1,-1,3]));var o=open_(Q4PTS.craft);n=o.length/6;shapes[0]=shapes[1]=shapes[2]=buf(o);Q4PTS={};var h=new Float32Array(n*3);for(var i=0;i<n*3;i++)h[i]=Math.random();hb=buf(h);
 stick.insertBefore(cv,stick.querySelector('.scene'));size();new ResizeObserver(size).observe(stick);new IntersectionObserver(function(e){seen=e[0].isIntersecting}).observe(LITE?scenes[0]:stick);cv.addEventListener('webglcontextlost',function(e){e.preventDefault();ok=false;stick.classList.remove('gl')});
 stick.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;ptrTo=[(e.clientX/stick.clientWidth*2-1)*wide,1-e.clientY/stick.clientHeight*2]});stick.addEventListener('pointerleave',function(){ptrTo=[9,9]});ok=true;stick.classList.add('gl');if(LITE)requestAnimationFrame(frame);else get('shapes2.js')}
(function(){var k=navigator.connection||{},thin=k.saveData||/2g|3g/.test(k.effectiveType||'')||(k.downlink&&k.downlink<1.2)||(navigator.deviceMemory&&navigator.deviceMemory<3);if(LITE&&(thin||calm))return;var go=function(){LITE?setTimeout(function(){get('shapes.js')},window.Q4WAIT||4000):get('shapes.js')};document.readyState==='complete'?go():addEventListener('load',go)})();
scroll();if(!LITE)requestAnimationFrame(frame);window.Q4HOME=function(){return{ok:ok,at:at,show:show}};
})();
