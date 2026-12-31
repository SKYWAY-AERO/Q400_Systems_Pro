/* Real 3D: detailed Q400 exterior, x-ray structure and system parts, built in code. Developed by Samson T.
   Metres. x = left (+), y = up, z = forward (+). Profile measured from the app's model and set to AOM proportions. */
window.Q4R=(function(){
const T=()=>window.THREE,PI=Math.PI,GY=-1.61;
const url=(p,m)=>window.Q4EMB&&Q4EMB.bin?Q4EMB.bin(p,m):p;
const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),S=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/* monotone cubic through a table sorted by falling key */
function tab(rows){const n=rows.length,k=rows[0].length-1,X=rows.map(r=>-r[0]),M=[];
 for(let c=1;c<=k;c++){const y=rows.map(r=>r[c]),d=[],m=[];for(let i=0;i<n-1;i++)d.push((y[i+1]-y[i])/(X[i+1]-X[i]));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2/(1/d[i-1]+1/d[i]);M.push({y,m})}
 return z=>{const x=cl(-z,X[0],X[n-1]);let i=0;while(i<n-2&&x>X[i+1])i++;const h=X[i+1]-X[i],t=(x-X[i])/h,t2=t*t,t3=t2*t;return M.map(({y,m})=>(2*t3-3*t2+1)*y[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*y[i+1]+(t3-t2)*h*m[i+1])}}
/* ---------- geometry helpers ---------- */
function G(p,uv,ix){const g=new(T().BufferGeometry)(),B=T().Float32BufferAttribute;g.setAttribute('position',new B(p,3));g.setAttribute('uv',new B(uv,2));g.setIndex(ix);g.computeVertexNormals();return soft(g)}
function soft(g,c=.35){const p=g.attributes.position.array,n=g.attributes.normal.array,m=new Map();for(let i=0;i<p.length;i+=3){const k=(Math.round(p[i]*2e3)+6e4)*2.5e10+(Math.round(p[i+1]*2e3)+6e4)*2e5+Math.round(p[i+2]*2e3)+6e4,q=m.get(k);q?q.push(i):m.set(k,[i])}
 const o=n.slice();for(const v of m.values())if(v.length>1)for(const a of v){let x=0,y=0,z=0;for(const b of v)if(n[a]*n[b]+n[a+1]*n[b+1]+n[a+2]*n[b+2]>c){x+=n[b];y+=n[b+1];z+=n[b+2]}const l=Math.hypot(x,y,z)||1;o[a]=x/l;o[a+1]=y/l;o[a+2]=z/l}g.attributes.normal.array.set(o);return g}
function grid(nu,nv,f,flip){const p=[],uv=[],ix=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const r=f(i/(nu-1),j/(nv-1),i,j);p.push(r[0],r[1],r[2]);uv.push(r[3]||0,r[4]||0)}
 for(let i=0;i<nu-1;i++)for(let j=0;j<nv-1;j++){const a=i*nv+j,b=a+1,c=a+nv,d=c+1;flip?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}return G(p,uv,ix)}
function merge(gs){let v=0,q=0;gs=gs.filter(Boolean).map(g=>{if(!g.index){const n=g.attributes.position.count;g.setIndex([...Array(n).keys()])}v+=g.attributes.position.count;q+=g.index.count;return g});
 const p=new Float32Array(v*3),n=new Float32Array(v*3),u=new Float32Array(v*2),ix=new Uint32Array(q);let a=0,b=0;for(const g of gs){p.set(g.attributes.position.array,a*3);n.set(g.attributes.normal.array,a*3);if(g.attributes.uv)u.set(g.attributes.uv.array,a*2);const I=g.index.array;for(let i=0;i<I.length;i++)ix[b+i]=I[i]+a;a+=g.attributes.position.count;b+=I.length}
 const g=new(T().BufferGeometry)(),A=T().BufferAttribute;g.setAttribute('position',new A(p,3));g.setAttribute('normal',new A(n,3));g.setAttribute('uv',new A(u,2));g.setIndex(new A(ix,1));return g}
function mir(g){const h=g.clone(),p=h.attributes.position.array,n=h.attributes.normal.array,I=h.index.array;for(let i=0;i<p.length;i+=3){p[i]*=-1;n[i]*=-1}for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}return h}
/* make a closed shape face outward */
function ori(g){const p=g.attributes.position.array,I=g.index.array;let v=0;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;v+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c])}
 if(v<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}const n=g.attributes.normal.array;for(let i=0;i<n.length;i++)n[i]*=-1}return g}
const ctr=(g,x,y,z)=>{const h=g;h.translate(-x,-y,-z);ori(h);h.translate(x,y,z);return h};
const both=g=>merge([g,mir(g)]);
const V=(x,y,z)=>new(T().Vector3)(x,y,z);
function put(g,p,r,s){const m=new(T().Matrix4)();m.compose(V(...(p||[0,0,0])),new(T().Quaternion)().setFromEuler(new(T().Euler)(...(r||[0,0,0]))),Array.isArray(s)?V(...s):V(s||1,s||1,s||1));g.applyMatrix4(m);return g}
function rod(a,b,r,r2,n=14,open){const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new(T().CylinderGeometry)(r2==null?r:r2,r,d.length(),n,1,!!open);g.applyMatrix4(new(T().Matrix4)().makeRotationFromQuaternion(new(T().Quaternion)().setFromUnitVectors(V(0,1,0),d.clone().normalize())));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);return g}
/* lathe profile [[r,h]...] about an axis */
function lat(pr,ax,p,n=32){const g=new(T().LatheGeometry)(pr.map(q=>new(T().Vector2)(q[0],q[1])),n);if(ax==='x')g.rotateZ(-PI/2);if(ax==='z')g.rotateX(PI/2);if(p)g.translate(...p);g.computeVertexNormals();return p?ctr(soft(g,.6),...p):ori(soft(g,.6))}
/* box with rounded edges */
function rbox(w,h,d,r=.02,p,rot){const s=2,g=new(T().BoxGeometry)(w,h,d,s+4,s+4,s+4),q=g.attributes.position.array,n=g.attributes.normal.array;r=Math.min(r,w/2,h/2,d/2);const sn=(x,l)=>{const a=Math.abs(x)/l;return Math.sign(x)*(a>.65?l:a>.3?l-r:l*a)};
 for(let i=0;i<q.length;i+=3){const x=sn(q[i],w/2),y=sn(q[i+1],h/2),z=sn(q[i+2],d/2),cx=cl(x,-w/2+r,w/2-r),cy=cl(y,-h/2+r,h/2-r),cz=cl(z,-d/2+r,d/2-r);let a=x-cx,b=y-cy,c=z-cz;const l=Math.hypot(a,b,c);if(l>1e-6){a/=l;b/=l;c/=l;q[i]=cx+a*r;q[i+1]=cy+b*r;q[i+2]=cz+c*r;n[i]=a;n[i+1]=b;n[i+2]=c}else{q[i]=x;q[i+1]=y;q[i+2]=z}}
 return put(g,p,rot)}
/* ---------- fuselage ---------- */
const NT0=9.07,FT=[[9.07, -0.1, -0.1, 0, -0.1], [8.95, 0.13, -0.245, 0.27, -0.08], [8.74, 0.43, -0.375, 0.55, -0.03], [8.47, 0.625, -0.42, 0.70, 0.02], [8.05, 0.885, -0.47, 0.85, 0.12], [7.71, 1.055, -0.505, 0.965, 0.2], [7.41, 1.185, -0.535, 1.045, 0.28], [7.21, 1.31, -0.547, 1.095, 0.34], [6.97, 1.49, -0.558, 1.15, 0.41], [6.62, 1.76, -0.57, 1.215, 0.5], [6.22, 1.975, -0.577, 1.28, 0.6], [5.77, 2.075, -0.581, 1.33, 0.68], [5.27, 2.108, -0.583, 1.36, 0.74], [4.67, 2.11, -0.583, 1.367, 0.758], [-11.6, 2.11, -0.583, 1.367, 0.758], [-13, 2.11, -0.545, 1.345, 0.77], [-14, 2.108, -0.46, 1.3, 0.8], [-15, 2.105, -0.325, 1.225, 0.86], [-16, 2.1, -0.16, 1.13, 0.94], [-17, 2.09, 0.09, 1.0, 1.07], [-18.2, 2.07, 0.41, 0.84, 1.22], [-19.5, 2.03, 0.69, 0.67, 1.35], [-21.1, 1.96, 1.08, 0.44, 1.51], [-22, 1.89, 1.33, 0.28, 1.6], [-22.3, 1.84, 1.44, 0.2, 1.63], [-22.42, 1.78, 1.53, 0.12, 1.65], [-22.46, 1.66, 1.65, 0.004, 1.655]];
let fus;const hump=z=>.43*S(-1.9,-4.5,z)*S(-11.6,-8.0,z);
function F0(z,a){fus=fus||tab(FT);let[t,b,w,c]=fus(Math.min(z,8.74));if(z>8.74){const u=cl((z-8.74)/(NT0-8.74),0,1),g=Math.sqrt(1-u)*(1+.07*u);t=-.10+(t+.10)*g;b=-.10+(b+.10)*g;w*=g;c=lerp(c,-.10,u)}
 const s=Math.sin(a),k=Math.cos(a);let x=w*s,y=c+(k>0?t-c:c-b)*k;if(k>0)y+=hump(z)*1.17*S(1.31,.93,Math.abs(x));return[x,y,z,c]}
/* flat flight-deck panes: the skin is really flattened where each pane sits */
let PN=null;function panes(){if(PN)return PN;PN=[];const ay=(z,y)=>{let a=0,b=PI;for(let i=0;i<30;i++){const m=(a+b)/2;F0(z,m)[1]>y?a=m:b=m}return(a+b)/2},ax=(z,x)=>{let a=0,b=1.2;for(let i=0;i<30;i++){const m=(a+b)/2;F0(z,m)[0]<x?a=m:b=m}return(a+b)/2};
 for(const c of[[[7.25,ax(7.25,.045)],[6.66,ax(6.66,.045)],[6.17,ay(6.17,1.665)],[6.55,ay(6.55,1.245)]],[[6.46,ay(6.46,1.235)],[6.08,ay(6.08,1.665)],[5.58,ay(5.58,1.655)],[5.36,ay(5.36,1.235)]]]){const q=c.map(e=>F0(...e).slice(0,3)),u=[0,1,2].map(i=>q[2][i]-q[0][i]),v=[0,1,2].map(i=>q[3][i]-q[1][i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n),m=[0,1,2].map(i=>(q[0][i]+q[1][i]+q[2][i]+q[3][i])/4),sg=n[0]*m[0]+n[1]*(m[1]-.6)<0?-1:1;n=n.map(e=>e/l*sg);const d=n[0]*m[0]+n[1]*m[1]+n[2]*m[2]-.012;
  const on=q.map(e=>{const h=d-(n[0]*e[0]+n[1]*e[1]+n[2]*e[2]);return e.map((x,i)=>x+n[i]*h)});let A=0;for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4];A+=a[0]*b[1]-b[0]*a[1]}PN.push({c,n,d,on,w:Math.sign(A)})}return PN}
function F(z,a){const p=F0(z,a);if(z<5.1||z>7.55)return[p[0],p[1],p[2]];const s=a<0?-1:1,A=Math.abs(a);if(A>1.6||A>PI)return[p[0],p[1],p[2]];let x=p[0]*s,y=p[1];
 for(const P of panes()){let o=-9;for(let i=0;i<4;i++){const e=P.c[i],f=P.c[(i+1)%4],k=1.25,dx=f[0]-e[0],dy=(f[1]-e[1])*k,l=Math.hypot(dx,dy);o=Math.max(o,-P.w*(dx*(A-e[1])*k-dy*(z-e[0]))/l)}
  const w=S(.20,.085,o);if(w<=0)continue;const c=p[3]-.2,vx=x,vy=y-c,den=P.n[0]*vx+P.n[1]*vy,t=(P.d-.026-P.n[1]*c-P.n[2]*z)/den;if(den>0&&t<1&&t>.7){x=lerp(x,vx*t,w);y=lerp(y,c+vy*t,w)}}
 return[x*s,y,z]}
/* flat rounded pane; g grows it, o lifts it off the skin */
function pane(P,g,o,k=.05){const m=[0,1,2].map(i=>P.on.reduce((q,e)=>q+e[i],0)/4),N=P.on.length,E=[];for(let i=0;i<N;i++){const a=P.on[(i+N-1)%N],b=P.on[i],c=P.on[(i+1)%N],u=b.map((x,j)=>x-a[j]),v=b.map((x,j)=>x-c[j]),lu=Math.hypot(...u),lv=Math.hypot(...v);const cs=(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/lu/lv,sn=Math.sqrt(1-cs*cs);E.push(b.map((x,j)=>x+(u[j]/lu+v[j]/lv)*g/sn+P.n[j]*o))}
 return grid(21,21,(u,v)=>{const a=u*2-1,b=v*2-1,A=(a*Math.sqrt(1-k*b**10)+1)/2,B=(b*Math.sqrt(1-k*a**10)+1)/2;return[...[0,1,2].map(i=>lerp(lerp(E[0][i],E[1][i],A),lerp(E[3][i],E[2][i],A),B)),A,B]},true)}
function Fn(z,a,off){const e=.01,p=F(z,a),A=F(z+e,a),B=F(z-e,a),C=F(z,a+e),D=F(z,a-e);const u=[A[0]-B[0],A[1]-B[1],A[2]-B[2]],v=[C[0]-D[0],C[1]-D[1],C[2]-D[2]];let n=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];const l=Math.hypot(...n)||1,q=n[0]*p[0]+n[1]*(p[1]-.76)<0?-1:1;return[p[0]+n[0]/l*off*q,p[1]+n[1]/l*off*q,p[2]+n[2]/l*off*q]}
/* patch on the skin between 4 corners [z,angle]; k rounds the corners */
function patch(c,off,k=.18,n=9,m=9){return grid(n,m,(u,v)=>{let a=u*2-1,b=v*2-1;const A=a*Math.sqrt(1-k*b*b*b*b),B=b*Math.sqrt(1-k*a*a*a*a);a=(A+1)/2;b=(B+1)/2;const z=lerp(lerp(c[0][0],c[1][0],a),lerp(c[3][0],c[2][0],a),b),g=lerp(lerp(c[0][1],c[1][1],a),lerp(c[3][1],c[2][1],a),b),p=Fn(z,g,off);return[...p,a,b]},true)}
const rect=(z,a,dz,da)=>[[z+dz,a-da],[z-dz,a-da],[z-dz,a+da],[z+dz,a+da]];
const angY=(z,y)=>{let a=0,b=PI;for(let i=0;i<30;i++){const m=(a+b)/2;F(z,m)[1]>y?a=m:b=m}return(a+b)/2};
/* outline strip around a rounded patch */
function outline(c,w,off,k=.12,n=15){const pts=[];const P=(a,b)=>{const A=a*Math.sqrt(1-k*b**4),B=b*Math.sqrt(1-k*a**4);return[A,B]};for(let s=0;s<4;s++)for(let i=0;i<n;i++){const t=i/n*2-1;pts.push(P(...[[t,-1],[1,t],[-t,1],[-1,-t]][s]))}pts.push(pts[0]);
 const L1=Math.abs(c[0][0]-c[1][0])/2,L2=Math.abs(c[0][1]-c[3][1])/2*1.42;return grid(pts.length,2,(u,v,i,j)=>{const[a,b]=pts[i],q=j?1:-1,x=(a*(1+q*w/L1/2)+1)/2,y=(b*(1+q*w/L2/2)+1)/2;const z=lerp(lerp(c[0][0],c[1][0],x),lerp(c[3][0],c[2][0],x),y),g=lerp(lerp(c[0][1],c[1][1],x),lerp(c[3][1],c[2][1],x),y);return[...Fn(z,g,off),u,v]})}
/* ---------- aerofoil surfaces ---------- */
const yt=(f,t)=>5*t*(.2969*Math.sqrt(f)-.126*f-.3516*f*f+.2843*f**3-.1036*f**4);
/* sec(s) -> {o:[x,y,z] leading edge, c chord, t thickness, m camber, up:[..]} ; chord runs aft (-z) */
function foil(q,f,side,off=0){const c=q.c,m=q.m||0,cam=m*4*f*(1-f)*c,y=side*yt(f,q.t)*c+cam;let ny=side,nz=0;if(off){const e=.004,f0=Math.max(1e-5,f-e),f1=f+e,dy=side*(yt(f1,q.t)-yt(f0,q.t))*c,dz=-(f1-f0)*c,l=Math.hypot(dy,dz);ny=side*Math.abs(dz)/l;nz=side*dy/l*1;if(nz<0&&f<.25)nz=-nz;nz=f<.25?Math.abs(dy)/l:nz}const h=y+off*ny,z=-f*c+off*nz;return q.v?[q.o[0]+h,q.o[1],q.o[2]+z]:[q.o[0],q.o[1]+h,q.o[2]+z]}
function surf3(sec,s0,s1,f0,f1,{n=10,m=16,uv,off=0,tilt=0,cap=true,nose=.5,flip=false}={}){const pr=[];const cs=i=>f0===0?(1-Math.cos(PI/2*i/m)):i/m; /* dense at the nose */
 for(let i=m;i>=0;i--)pr.push([lerp(f0,f1,cs(i)),1]);if(f0>0){for(let i=1;i<6;i++)pr.push([f0,1-i/3,i])}for(let i=0;i<=m;i++)pr.push([lerp(f0,f1,cs(i)),-1]);pr.push(pr[0]);
 const at=(s,j)=>{const q=sec(s),e=pr[j];let p;if(e.length===3){const a=foil(q,f0,1),b=foil(q,f0,-1),w=e[2]/6,h=(a[q.v?0:1]-b[q.v?0:1]);p=q.v?[lerp(a[0],b[0],(1-Math.cos(w*PI))/2),a[1],a[2]+Math.sin(w*PI)*h*nose]:[a[0],lerp(a[1],b[1],(1-Math.cos(w*PI))/2),a[2]+Math.sin(w*PI)*h*nose]}else p=foil(q,e[0],e[1],off);
  if(tilt){const h=foil(q,f0,-1),dy=p[1]-h[1],dz=p[2]-h[2],c=Math.cos(tilt),d=Math.sin(tilt);p=[p[0],h[1]+dy*c+dz*d,h[2]-dy*d+dz*c]}return p};
 const g=[grid(n,pr.length,(u,v,i,j)=>{const s=lerp(s0,s1,u),p=at(s,j);return[...p,...(uv?uv(p,pr[j][1],s):[u,v])]},flip)];
 if(cap)for(const[s,r]of[[s0,flip],[s1,!flip]]){const P=[],U=[],I=[];pr.forEach((e,j)=>{const p=at(s,j);P.push(...p);U.push(...(uv?uv(p,e[1],s):[0,0]))});const N=pr.length;for(let j=1;j<N-2;j++)r?I.push(0,j,j+1):I.push(0,j+1,j);g.push(G(P,U,I))}
 const M=merge(g),q=sec((s0+s1)/2);return ctr(M,q.o[0],q.o[1],q.o[2]-q.c*(f0+f1)/2)}
const WL=x=>x<4.6?-4.67:-4.67-(x-4.6)*.0826,WT=x=>x<4.6?-7.61:-7.61+(x-4.6)*.0844;
const wing=x=>{const k=cl((x-4.6)/9.6,0,1),tip=x>14.02?Math.sqrt(Math.max(.03,1-((x-14.02)/.2)**2)):1;return{o:[x,lerp(2.40,2.80,k),WL(x)-(1-tip)*.35],c:(WL(x)-WT(x))*(.62+.38*tip),t:lerp(.135,.105,k)*(.35+.65*tip),m:.018}};
const wuv=(p,s)=>[Math.abs(p[0])/14.4,1-((-4.5-p[2])/3.3*.5+(s<0?.5:0))];
const KY=y=>y<2.2?y:2.2+(y-2.2)*1.17; /* fin height matched to 8.34 m overall */
const FY0=2.0,FY1=6.36,fin=s=>{const k=(s-2.2)/4.16;return{v:1,o:[0,s,lerp(-18.12,-20.40,k)],c:lerp(3.93,2.93,k),t:lerp(.095,.095,k)}};
const stab=x=>{const k=x/4.62,tip=x>4.48?Math.sqrt(Math.max(.05,1-((x-4.48)/.15)**2)):1,l=lerp(-21.05,-21.85,k)-(1-tip)*.2;return{o:[x,6.44,l],c:l-lerp(-23.40,-23.33,k),t:.1*(.4+.6*tip)}};
/* ---------- nacelle ---------- */
const NT=[[-2.43,2.58,1.62,.485,1],[-2.62,2.63,1.59,.51,.95],[-2.95,2.68,1.56,.53,.90],[-3.35,2.72,1.52,.54,.85],[-3.6,2.735,1.40,.545,.78],[-3.95,2.755,1.14,.55,.66],[-4.35,2.775,.965,.55,.58],[-4.8,2.79,.875,.55,.54],[-5.6,2.82,.82,.55,.5],[-6.8,2.82,.78,.55,.48],[-7.6,2.80,.77,.545,.48],[-8.6,2.77,.80,.50,.5],[-9.2,2.76,.87,.41,.53],[-9.7,2.72,.96,.325,.57],[-10.1,2.68,1.06,.245,.6],[-10.3,2.66,1.13,.195,.62]];
let cutT;const cutY=z=>z>-8.86?9:(cutT=cutT||tab([[-8.86,2.775],[-8.89,2.69],[-8.96,2.52],[-9.07,2.35],[-9.24,2.20],[-9.5,2.06],[-9.85,1.90],[-10.3,1.69]]))(z)[0];
let nac;function N(z,a){nac=nac||tab(NT);const[t,b,w,q]=nac(z),s=Math.sin(a),k=Math.cos(a),c=Math.max(t-w,(t+b)/2),u=lerp(1,.66,S(-2.8,-6,z));return[4.6+w*Math.sign(s)*Math.abs(s)**(k<0?q:u),c+(k>0?t-c:c-b)*Math.sign(k)*Math.abs(k)**(k<0?lerp(1,.8,S(-2.6,-4,z)):lerp(1,.86,S(-2.8,-6,z))),z]}
/* point on the side of a nacelle at height y; sd +1 = left side of that engine */
function nAng(z,y){let a=0,b=PI;for(let i=0;i<34;i++){const m=(a+b)/2;N(z,m)[1]>y?a=m:b=m}return(a+b)/2}
function nPt(z,y,sd,o=0){const a=nAng(z,y),p=N(z,a),e=.02,q=N(z,Math.min(PI,a+e)),r=N(z,Math.max(0,a-e));let ny=-(q[0]-r[0]),nx=q[1]-r[1];const l=Math.hypot(nx,ny)||1;nx=-nx/l;ny=-ny/l;if(nx<0){nx=-nx;ny=-ny}return[4.6+sd*(p[0]-4.6+nx*o),p[1]+ny*o,z]}
/* oval with straight sides, for the air intake */
function race(a,w,h){const L=w-h,P=2*PI*h+4*L;let d=((a+PI)/(2*PI))*P;const q=PI*h/2;/* from the bottom centre, round by the left (-x) */
 if(d<L)return[-d,-h];d-=L;if(d<2*q){const t=d/h;return[-L-h*Math.sin(t),-h*Math.cos(t)]}d-=2*q;if(d<2*L)return[-L+d,h];d-=2*L;if(d<2*q){const t=d/h;return[L+h*Math.sin(t),h*Math.cos(t)]}d-=2*q;return[L-d,-h]}
const pair=g=>{const h=g.clone();h.translate(-9.2,0,0);return merge([g,h])};
/* ---------- materials ---------- */
let tx={},mats=null;
function tex(n){if(tx[n])return tx[n];const t=new(T().Texture)(),u=url('vendor-real-'+n+'.webp','image/webp');t.on=[];let k=0;/* tries again by itself on a weak line */const go=()=>new(T().ImageLoader)().load(u+(k&&!window.Q4EMB?'?t='+k:''),i=>{t.image=i;t.needsUpdate=true;t.on.forEach(f=>f())},undefined,()=>{if(++k<12)setTimeout(go,Math.min(8000,700*k))});go();t.encoding=/b$/.test(n)?T().LinearEncoding:T().sRGBEncoding;t.anisotropy=8;return tx[n]=t}
function M(){if(mats)return mats;const lin=m=>{if(!m.map)m.color.convertSRGBToLinear();m.emissive.convertSRGBToLinear();return m},P=o=>lin(new(T().MeshPhysicalMaterial)(Object.assign({roughness:.42,metalness:0,clearcoat:.7,clearcoatRoughness:.1},o))),D=o=>lin(new(T().MeshStandardMaterial)(o));
 return mats={fus:P({color:0xdadcdf,map:tex('fus'),bumpMap:tex('fusb'),bumpScale:.010}),wing:P({color:0xd4d8dc,map:tex('wing'),bumpMap:tex('wingb'),bumpScale:.005,roughness:.5,clearcoat:.35}),chin:P({color:0xdddfe1}),nac:P({color:0xdadcdf,map:tex('nac'),bumpMap:tex('nacb'),bumpScale:.009}),fin:P({map:tex('fin')}),dec:P({map:tex('title'),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),grey:P({color:0xd6dade,roughness:.5,clearcoat:.3}),sheet:P({color:0xdfe2e5,roughness:.5,clearcoat:.3}),spoil:P({color:0xcdd3d9,roughness:.5,clearcoat:.3}),navy:P({color:0x0e264e}),
  boot:D({color:0x26282b,roughness:.62}),seam:D({color:0x50565c,roughness:.9}),wfr:D({color:0x8d949b,roughness:.45,metalness:.35}),glass:P({color:0x0d1216,roughness:.05,metalness:.1,clearcoat:1,clearcoatRoughness:.03}),cab:P({color:0x2c3a45,roughness:.1,metalness:.2,clearcoat:1,clearcoatRoughness:.05}),frame:D({color:0x8f979f,roughness:.38,metalness:.75}),
  steel:D({color:0xb8bec5,roughness:.3,metalness:.9}),chrome:D({color:0xe8ecef,roughness:.08,metalness:1}),apu:D({color:0x9a8560,roughness:.34,metalness:.95,side:2}),burnt:D({color:0x4a3d34,roughness:.6,metalness:.75,side:2}),dark:D({color:0x08090a,roughness:1,side:2}),tyre:D({color:0x2b2c2d,roughness:.95}),hub:D({color:0xbfc4c6,roughness:.35,metalness:.6}),strut:P({color:0xa7afb1,roughness:.42,metalness:.12,clearcoat:.35,clearcoatRoughness:.3}),sheet2:P({color:0x949c9f,roughness:.5,metalness:.1,clearcoat:.2}),well:D({color:0xa3a294,roughness:.72}),brass:D({color:0xb58b45,roughness:.35,metalness:.9}),
  blade:P({color:0x24262a,roughness:.5,clearcoat:.35}),tip:P({color:0xe0a21c,roughness:.55,clearcoat:.2}),spin:P({color:0x1d1f22,roughness:.44,clearcoat:.28,clearcoatRoughness:.35}),fus2:P({color:0xf0f2f4}),lamp:P({color:0xe6cdb4,roughness:.08,metalness:.35,clearcoat:1}),
  red:D({color:0xc81f1a,emissive:0xb01008,emissiveIntensity:.5,roughness:.15}),green:D({color:0x12a04a,emissive:0x0a9040,emissiveIntensity:.5,roughness:.15}),lens:P({color:0xf5f8fa,emissive:0xffffff,emissiveIntensity:.35,roughness:.05})}}
const HOLES=[...Array(12).keys()].map(i=>2.72-.555*i).concat([-4.12,-4.92,-5.68],[...Array(12).keys()].map(i=>-6.36-.522*i));
/* ---------- main landing gear: yoke, shock strut, drag strut, stabilizer brace, torque links, wheels and brakes ---------- */
const flat=g=>{const h=g.index?g.toNonIndexed():g;h.computeVertexNormals();h.setIndex([...Array(h.attributes.position.count).keys()]);return h};
/* straight-sided casting between levels [y,width,depth,z offset,x offset], corners cut */
function cast(L,p,ch=.16){const n=L.length,Q=(l)=>{const w=l[1]/2,d=l[2]/2,c=Math.min(w,d)*2*ch;return[[w,d-c],[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c],[-w+c,-d],[w-c,-d],[w,-d+c]].map(q=>[q[0]+(l[4]||0),l[0],q[1]+(l[3]||0)])},R=L.map(Q);
 const g=merge([grid(n,9,(u,v,i,j)=>R[i][j%8]),grid(2,9,(u,v,i,j)=>i?R[0][j%8]:[L[0][4]||0,L[0][0],L[0][3]||0]),grid(2,9,(u,v,i,j)=>i?[L[n-1][4]||0,L[n-1][0],L[n-1][3]||0]:R[n-1][j%8])]);ori(g);const f=flat(g);return p?f.translate(...p):f}
/* cut-corner bar from a to b; w across the aircraft, d the other way */
function bar(a,b,w,d,w2,d2){const A=V(...a),B=V(...b),y=B.clone().sub(A),l=y.length();y.normalize();const z=V(1,0,0).cross(y);if(z.length()<.05)z.set(0,0,1);z.normalize();const x=y.clone().cross(z);const g=cast([[0,w,d],[l,w2==null?w:w2,d2==null?d:d2]]);g.applyMatrix4(new(T().Matrix4)().makeBasis(x,y,z));g.translate(A.x,A.y,A.z);return g}
const hose=(p,r,n=20)=>new(T().TubeGeometry)(new(T().CatmullRomCurve3)(p.map(q=>V(...q))),n,r,6);
/* wheel with a ribbed outer face; s = which way it faces */
function wheel2(x,y,z,R,w,r,s,N=18){const h=w/2,g={tyre:[],hub:[],steel:[],dark:[],bolt:[]},rn=[],P=[];const sh=c=>R-.46*(R-r)*(1-Math.sqrt(Math.max(0,1-Math.abs(c)**3.6)));
 for(let i=0;i<=44;i++)P.push(-Math.cos(i/44*PI));for(const q of[-.60,-.31,0,.31,.60])for(const e of[-.034,-.024,.024,.034])P.push(q+e);P.sort((a,b)=>a-b);
 P.forEach((c,i)=>{const e=i===0||i===P.length-1;let rr=e?r:sh(c);for(const q of[-.60,-.31,0,.31,.60])if(Math.abs(c-q)<.028)rr-=.012;if(Math.abs(Math.abs(c)-.93)<.012)rr+=.004;rn.push([rr,h*c*(e?.80:1)])});
 g.tyre.push(lat(rn,'x',[x,y,z],64));const at=(q)=>q.map(e=>[e[0]*r,e[1]*h*s]);
 g.hub.push(lat(at([[.86,.50],[.90,.72],[.95,.83],[1.05,.86],[1.07,.80],[1.0,.72],[1.0,.45]]),'x',[x,y,z],56));/* rim flange */
 g.steel.push(lat(at([[.30,.34],[.42,.36],[.60,.30],[.80,.34],[.90,.52]]),'x',[x,y,z],48));/* back of the pockets */
 g.hub.push(lat(at([[0,.80],[.17,.79],[.235,.74],[.255,.60],[.30,.56],[.36,.55],[.40,.46],[.40,.30]]),'x',[x,y,z],40));/* hub and cap */
 const rib=(a,k)=>grid(6,5,(u,v)=>{const q=lerp(.37,.89,u),t=(v*2-1),wd=k*(1+.35*Math.abs(u*2-1)**2),H=lerp(.50,.66,u**1.5)-.05*Math.sin(u*PI)-.30*Math.abs(t)**3,an=a+t*wd/q;return[x+s*h*H,y+Math.cos(an)*r*q,z+Math.sin(an)*r*q]},s<0);
 for(let i=0;i<N;i++){const a=i/N*2*PI;g.hub.push(rib(a,.066));const b=[y+Math.cos(a)*r*.835,z+Math.sin(a)*r*.835];g.bolt.push(rod([x+s*h*.60,...b],[x+s*h*.735,...b],r*.040,r*.034,6));
  const c=a+PI/N,e=grid(2,13,(u,v)=>{const o=v*2*PI,q=.665+.125*Math.cos(o)*u,an=c+.062*Math.sin(o)*u/q;return[x+s*h*.375,y+Math.cos(an)*r*q,z+Math.sin(an)*r*q]},s>0);g.dark.push(e)}
 return g}
function mainGear(o){const X=4.6,Z=-6.8,Y=GY+.424,A=(k,g)=>{for(const q of[g,mir(g)]){q._d=1;(o[k]=o[k]||[]).push(q)}},p=(x,y,z)=>[X+x,y,Z+z];
 /* wheels, axle, brakes */
 for(const d of[1,-1]){const g=wheel2(X+d*.235,Y,Z,.432,.272,.212,d);for(const k in g)for(const q of g[k])A(k==='bolt'?'steel':k,q);
  const br=[[.075,-.075],[.178,-.075],[.178,-.050],[.166,-.048],[.166,-.034],[.178,-.032],[.178,-.018],[.166,-.016],[.166,-.002],[.178,0],[.178,.014],[.166,.016],[.166,.030],[.185,.034],[.185,.062],[.075,.062]];A('dark',lat(br.map(q=>[q[0]*.96,q[1]*d]),'x',p(d*.150,Y,0),36));
  A('steel',lat([[.05,-.012],[.150,-.012],[.150,.010],[.05,.010]],'x',p(d*.078,Y,0),36));for(let i=0;i<7;i++){const a=i/7*2*PI+.2;A('chrome',rod(p(d*.052,Y+Math.cos(a)*.115,Math.sin(a)*.115),p(d*.085,Y+Math.cos(a)*.115,Math.sin(a)*.115),.021,null,12))}}
 A('steel',rod(p(-.36,Y,0),p(.36,Y,0),.052,null,20));
 /* yoke: two arms, cross shaft, pivots */
 for(const d of[1,-1]){A('strut',bar(p(d*.115,.27,0),p(d*.285,1.27,0),.085,.21,.075,.13));A('strut',rod(p(d*.245,1.32,0),p(d*.335,1.32,0),.088,null,22));A('steel',rod(p(d*.335,1.32,0),p(d*.365,1.32,0),.045,null,16));A('strut',bar(p(d*.085,.30,.135),p(d*.225,1.02,.150),.035,.055,.030,.045))}
 A('strut',rod(p(-.36,1.32,0),p(.36,1.32,0),.050,null,20));A('strut',rod(p(-.235,.92,0),p(.235,.92,0),.052,null,18));for(const d of[.10,-.10])A('strut',rod(p(d-.018,.92,0),p(d+.018,.92,0),.072,null,18));
 /* retraction actuator between the yoke and the strut */
 A('steel',rod(p(0,.98,.0),p(0,.62,-.02),.046,null,18));A('chrome',rod(p(0,.62,-.02),p(0,.34,-.03),.026,null,14));A('steel',rod(p(0,.995,0),p(0,.965,0),.058,null,18));A('strut',rod(p(-.05,.34,-.03),p(.05,.34,-.03),.045,null,16));
 /* shock strut: angular head, access covers, second block, round cylinder */
 A('strut',cast([[-.015,.235,.255],[.02,.255,.275],[.215,.30,.36],[.30,.30,.36],[.345,.27,.32]],p(0,0,0)));
 A('boot',cast([[-.034,.262,.278],[-.012,.262,.278]],p(0,0,0)));A('strut',cast([[-.335,.175,.155,-.012],[-.285,.200,.215,-.018],[-.055,.232,.250,-.012],[-.034,.232,.250,-.010]],p(0,0,0)));
 for(const d of[1,-1]){A('sheet2',cast([[0,.012,.20],[.20,.012,.26]],p(d*.142,.045,0)));A('sheet2',cast([[-.21,.012,.15,-.012],[-.07,.012,.18,-.012]],p(d*.1185,0,0)));A('dark',cast([[.10,.004,.085,.03],[.135,.004,.085,.03]],p(d*.151,0,0)));
  for(const[y,z]of[[.07,.085],[.07,-.085],[.22,.112],[.22,-.112],[.145,.10],[.145,-.10]])A('steel',rod(p(d*.146,y,z),p(d*.156,y,z),.006,null,6));for(const[y,z]of[[-.09,.066],[-.09,-.09],[-.19,.050],[-.19,-.075]])A('steel',rod(p(d*.122,y,z),p(d*.130,y,z),.006,null,6))}
 A('tip',cast([[-.150,.0135,.085,-.012],[-.122,.0135,.085,-.012]],p(.119,0,0)));A('tip',cast([[-.150,.0135,.085,-.012],[-.122,.0135,.085,-.012]],p(-.119,0,0)));A('sheet2',cast([[-.33,.10,.05,-.10],[-.12,.12,.09,-.125]],p(0,0,0)));
 A('strut',rod(p(0,-.80,0),p(0,.05,0),.090,null,32));for(const[y,q,h]of[[-.375,.100,.022],[-.47,.100,.018],[-.55,.104,.045],[-.80,.108,.060]])A('strut',lat([[.085,0],[q-.006,0],[q,.006],[q,h-.006],[q-.006,h],[.085,h]],null,p(0,y,0),32));
 A('boot',lat([[.088,0],[.0925,0],[.0925,.055],[.088,.055]],null,p(0,-.45,0),28));
 A('chrome',rod(p(0,-1.10,0),p(0,-.79,0),.068,null,30));A('steel',lat([[.066,0],[.082,.004],[.082,.022],[.066,.026]],null,p(0,-.826,0),28));
 A('strut',cast([[Y-.10,.10,.11],[Y-.055,.135,.165],[Y+.055,.140,.170],[Y+.115,.155,.155],[Y+.15,.150,.150]],p(0,0,0),.28));A('steel',lat([[0,-.125],[.035,-.125],[.045,-.10],[.045,-.08]],null,p(0,Y,0),18));
 /* torque links behind the strut */
 const ap=p(0,-.945,-.335);for(const d of[1,-1]){A('strut',bar(p(d*.072,-.735,-.085),p(d*.022,-.935,-.325),.030,.075,.026,.050));A('strut',bar(p(d*.066,Y+.055,-.080),p(d*.022,-.955,-.325),.030,.070,.026,.050))}
 A('strut',bar(p(0,-.80,-.165),p(0,-.845,-.215),.105,.030));A('strut',bar(p(0,Y+.115,-.155),p(0,Y+.165,-.215),.100,.030));A('steel',rod([ap[0]-.055,ap[1],ap[2]],[ap[0]+.055,ap[1],ap[2]],.020,null,12));for(const[y,z]of[[-.735,-.095],[Y+.055,-.085]]){A('strut',rod(p(-.095,y,z),p(.095,y,z),.032,null,14));A('steel',rod(p(-.108,y,z),p(.108,y,z),.014,null,8))}
 /* drag strut: big tube going forward and up, with two lines clamped along it */
 const L=[0,-.735,.205],H=[0,.98,1.02],q=t=>[lerp(L[0],H[0],t),lerp(L[1],H[1],t),lerp(L[2],H[2],t)],nx=[0,-.43,.90];/* nx = away from the tube, forward and down */
 A('strut',bar(p(0,-.735,.04),p(0,-.735,.165),.150,.120,.120,.100));for(const d of[1,-1])A('strut',bar(p(d*.062,-.735,.11),p(d*.062,-.735,.255),.028,.105,.026,.085));A('strut',rod(p(-.040,...q(0).slice(1)),p(.040,...q(0).slice(1)),.058,null,20));A('steel',rod(p(-.092,...q(0).slice(1)),p(.092,...q(0).slice(1)),.026,null,14));
 A('strut',rod(p(...q(.02)),p(...q(.075)),.040,.064,24));A('strut',rod(p(...q(.075)),p(...q(.90)),.066,null,28));for(const t of[.085,.88])A('strut',rod(p(...q(t)),p(...q(t+.018)),.073,null,28));
 for(const d of[1,-1]){A('strut',bar(p(...q(.88)),p(d*.27,H[1],H[2]),.075,.085,.060,.080));A('strut',rod(p(d*.235,H[1],H[2]),p(d*.325,H[1],H[2]),.062,null,18))}A('strut',rod(p(-.35,H[1],H[2]),p(.35,H[1],H[2]),.036,null,16));
 for(const t of[.20,.40,.60,.79]){A('boot',rod(p(...q(t)),p(...q(t+.013)),.0715,null,28));A('steel',rod(p(...q(t+.003)),p(...q(t+.010)),.0735,null,28));const c=q(t+.006);A('boot',put(rbox(.085,.030,.030,.008),p(c[0],c[1]+nx[1]*.078,c[2]+nx[2]*.078),[-.44,0,0]))}
 for(const d of[1,-1]){const w=(t,o)=>{const c=q(t);return p(d*.022,c[1]+nx[1]*o,c[2]+nx[2]*o)};A(d>0?'boot':'steel',hose([w(.86,.10),w(.79,.086),w(.6,.086),w(.4,.086),w(.2,.086),w(.09,.092),p(d*.07,-.70,.20),p(d*.115,-.80,.10),p(d*.12,-.95,.05),p(d*.085,Y+.13,.075)],.0095,60))}
 /* stabilizer brace: two folding frames with the over-centre lock link */
 const M=[0,1.16,.50];for(const d of[1,-1]){A('strut',bar(p(d*.245,H[1]+.05,H[2]-.03),p(d*.200,M[1],M[2]),.050,.085,.045,.070));A('strut',bar(p(d*.200,M[1],M[2]),p(d*.215,.94,.03),.050,.085,.050,.080))}A('strut',rod(p(-.25,M[1],M[2]),p(.25,M[1],M[2]),.036,null,16));A('strut',rod(p(-.21,1.09,.78),p(.21,1.09,.78),.028,null,12));A('strut',rod(p(-.20,1.06,.27),p(.20,1.06,.27),.028,null,12));
 A('steel',rod(p(0,1.18,.80),p(0,1.30,.52),.022,null,12));A('steel',rod(p(0,1.30,.52),p(0,1.17,.27),.022,null,12));A('chrome',rod(p(.09,1.10,.76),p(.09,1.13,.40),.016,null,10));A('steel',rod(p(.09,1.10,.78),p(.09,1.115,.56),.030,null,14));A('red',cast([[1.02,.006,.045,.50],[1.15,.006,.045,.50]],p(-.262,0,0)));
 /* brake hoses and wiring at the bottom of the strut */
 for(const d of[1,-1]){A('boot',hose([p(d*.05,-.60,-.095),p(d*.105,-.72,-.10),p(d*.150,-.86,-.13),p(d*.140,-1.00,-.17),p(d*.095,Y+.10,-.12),p(d*.082,Y+.05,-.10)],.0115,26));A('steel',hose([p(d*.075,-.62,.07),p(d*.150,-.73,.105),p(d*.165,-.87,.12),p(d*.130,-1.0,.125),p(d*.085,Y+.10,.09)],.010,26));A('boot',hose([p(d*.06,-.44,.088),p(d*.085,-.58,.110),p(d*.12,-.68,.09),p(d*.130,-.80,.02),p(d*.115,-.98,-.02),p(d*.10,Y+.12,.02)],.008,24));A('steel',rod(p(d*.05,-.57,-.115),p(d*.05,-.60,-.095),.017,null,8))}
 A('steel',put(rbox(.13,.045,.035,.008),p(0,-.585,-.112)));A('steel',put(rbox(.10,.04,.035,.008),p(0,-.66,.115)));A('boot',hose([p(.10,.90,-.12),p(.115,.50,-.16),p(.10,.20,-.195),p(.09,-.05,-.165),p(.07,-.30,-.13),p(.045,-.56,-.12)],.010,40));A('steel',hose([p(-.10,.90,-.12),p(-.115,.50,-.16),p(-.10,.20,-.195),p(-.09,-.05,-.165),p(-.07,-.30,-.13),p(-.045,-.56,-.12)],.008,40));
 /* forward doors stay open with the gear down; small seal plate behind the strut */
 const door=(d,o)=>grid(15,9,(u,v)=>{const z=lerp(1.42,.245,u)-.07*v,b=1-.10*Math.max(0,Math.abs(u*2-1)-.9)*10*v*.3;return p(d*(.405+o+.085*Math.sin(v*PI*.55)),.925-.385*v*b,z)});
 for(const d of[1,-1]){A('sheet',door(d,0));for(const z of[.48,1.15]){A('strut',bar(p(d*.385,.70,z),p(d*.385,.90,z),.018,.09,.018,.05));A('steel',rod(p(d*.375,.74,z),p(d*.235,1.05,z-.05),.013,null,10))}A('strut',bar(p(d*.392,.62,1.30),p(d*.392,.64,.28),.014,.028))}
 A('boot',cast([[.50,.34,.014,-.055],[.90,.36,.014,0]],p(0,0,-.255)));return o}
/* the open bay above the gear */
function well(o,A){const X=4.6,Z=-6.8,p=(x,y,z)=>[X+x,y,Z+z],B=(k,g)=>A(k,both(g)),x0=.372,z0=-.245,z1=1.43,y0=.80,y1=1.74;
 B('well',rbox(.012,y1-y0+.1,z1-z0,.003,p(x0+.004,(y0+y1)/2,(z0+z1)/2)));B('well',rbox(.012,y1-y0+.1,z1-z0,.003,p(-x0-.004,(y0+y1)/2,(z0+z1)/2)));B('well',rbox(2*x0,.012,z1-z0,.003,p(0,y1,(z0+z1)/2)));for(const z of[z0,z1])B('well',rbox(2*x0,y1-y0,.012,.003,p(0,(y0+y1)/2+.03,z)));
 for(let i=0;i<8;i++){const z=lerp(z0+.10,z1-.10,i/7);for(const d of[1,-1])B('well',rbox(.030,y1-y0-.06,.022,.004,p(d*(x0-.015),(y0+y1)/2+.03,z)));B('well',rbox(2*x0-.02,.032,.022,.004,p(0,y1-.018,z)))}for(const y of[1.12,1.44])for(const d of[1,-1])B('well',rbox(.022,.028,z1-z0,.004,p(d*(x0-.012),y,(z0+z1)/2)));
 for(const d of[1,-1])for(let i=0;i<26;i++)B('steel',rod(p(d*(x0-.02),.955,lerp(z0+.05,z1-.05,i/25)),p(d*(x0-.004),.955,lerp(z0+.05,z1-.05,i/25)),.007,null,6));
 /* tailpipe shroud, accumulator with its gauge, valve box, lines */
 B('steel',rod(p(0,1.62,z0+.02),p(0,1.62,z1-.02),.115,null,30));for(const z of[.1,.62,1.1])B('steel',rod(p(0,1.62,z),p(0,1.62,z+.025),.124,null,30));B('steel',rod(p(-.235,1.40,.85),p(-.235,1.40,1.26),.072,null,24));B('steel',rod(p(.24,1.36,.95),p(.24,1.36,1.30),.060,null,24));
 B('well',rbox(.13,.24,.34,.012,p(.285,1.22,.60)));B('tip',rbox(.004,.075,.11,.002,p(.219,1.22,.60)));B('strut',rod(p(-.30,1.20,.70),p(-.225,1.20,.70),.045,null,20));B('tip',rod(p(-.226,1.20,.70),p(-.221,1.20,.70),.038,null,20));
 for(const[x,y,r,k]of[[-.33,1.05,.011,'steel'],[-.33,1.09,.011,'brass'],[-.33,1.30,.014,'boot'],[.33,1.05,.011,'steel'],[.335,1.50,.012,'boot'],[-.17,1.68,.010,'steel'],[.17,1.68,.010,'brass'],[-.29,1.66,.016,'boot']])B(k,rod(p(x,y,z0+.03),p(x,y,z1-.03),r,null,8));
 for(const[a,k]of[[[[-.33,1.05,.9],[-.25,1.12,.95],[-.22,1.28,1.0],[-.23,1.33,1.05]],'steel'],[[[.33,1.05,.5],[.26,1.04,.45],[.12,1.10,.36],[.09,1.12,.42]],'boot'],[[[-.33,1.30,.15],[-.24,1.24,.06],[-.13,1.05,-.08],[-.10,.90,-.12]],'boot'],[[[.33,1.30,.15],[.24,1.24,.06],[.13,1.05,-.08],[.10,.90,-.12]],'steel'],[[[.24,1.36,.95],[.20,1.32,.80],[.26,1.36,.70],[.285,1.34,.62]],'boot'],[[[-.29,1.66,.4],[-.20,1.52,.34],[-.16,1.40,.44],[-.27,1.30,.52]],'boot']])B(k,hose(a.map(q=>p(...q)),.012,24));
 for(const d of[1,-1])B('strut',rod(p(d*.33,1.02,1.36),p(d*.03,1.44,.66),.020,null,12));for(const d of[1,-1])B('well',bar(p(d*.365,1.32,0),p(d*.365,1.05,.14),.05,.10,.05,.06))}
/* ---------- landing gear ---------- */
function wheel(x,y,z,R,w,r){const h=w/2,g={tyre:[],hub:[],steel:[],dark:[]},rn=[];for(let i=0;i<=30;i++){const a=i/30*PI;const c=-Math.cos(a),s=Math.sin(a);let rr=R-.42*(R-r)*(1-Math.sqrt(Math.max(0,1-Math.abs(c)**3.2)));const gx=Math.abs(c);if(gx<.62)for(const q of[0,.28,.55])if(Math.abs(gx-q)<.035)rr-=.012;rn.push([i===0||i===30?r:rr,h*c*(i===0||i===30?.72:1)])}
 g.tyre.push(lat(rn,'x',[x,y,z],56));for(const s of[1,-1]){g.hub.push(lat([[0,h*.36],[r*.32,h*.36],[r*.36,h*.5],[r*.5,h*.42],[r*.80,h*.44],[r*.86,h*.70],[r*1.02,h*.74],[r*1.02,h*.5]].map(q=>[q[0],q[1]*s]),'x',[x,y,z],40));for(let i=0;i<9;i++){const a=i/9*2*PI;g.steel.push(rod([x+s*h*.42,y+Math.cos(a)*r*.63,z+Math.sin(a)*r*.63],[x+s*h*.54,y+Math.cos(a)*r*.63,z+Math.sin(a)*r*.63],r*.055,null,6))}for(let i=0;i<18;i++){const a=(i+.5)/18*2*PI;g.dark.push(rod([x+s*h*.425,y+Math.cos(a)*r*.75,z+Math.sin(a)*r*.75],[x+s*h*.448,y+Math.cos(a)*r*.75,z+Math.sin(a)*r*.75],r*.05,null,8))}}
 return g}
function gears(only){const o=gears0(only);for(const k in o)for(const g of o[k]){if(k==='sheet'||g._d)continue;g._d=1;const p=g.attributes.position.array;let lo=1e9,hi=-1e9;for(let i=1;i<p.length;i+=3){lo=Math.min(lo,p[i]);hi=Math.max(hi,p[i])}
  const main=Math.abs(p[0])>3,A=main?.5:-.46,B=main?-.5:-.84,rigid=hi<(main?-.5:-.80);for(let i=1;i<p.length;i+=3)p[i]-=.25*(rigid?1:S(A,B,p[i]));g.computeVertexNormals&&!/tyre|hub/.test(k)&&soft((g.computeVertexNormals(),g))}return o}
function gears0(only){const o={tyre:[],hub:[],steel:[],dark:[],sheet:[],strut:[],chrome:[],boot:[],grey:[],lens:[],brass:[]};const add=(g,m)=>{for(const k in g)(o[k]=o[k]||[]).push(...g[k])};const M=[],A=(k,g)=>{o[k].push(g,mir(g))};
 if(only!=='n')mainGear(o);
 /* nose gear */
 const z=7.24,y=-1.125;if(only==='m')return o;for(const d of[1,-1])add(wheel(d*.148,y,z,.235,.155,.11));const B=(k,g)=>o[k].push(g);
 B('strut',rod([0,-.36,z],[0,-.58,z],.074,null,24));B('strut',rod([0,-.58,z],[0,-.80,z],.062,null,24));B('chrome',rod([0,-.8,z],[0,-1.05,z],.042,null,20));B('strut',lat([[.062,0],[.085,.01],[.085,.06],[.062,.07]],null,[0,-.83,z],24));B('strut',lat([[.062,0],[.108,.008],[.108,.075],[.062,.083]],null,[0,-.665,z],26));B('steel',rod([-.235,y,z],[.235,y,z],.028,null,14));B('strut',rod([0,-1.03,z],[0,-1.175,z],.056,null,16));B('strut',rod([-.075,y,z],[.075,y,z],.046,null,16));
 B('steel',rod([-.19,-.625,z+.035],[.19,-.625,z+.035],.030,null,16));for(const d of[1,-1])B('chrome',rod([d*.19,-.625,z+.035],[d*.205,-.625,z+.035],.022,null,12));B('strut',put(rbox(.12,.075,.09,.012),[0,-.625,z+.05]));B('boot',lat([[.063,0],[.066,0],[.066,.028],[.063,.028]],null,[0,-.565,z],22));
 for(const d of[1,-1]){B('strut',bar([d*.042,-.80,z-.055],[d*.016,-.955,z-.20],.018,.045,.016,.032));B('strut',bar([d*.040,-1.10,z-.045],[d*.016,-.965,z-.20],.018,.042,.016,.032));B('strut',rod([d*.07,-.52,z-.05],[d*.12,-.36,z-.78],.024,.028,14));B('strut',put(rbox(.030,.10,.055,.01),[d*.082,-.50,z-.02]));B('boot',hose([[d*.055,-.56,z+.07],[d*.10,-.68,z+.085],[d*.085,-.82,z+.07],[d*.055,-.95,z+.05],[d*.045,-1.06,z+.03]],.007,20));B('steel',hose([[d*.07,-.62,z-.06],[d*.11,-.72,z-.08],[d*.07,-.86,z-.07],[d*.05,-1.0,z-.04]],.006,18))}
 B('steel',rod([-.045,-.96,z-.20],[.045,-.96,z-.20],.012,null,10));B('strut',rod([-.12,-.40,z-.60],[.12,-.40,z-.60],.018,null,10));B('strut',put(rbox(.10,.022,.05,.006),[0,-.735,z+.075]));
 for(const d of[1,-1]){
  B('sheet',grid(12,7,(u,v)=>{const Q=lerp(z+.16,z-.62,u)-.03*v,y0=F(Q,PI-.24)[1]+.02;return[d*(.262+.045*Math.sin(v*2)),y0-.215*v*(1-.12*Math.abs(u*2-1)**8),Q]}));for(const q of[-.05,-.45])B('steel',rod([d*.272,-.545,z+q],[d*.17,-.50,z+q],.008,null,8))}
 B('steel',lat([[0,-.055],[.050,-.050],[.070,0],[.070,.014],[.062,.014]],'z',[0,-.70,z+.135],26));B('lens',lat([[.062,.012],[.04,.022],[0,.026]],'z',[0,-.70,z+.135],24));
 return o}
/* ---------- propeller ---------- */
function blade(){const R=2.05,r0=.30,sh=r=>{const k=(r-r0)/(R-r0);return{k,c:lerp(.15,.262,S(0,.34,k))*(k>.62?1-.42*((k-.62)/.38)**2.2:1)*(k>.94?Math.sqrt(Math.max(.05,1-((k-.94)/.0615)**2)):1),t:lerp(.95,.055,S(0,.30,k))*(1-.4*k),b:lerp(66,24,k**.8)*PI/180,s:-.06*Math.sin(k*PI*.9)+.13*k**3.2}};
 const mk=(a,b,n,f0,f1,off)=>{const pr=[],m=14;for(let i=m;i>=0;i--){const f=lerp(f0,f1,1-Math.cos(PI/2*i/m));pr.push([f,1])}for(let i=1;i<=m;i++){const f=lerp(f0,f1,1-Math.cos(PI/2*i/m));pr.push([f,-1])}
  return grid(n,pr.length,(u,v,i,j)=>{const r=lerp(a,b,u),q=sh(r),[f,s]=pr[j];const tk=q.k<.3?lerp(Math.sqrt(Math.max(0,f*(1-f)))*q.t,yt(f,q.t)*1,S(0,.3,q.k)):yt(f,q.t);const X=(.38-f)*q.c-q.s,Y=s*(tk*q.c+off)+.02*4*f*(1-f)*q.c*S(.1,.4,q.k),c=Math.cos(q.b),d=Math.sin(q.b);return[-X*c+Y*d,r,X*d+Y*c,f,u]},true)};
 return{blade:ctr(mk(r0,1.965,36,0,1,0),0,1,0),tip:ctr(mk(1.965,R,16,0,1,0),0,2.0,0),steel:mk(.72,1.84,18,0,.05,.0022)}}
function prop(){const g=new(T().Group)(),m=M(),b=blade(),o={blade:[],tip:[],steel:[]};for(let i=0;i<6;i++)for(const k in o)o[k].push(put(b[k].clone(),null,[0,0,i*PI/3]));for(const k in o){const q=new(T().Mesh)(merge(o[k]),m[k]);q.castShadow=true;g.add(q)}
 const pr=[];for(let i=0;i<=22;i++){const t=i/22;pr.push([.485*(1-(1-cl(t/.86,0,1))**2.15)**.66,.93-1.12*t])}pr.push([.485,-.20],[.45,-.205]);const s=new(T().Mesh)(lat(pr,'z',null,56),m.spin);s.castShadow=true;s.scale.z=1;g.add(s);
 const cu=[];for(let i=0;i<6;i++)cu.push(put(lat([[.075,.0],[.092,.005],[.092,.03],[.075,.035]],null,[0,.43,0],20),null,[0,0,i*PI/3]));g.add(new(T().Mesh)(merge(cu),m.boot));
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),gr=x.createRadialGradient(128,128,28,128,128,127);gr.addColorStop(0,'rgba(20,22,25,.55)');gr.addColorStop(.35,'rgba(24,26,30,.30)');gr.addColorStop(.88,'rgba(30,32,36,.16)');gr.addColorStop(.92,'rgba(215,220,225,.34)');gr.addColorStop(.985,'rgba(215,220,225,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,256,256);
 const d=new(T().Mesh)(new(T().CircleGeometry)(2.06,64),new(T().MeshBasicMaterial)({map:new(T().CanvasTexture)(c),transparent:true,depthWrite:false,side:2}));d.position.z=.01;d.visible=false;g.userData={disc:d,blades:g.children.slice(0,3)};g.add(d);return g}
/* ---------- whole exterior ---------- */
function build(){const o={},A=(k,...g)=>(o[k]=o[k]||[]).push(...g);
 /* fuselage */
 const zs=[];for(let i=0;i<=18;i++)zs.push(9.07-.72*(i/18)**2);for(let z=8.24;z>7.5;z-=.12)zs.push(z);for(let z=7.45;z>5.1;z-=.045)zs.push(z);for(let z=5.0;z>-1;z-=.5)zs.push(z);for(let z=-1;z>-12.2;z-=.28)zs.push(z);for(let z=-12.4;z>-21.9;z-=.3)zs.push(z);zs.push(-21.95,-22.02);
 A('fus',ori(grid(zs.length,161,(u,v,i,j)=>{const a=-PI+2*PI*v;return[...F(zs[i],a),(10.2-zs[i])/34,1-v]})));
 {const c=[0,1.61,-22.02],t=.42;const at=(r,h,a)=>{const x=r*Math.sin(a),y=r*Math.cos(a);return[c[0]+x,c[1]+y*Math.cos(t)+h*Math.sin(t),c[2]-h*Math.cos(t)+y*Math.sin(t)]};
  /* cone closes on a riveted ring, then the pipe, tilted up */
  const ringT=(R1,R2)=>grid(R2.length+1,45,(u,v,i)=>{const a=-PI+2*PI*v;if(!i)return[...F(-22.02,a),.945,1-v];const p=at(R2[i-1][0],R2[i-1][1],a);return[...p,.948,1-v]},true);
  A('fus',ringT(0,[[.262,.05],[.240,.06]]));A('frame',grid(3,45,(u,v,i)=>[...at([.240,.247,.232][i],[.055,.07,.082][i],-PI+2*PI*v),u,v]));
  A('apu',grid(5,45,(u,v,i)=>[...at([.228,.224,.214,.204,.194][i],[.04,.13,.22,.310,.312][i],-PI+2*PI*v),u,v]));A('dark',grid(4,45,(u,v,i)=>[...at([.194,.188,.18,.005][i],[.311,.2,.02,.015][i],-PI+2*PI*v),u,v]));}
 /* air scoops beside the fin root */
 for(const q of[1,-1]){const c=0;const f=patch(rect(-18.62,.62,.56,.125),.006,.10,17,9);A('frame',q>0?f:mir(f))}
 for(const q of[1,-1]){const g=patch(rect(-18.66,.62,.46,.092),.011,.12,17,9),h=grid(12,9,(u,v)=>{const z=-18.12-.30*u,a=.62+(v-.5)*.19,o=.010+.055*S(0,1,u)*Math.sin(v*PI)**.4;return[...Fn(z,a,o),u,v]},true);A('dark',q>0?g:mir(g));A('fus2',q>0?h:mir(h))}
 /* cabin windows and frames */
 const W=[],Fr=[],Sm=[];HOLES.forEach(z=>{const a=angY(z,1.10);for(const s of[1,-1]){const c=rect(z,a,.115,.128),f=rect(z,a,.130,.139);const fl=q=>s>0?q:q.map(p=>[p[0],-p[1]]);let g=patch(f,.0035,.34),h=patch(c,.006,.36);if(s<0){g=mir(g);h=mir(h)}Fr.push(g);W.push(h)}});A('cab',...W);A('frame',...Fr);
 /* flight-deck windows: two windshields and the side windows */
 for(const P of panes()){A('wfr',both(pane(P,.045,.012,.10)));A('seam',both(pane(P,.010,.016,.09)));A('glass',both(pane(P,0,.021,.09)))}
 /* wipers parked along the lower edge */
 {const P=panes()[0],L=t=>P.on[0].map((x,i)=>lerp(x,P.on[3][i],t)+P.n[i]*.04+[0,-.02,.035][i]);A('boot',both(merge([rod(L(.06),L(.72),.010),rod(L(.36),L(.95),.012),rod(L(.95),L(.97).map((x,i)=>x-P.n[i]*.05),.02)])))}
 /* doors: forward and aft passenger doors, service door, emergency exit, baggage door */
 const dr=(z0,z1,y0,y1,s,h=1)=>{const zc=(z0+z1)/2,a0=angY(zc,y1),a1=angY(zc,y0),c=[[z1,a0],[z0,a0],[z0,a1],[z1,a1]];let g=outline(c,.022,.004);const p=[g];if(h){const y=lerp(y0,y1,.46),q=angY(zc,y);p.push(patch(rect(z0+.16,q,.075,.02),.012,.3,5,5))}return s>0?merge(p):mir(merge(p))};
 A('seam',dr(3.45,4.22,-.08,1.76,1),dr(3.40,4.10,.0,1.70,-1),dr(-13.3,-12.55,-.02,1.62,1),dr(-13.3,-12.55,-.02,1.62,-1),dr(-15.35,-14.05,.12,1.42,1),dr(4.45,5.02,.02,1.55,-1));
 for(const[z,y,s]of[[-12.92,.98,1],[-12.92,.98,-1]]){const a=angY(z,y+.28),q=patch(rect(z,a,.075,.06),.006,.4,7,7);A('cab',s>0?q:mir(q))}
 /* SKYWAY AERO name on both sides, read from nose to tail on the left and tail to nose on the right */
 {const w=9.35,h=9.35/12.94,z0=3.12,a0=angY(1,.80),a1=a0+h/1.367;for(const q of[1,-1])A('dec',grid(90,9,(u,v)=>{const z=z0-w*u,a=lerp(a0,a1,v);return[...Fn(z,q*a,.0045),q>0?u:1-u,1-v]},q>0))}
 /* dorsal fin fillet */
 A('fin',grid(40,15,(u,v,i,j)=>{const z=lerp(-12.6,-19.0,u),a=(v*2-1)*PI/2,h=1.12*u**1.25,b=F(z,0)[1]-.05,w=lerp(.02,.185,u**.7),s=Math.sin(a),c=Math.cos(a);return[w*Math.sign(s)*Math.abs(s)**1.0*(1+.5*(1-c)),b+(h+.05)*c**.6,z,...fuv(z,b+h*c,s)]},true));
 /* wing: box, flaps, ailerons, spoilers */
 const st=(a,b)=>Math.max(4,Math.round((b-a)/.45));const wp=(a,b,f0,f1,q={})=>both(surf3(wing,a,b,f0,f1,Object.assign({n:st(a,b),m:f0?7:20,uv:wuv},q)));
 A('wing',wp(0,4.6,0,.745),wp(4.6,10.24,0,.745),wp(10.24,13.92,0,.735),both(surf3(wing,13.92,14.215,0,1,{n:9,m:20,uv:wuv})));
 A('wing',wp(1.40,4.06,.765,1,{tilt:.02}),wp(5.14,10.20,.765,1,{tilt:.02}),wp(10.28,13.88,.755,1));
 A('seam',wp(10.9,12.2,.93,.936,{off:.001}),wp(12.5,13.4,.93,.936,{off:.001}));
 for(const[a,b]of[[5.35,7.62],[7.74,10.05]]){A('spoil',both(grid(st(a,b),7,(u,v)=>{const x=lerp(a,b,u),q=wing(x),p=foil(q,lerp(.60,.752,v),1,.007);return[...p,u,v]},true)));A('seam',both(grid(2,2,(u,v)=>{const x=lerp(a,b,u),p=foil(wing(x),lerp(.594,.601,v),1,.008);return[...p,u,v]},true)));for(const x of[a,b])A('seam',both(grid(2,7,(u,v)=>[...foil(wing(x+(u-.5)*.018),lerp(.597,.752,v),1,.0085),u,v],true)))}
 const boots=(sec,L,f,f2)=>L.map(([a,b])=>grid(st(a,b)+2,25,(u,v)=>{const s=lerp(a,b,u),k=v*2-1;return[...foil(sec(s),(k>0?f:f2)*k*k,k>=0?1:-1,.0035),u,v]},sec!==fin));
 A('boot',...boots(wing,[[1.62,3.95],[5.64,7.5],[7.56,9.8],[9.86,11.9],[11.96,13.75]],.075,.09).map(both),...boots(stab,[[.42,2.3],[2.36,4.4]],.085,.085).map(both),...boots(fin,[[3.35,4.75],[4.81,6.1]],.075,.075));
 /* flap track fairings */
 for(const x of[2.55,6.35,8.35,10.24]){const y=foil(wing(x),.74,-1)[1],z=WT(x);A('grey',both(grid(18,13,(u,v)=>{const a=v*2*PI,k=Math.sin(PI*cl(u,.002,.998)**.72)**.46,b=x>9?.7:1,c=.105*b,d=.175*b;return[x+c*k*Math.sin(a),y-.05+.045*u+d*k*Math.cos(a)*(Math.cos(a)>0?.5:1),z+1.02-1.66*b*u,u,v]},true)))}
 /* nacelles */
 const nz=[];for(let i=0;i<=40;i++)nz.push(lerp(-2.43,-8.86,i/40));for(let i=1;i<=22;i++)nz.push(lerp(-8.86,-9.3,(i/22)**1.3));for(let i=1;i<=14;i++)nz.push(lerp(-9.3,-10.3,i/14));
 const a0=nz.map(z=>{const y=cutY(z);return y>8?0:nAng(z,y)}),uz=z=>(-2.4-z)/8.1,uvA=a=>1-(a+PI)/(2*PI);
 const shell=[];for(const sd of[1,-1])shell.push(grid(nz.length,49,(u,v,i)=>{const a=sd*lerp(a0[i],PI,v);return[...N(nz[i],a),uz(nz[i]),uvA(a)]},sd>0));
 /* blunt end of the tail */
 shell.push(grid(5,33,(u,v)=>{const a=lerp(a0[nz.length-1],2*PI-a0[nz.length-1],v),p=N(-10.3,a>PI?a-2*PI:a);return[4.6+(p[0]-4.6)*(1-u),lerp(p[1],1.655,u),-10.3-.035*Math.sin(u*PI/2),.985,.03]},true));
 A('nac',pair(merge(shell)));
 /* exhaust: black lip along the cut, dark trough, hot nozzle inside */
 const ce=nz.map((z,i)=>i).filter(i=>nz[i]<=-8.86),lip=[];for(const sd of[1,-1])lip.push(grid(ce.length,7,(u,v,i)=>{const k=ce[i],z=nz[k],w=.05+.07*u,a=lerp(a0[k],nAng(z,N(z,a0[k])[1]-w),v),p=N(z,sd*a);return[p[0]+sd*.005,p[1]+.004,z,u,v]},sd>0));
 lip.push(grid(3,25,(u,v)=>{const a=lerp(-.02,2*PI+.02,v),e=a0[a0.length-1],b=lerp(e,2*PI-e,v),p=N(-10.3,b>PI?b-2*PI:b);return[4.6+(p[0]-4.6)*1.03,p[1],-10.27-.05*u,u,v]}));
 A('boot',pair(merge(lip)));
 A('dark',pair(merge([grid(ce.length,17,(u,v,i)=>{const z=nz[ce[i]],e=N(z,a0[ce[i]]),w=e[0]-4.6,q=v*2-1,d=lerp(.62,.10,S(0,1,u));return[4.6+w*q*.985,e[1]-.004-d*Math.sqrt(Math.max(0,1-q*q))*S(0,.02,u+.02),z,u,v]}),grid(2,41,(u,v)=>{const p=N(-8.87,-PI+2*PI*v);return[4.6+(p[0]-4.6)*(1-u)*.99,lerp(p[1],2.2,u),-8.90,0,0]})])));
 const oval=(rows,f)=>grid(rows.length,37,(u,v,i)=>{const a=v*2*PI,[z,w,h,y]=rows[i];return[4.6+w*Math.sin(a),y+h*Math.cos(a),z,u,v]},f);
 A('burnt',pair(oval([[-8.88,.315,.25,2.43],[-8.96,.31,.245,2.42],[-9.05,.30,.235,2.41],[-9.055,.283,.218,2.41],[-8.95,.283,.22,2.42]])));A('dark',pair(oval([[-8.965,.283,.218,2.42],[-8.955,.01,.01,2.42]])));
 A('dark',both(put(new(T().CircleGeometry)(.47,32),[4.6,2.1,-2.46])));
 /* wide intake under the spinner, with a thick black lip */
 const ring=(rows,f)=>pair(grid(rows.length,61,(u,v,i)=>{const a=-PI+2*PI*v,[z,w,h,y]=rows[i],p=race(a,w,h);return[4.6+p[0],y+p[1],z,uz(z),uvA(a)]},!f));
 A('chin',ring([[-2.53,.474,.244,1.337],[-2.62,.488,.256,1.333],[-2.8,.510,.268,1.322],[-3.1,.535,.285,1.295],[-3.5,.552,.302,1.250],[-3.9,.556,.316,1.205],[-4.3,.553,.322,1.165],[-4.7,.546,.312,1.135],[-5.1,.530,.28,1.125],[-5.6,.49,.20,1.12]]));
 A('boot',ring([[-2.92,.372,.138,1.340],[-2.62,.374,.144,1.340],[-2.47,.384,.158,1.340],[-2.41,.402,.180,1.340],[-2.395,.422,.203,1.340],[-2.415,.446,.224,1.339],[-2.46,.463,.238,1.338],[-2.53,.476,.246,1.337],[-2.545,.474,.244,1.337]]));
 A('dark',ring([[-3.42,.02,.01,1.36],[-3.41,.34,.125,1.36],[-2.92,.372,.138,1.340]]));
 well(o,A);
 /* fittings on the cowling: the left and right side of an engine are not the same */
 const on=(z,y,sd,k,g)=>{const p=nPt(z,y,sd,k);return put(g,p,[0,sd>0?PI/2:-PI/2,0])};
 {const L=[],D=[];D.push(on(-4.95,1.50,1,.004,rbox(.30,.19,.006,.003)));for(let i=0;i<8;i++)L.push(on(-4.835-.033*i,1.50+.006*i,1,.012,put(rbox(.020,.155-.006*i,.024,.005),null,[0,-.75,0])));L.push(on(-4.95,1.60,1,.007,rbox(.34,.018,.014,.005)),on(-4.95,1.40,1,.007,rbox(.34,.018,.014,.005)),on(-4.785,1.50,1,.007,rbox(.018,.2,.014,.005)),on(-5.115,1.50,1,.007,rbox(.018,.2,.014,.005)));A('dark',pair(merge(D)));A('grey',pair(merge(L)))}
 A('seam',pair(put(new(T().TorusGeometry)(.062,.0035,6,36).scale(1,1.25,1),[5.1535,1.185,-4.30],[0,PI/2,0])));
 {const D=[],B=[],M1=[];B.push(on(-3.72,2.17,-1,.005,rbox(.20,.135,.010,.03)),on(-4.28,2.20,-1,.006,rbox(.040,.20,.014,.015)));D.push(on(-3.72,2.17,-1,.013,new(T().CircleGeometry)(.044,24)));M1.push(on(-3.72,2.17,-1,.012,new(T().TorusGeometry)(.05,.007,8,28)));A('boot',pair(merge(B)));A('dark',pair(merge(D)));A('steel',pair(merge(M1)))}
 {const g=[],k=[];for(const sd of[1,-1]){g.push(on(-4.05,2.12,sd,.02,put(rbox(.13,.018,.04,.008),null,[0,0,sd*.35])));g.push(rod([4.6+sd*.44,1.10,-5.05],[4.6+sd*.595,1.055,-5.06],.056,.046,22));k.push(rod([4.6+sd*.592,1.056,-5.06],[4.6+sd*.599,1.054,-5.06],.035,null,18))}g.push(rod([4.6,.92,-4.55],[4.6,.70,-4.68],.018,.014,10),rod([4.75,.90,-4.75],[4.75,.74,-4.82],.012,.01,8));A('grey',pair(merge(g)));A('dark',pair(merge(k)))}
 /* flap seal where the wing meets the nacelle */
 A('boot',pair(merge([1,-1].map(d=>grid(9,7,(u,v)=>{const z=lerp(-7.05,-7.72,u),x=4.6+d*(.53+.10*v);return[x,2.40-.10*u+.05*Math.sin(v*PI)+.012*Math.sin(u*26+v*9),z,u,v]},d<0)))));
 /* fin, rudders, tailplane, elevators, bullet */
 const fo={uv:(p,s)=>fuv(p[2],p[1],s),m:18};A('fin',surf3(fin,FY0,FY1,0,.665,{n:14,...fo}),surf3(fin,1.975,6.26,.672,.845,{n:14,...fo,m:6,nose:.5}),surf3(fin,1.965,6.26,.851,1,{n:14,...fo,m:6,nose:.5}));
 const so={uv:()=>[.5,.03],m:18};A('grey',both(surf3(stab,0,4.625,0,.60,{n:16,...so})),both(surf3(stab,.24,4.53,.615,1,{n:12,...so,m:8,nose:.5})));A('seam',both(surf3(stab,.6,2.4,.925,.932,{off:.001,n:4,m:3})));
 {const T0=tab([[-20.05,.001,.001,.001,2],[-20.09,.10,.10,.075,2],[-20.19,.19,.18,.135,2],[-20.37,.255,.24,.18,2],[-20.64,.29,.272,.205,2],[-21.0,.30,.285,.215,2.05],[-21.55,.285,.285,.215,2.2],[-22.1,.235,.285,.215,2.5],[-22.6,.175,.285,.215,3],[-23.1,.125,.29,.215,3.6],[-23.5,.092,.295,.215,4.4],[-23.69,.080,.297,.212,5],[-23.715,.070,.290,.205,5]]);
  const zs=[-20.05,-20.06,-20.09,-20.13,-20.19,-20.27,-20.37,-20.5,-20.64,-20.82,-21.0,-21.27,-21.55,-21.83,-22.1,-22.35,-22.6,-22.85,-23.1,-23.3,-23.5,-23.69,-23.715];
  const at=(z,a,k=1)=>{const[w,t,b,e]=T0(z),c=Math.sin(a),d=Math.cos(a),q=2/e;return[k*w*Math.sign(c)*Math.abs(c)**q,6.46+k*(d>0?t:b)*Math.sign(d)*Math.abs(d)**q,z,.5,.03]};
  const g=merge([grid(zs.length,57,(u,v,i)=>at(zs[i],v*2*PI),true),grid(2,57,(u,v)=>at(-23.715,v*2*PI,1-u),true)]);A('fus2',g);
  A('seam',merge([grid(2,57,(u,v)=>{const p=at(-22.62-.012*u,v*2*PI,1.006);return[p[0],6.46+(p[1]-6.46),p[2],u,v]},true)]))}
 A('seam',grid(9,2,(u,v)=>{const z=lerp(-20.70,-21.98,u);return[(v-.5)*.20*(1-.72*u),F(z,0)[1]+.012,z,u,v]}));
 for(const[y,z]of[[4.55,-21.55],[3.1,-20.75]])A('fus2',both(grid(12,11,(u,v)=>{const a=v*PI,k=Math.sin(PI*cl(u,.01,.99))**.5;return[.115*(1-u*.35)+.055*k*Math.sin(a)-.01,y+.045*k*Math.cos(a),z-.62*u,.5,.5]})));
 /* lights, probes, antennas, static wicks */
 const bl=(x,y,z,h,c,s=1)=>grid(5,13,(u,v)=>{const a=v*2*PI,k=lerp(1,.62,u);return[x+.016*k*Math.sin(a),y+s*h*u,z+c*k*Math.cos(a)-u*h*.45,u,v]});
 for(const[z,h]of[[1.0,.34],[-.3,.22],[-12.9,.28]])A('grey',bl(0,F(z,0)[1]-.02,z,h,.14));for(const[z,h,c]of[[5.9,.10,.06],[5.0,.12,.08],[3.5,.30,.14],[-.4,.10,.09],[-1.1,.10,.09],[-1.9,.26,.13],[-9.6,.12,.07],[-11.2,.13,.10]])A('grey',bl(0,F(z,PI)[1]+.02,z,h,c,-1));
 for(let i=0;i<4;i++)A('grey',put(new(T().CylinderGeometry)(.055,.06,.012,18),[0,-.587,3.5-i*.32]));
 const bc=(x,y,z,s,k)=>{A('steel',lat([[.075,0],[.075,.025],[.06,.03]],null,[x,y,z],20));A(k,put(lat([[.058,.02],[.056,.08],[.04,.125],[0,.14]],null,null,20),[x,y,z],[s<0?PI:0,0,0]))};bc(0,F(-1.55,0)[1]-.01,-1.55,1,'red');bc(0,-.575,-9.4,-1,'lens');bc(0,6.73,-21.2,1,'lens');for(const x of[.045,-.045])A('lens',put(new(T().SphereGeometry)(.030,12,8),[x,6.44,-23.725]));A('lens',both(rod([5.10,2.16,-3.30],[5.165,2.165,-3.28],.045,.040,18)),both(rod(Fn(.35,angY(.35,1.62),-.01),Fn(.35,angY(.35,1.62),.012),.045,.04,18)),both(rod([1.55,6.36,-22.0],[1.545,6.335,-22.0],.07,.065,20)));
 const tl=(s,k)=>{const q=[s*14.17,2.80,-5.72];A(k,put(new(T().SphereGeometry)(.05,14,10),q,null,[1.1,.8,2.2]));A('lens',put(new(T().SphereGeometry)(.035,12,8),[s*14.13,2.79,-6.55],null,[1,.8,1.5]))};tl(1,'red');tl(-1,'green');
 A('lamp',both(grid(8,17,(u,v)=>{const x=lerp(5.17,5.60,u),k=v*2-1;return[...foil(wing(x),.07*k*k,k>=0?1:-1,.004),u,v]})));A('frame',both(merge([5.31,5.45].map(x=>grid(2,17,(u,v)=>{const k=v*2-1;return[...foil(wing(x+(u-.5)*.02),.07*k*k,k>=0?1:-1,.006),u,v]})))));
 /* long fairings low on the body, behind the wing */
 A('fus2',both(grid(22,9,(u,v)=>{const z=lerp(-8.9,-12.5,u),k=Math.min(1,Math.sin(PI*cl(u,.002,.998))**.45),a=angY(z,-.30),p=Fn(z,a,-.02),o=(1-Math.abs(v*2-1)**2.2);return[p[0]+.30*k*o,p[1]-(v-.5)*.13*k-.10*k*o,z,.3,.5]})));
 const pb=(z,y,s)=>{const p=Fn(z,angY(z,y),0),q=[p[0]+.13,p[1]-.02,p[2]+.02];return merge([rod(p,q,.02,.014,10),rod([q[0],q[1],q[2]-.05],[q[0],q[1],q[2]+.24],.014,.008,10)])};{const D=(z,y,r,k,m)=>{const q=angY(z,y);A(m,both(rod(Fn(z,q,-.004),Fn(z,q,k),r,null,26)))};A('steel',both(pb(7.09,.66)));D(7.09,.66,.052,.008,'grey');D(6.98,-.17,.058,.008,'boot');D(6.98,-.17,.045,.010,'dark');D(6.12,.64,.060,.008,'steel');D(6.12,.64,.020,.045,'dark');
  const v=Fn(6.12,angY(6.12,.64),.045);A('boot',both(rod(v,[v[0]+.012,v[1]+.065,v[2]-.13],.011,.006,8)))}
 for(const x of[11,11.7,12.4,13.1,13.7]){const q=foil(wing(x),1,1);A('boot',both(rod(q,[q[0]+.02,q[1]-.01,q[2]-.17],.005,.002,5)))}for(const x of[3.2,3.8,4.4]){const q=foil(stab(x),1,1);A('boot',both(rod(q,[q[0]+.02,q[1],q[2]-.16],.005,.002,5)))}
 const ge=gears();for(const k in ge)if(ge[k].length)A(k,...ge[k]);return o}
function fuv(z,y,s){return[(-14-z)/10,1-((1-cl((y-2)/5,0,1))*.5+(s<0?.5:0))]}
let cache=null;
/* the engine skin is open over the bay while the gear is down */
const BAY={value:1};function hole(m){const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{old&&old.call(m,s,r);s.uniforms.uBay=BAY;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOb;uniform float uBay;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(uBay>.5&&vOb.y<1.05&&abs(abs(vOb.x)-4.6)<.372&&vOb.z>-7.045&&vOb.z<-5.37)discard;')};m.customProgramCacheKey=()=>'bay'+(old?old.toString().length:0)}
function geos(){if(!cache){const o=build();cache={};for(const k in o)cache[k]=merge(o[k])}return cache}
function exterior(){const g=new(T().Group)(),m=M(),q=geos();for(const k in q){const e=new(T().Mesh)(q[k],m[k]);e.name='r_'+k;e.castShadow=!/sheet|wfr|dec|spoil|lamp|lens|red|green|seam|cab|glass|frame/.test(k);e.receiveShadow=!/dark|burnt|sheet/.test(k);g.add(e)}for(const k of['nac','chin','grey','apu','wfr','dec','sheet','spoil','fus2','lamp','seam','boot','cab','glass','frame','fin'])m[k].side=2;for(const k in m)m[k].shadowSide=1;if(!m.nac.userData.hole){m.nac.userData.hole=1;for(const k of['nac','chin','seam','dec'])hole(m[k])}
 g.userData.props=[1,-1].map(s=>{const p=prop();p.position.set(s*4.6,2.1,-2.24);g.add(p);return p});return g}
/* spin: 0 stopped, 1 idle, 2 high */
function spin(g,s,dt){g.userData.props.forEach(p=>{p.rotation.z+=(s===2?26:s?5.5:0)*dt;const f=s===2;p.userData.disc.visible=f;p.userData.blades.forEach(b=>b.visible=!f)})}

/* ---------- exterior lights: places and switches from AOM 6.14.5; every light really shines on the aircraft and the ground ---------- */
const LN=26,LU={uLn:{value:0},uLP:{value:null},uLD:{value:null},uLC:{value:null},uLR:{value:null}};
function lampPatch(m){if(m.userData.lp)return;m.userData.lp=1;const old=m.onBeforeCompile,ok=m.customProgramCacheKey?m.customProgramCacheKey():'',id=old.toString().length+'_'+ok.length;m.onBeforeCompile=(s,r)=>{old&&old.call(m,s,r);Object.assign(s.uniforms,LU);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLW;').replace('#include <project_vertex>','#include <project_vertex>\nvLW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vLW;uniform float uLn;uniform vec4 uLP[${LN}];uniform vec4 uLD[${LN}];uniform vec4 uLC[${LN}];uniform float uLR[${LN}];
vec3 q4lamps(vec3 N,vec3 Vw,vec3 alb,float ro){vec3 o=vec3(0.);for(int i=0;i<${LN};i++){vec4 c=uLC[i];if(c.r+c.g+c.b<.0005)continue;vec3 d=vLW-uLP[i].xyz;float r2=dot(d,d),r=sqrt(r2);d/=max(r,.001);float k=1.;if(uLD[i].w>-.99){k=smoothstep(uLD[i].w,uLP[i].w,dot(d,uLD[i].xyz));if(k<=0.)continue;}k*=c.a/(c.a+r2);k*=smoothstep(uLR[i],uLR[i]*.55,r);float nl=max(dot(N,-d),0.);vec3 h=normalize(Vw-d);float sp=pow(max(dot(N,h),0.),mix(90.,8.,ro))*(1.-ro)*.55*step(.0001,nl);o+=c.rgb*k*(alb*nl+sp);}return o;}`)
 .replace('#include <tonemapping_fragment>','if(uLn>.5)gl_FragColor.rgb+=q4lamps(inverseTransformDirection(normal,viewMatrix),normalize(cameraPosition-vLW),diffuseColor.rgb,roughnessFactor);\n#include <tonemapping_fragment>')};m.customProgramCacheKey=()=>'lp'+id+ok;m.needsUpdate=true}
function LIGHTS(){const w=5.31,nose=[0,-.95,7.40],fA=foil(wing(5.485),.001,1),fF=foil(wing(5.275),.001,1),wi=[5.19,2.165,-3.27],en=Fn(.35,angY(.35,1.62),.03),two=(id,p,d,o)=>[1,-1].map(s=>({id,p:[p[0]*s,p[1],p[2]],d:d&&[d[0]*s,d[1],d[2]],...o})),W=[1,.93,.80],B=[.86,.93,1];
 const rec=F(-1.55,0)[1]+.09,eg=(x,y,z)=>({id:'egress',p:[x,y,z],d:[Math.sign(x)*.42,-.90,0],a:62,c:W,i:6,f:2.2,g:.85,r:9});
 return[{id:'pos',p:[14.20,2.80,-5.68],c:[1,.03,.02],i:3.2,f:.35,g:1.9,r:5,arc:[0,110]},{id:'pos',p:[-14.20,2.80,-5.68],c:[.02,1,.22],i:2.6,f:.35,g:1.9,r:5,arc:[-110,0]},{id:'pos',p:[0,6.44,-23.78],c:[1,.95,.88],i:.5,f:.20,g:1.7,r:4,arc:[110,-110]},
 {id:'white',p:[0,6.90,-21.2],d:[0,1,0],a:128,a2:100,om:1,c:B,i:26,f:3.5,g:4.6,r:45,fl:1},{id:'white',p:[0,-.76,-9.4],d:[0,-1,0],a:108,a2:80,om:1,c:B,i:22,f:2.6,g:4,r:30,fl:1},{id:'red',p:[0,rec,-1.55],d:[0,1,0],a:101,a2:80,om:1,c:[1,.03,.015],i:16,f:1.6,g:3.6,r:18,fl:2},
 ...two('app',[fA[0],fA[1],fA[2]+.05],[0,-.012,1],{a:14,a2:.5,c:W,i:170,f:30,g:4.6,r:140,b:[30,.30]}),...two('flare',[fF[0],fF[1],fF[2]+.05],[0,-.0698-.05,1],{a:21,a2:.5,c:W,i:95,f:24,g:4.0,r:110,b:[17,.30]}),
 {id:'taxi',p:nose,d:[0,-.10,1],a:30,a2:2,c:W,i:40,f:12,g:3.2,r:75,b:[13,.26]},
 ...two('insp',wi,[.93,.055,-.33],{a:22,a2:9,c:W,i:70,f:7,g:1.6,r:14,b:[8,.12]}),...two('insp',en,[.66,.10,-.75],{a:24,a2:12,c:[1,.86,.66],i:15,f:6,g:1.1,r:7,b:[4.2,.08]}),
 ...two('logo',[1.545,6.315,-22.0],[-.62,-.78,.06],{a:40,a2:16,c:[1,.97,.92],i:9,f:3.2,g:1.1,r:6.5,b:[2.6,.10]}),
 ...two('ice',[.46,1.40,6.86],null,{c:W,i:.55,f:.02,g:.75,r:.8}),
 eg(1.44,1.60,3.83),eg(-1.42,1.60,3.75),eg(1.42,1.60,-12.92),eg(-1.42,1.60,-12.92),
 {id:'tips',p:[14.22,2.83,-5.95],c:B,i:16,f:1.6,g:4,r:16,fl:1},{id:'tips',p:[-14.22,2.83,-5.95],c:B,i:16,f:1.6,g:4,r:16,fl:1}]}
/* sky pictures for dusk and night, drawn here */
function skyPic(k){const c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d'),E=k==='nightenv',N=k==='night'||E;g.scale(2,2);const G=g.createLinearGradient(0,0,0,512);
 for(const[a,q]of E?[[0,'#1c2740'],[.35,'#26324f'],[.49,'#3a4867'],[.51,'#14171d'],[1,'#0d0f13']]:N?[[0,'#03060d'],[.30,'#070d1b'],[.46,'#101a30'],[.495,'#26304a'],[.503,'#0a0c10'],[1,'#040506']]:[[0,'#5d5f82'],[.22,'#84788f'],[.38,'#b78f8c'],[.46,'#dba37c'],[.492,'#f0b684'],[.503,'#5c5552'],[.6,'#4c4848'],[1,'#383638']])G.addColorStop(a,q);g.fillStyle=G;g.fillRect(0,0,1024,512);
 const r=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();if(N){for(let i=0;i<150;i++){g.fillStyle=['#ffc27a','#ffe2b0','#ffd08e','#e8f0ff'][i%4];g.globalAlpha=.25+.6*r();g.fillRect(r()*1024,251.5+r()*2.2,1+r()*1.4,1);g.globalAlpha=1}}
 else{const q=g.createRadialGradient(640,250,4,640,250,240);q.addColorStop(0,'rgba(255,226,170,.95)');q.addColorStop(.12,'rgba(255,196,128,.55)');q.addColorStop(1,'rgba(255,170,110,0)');g.fillStyle=q;g.fillRect(0,0,1024,257)}
 g.fillStyle=N?'#070a10':'#4b4346';for(let x=0;x<1024;x+=3){const h=2.2+1.6*Math.sin(x*.021)+1.2*Math.sin(x*.073+2)+r()*1.3;g.fillRect(x,257-h,3,h+1)}
 const t=new(T().CanvasTexture)(c);t.encoding=T().sRGBEncoding;t.mapping=T().EquirectangularReflectionMapping;return t}
function lamps(R3,scene,ext,ap){const L=LIGHTS(),U=n=>new Float32Array(n*4),P=U(LN),D=U(LN),C=U(LN),m=M(),on={},V4=T().Vector4;LU.uLP.value=P;LU.uLD.value=D;LU.uLC.value=C;const Rg=LU.uLR.value=new Float32Array(LN).fill(1);for(const k in m)if(m[k].isMeshStandardMaterial)lampPatch(m[k]);ext.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(q=>q.isMeshStandardMaterial&&lampPatch(q))});lampPatch(ap.ground.material);
 const gc=document.createElement('canvas');gc.width=gc.height=128;{const g=gc.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);for(const[a,b]of[[0,1],[.06,.95],[.12,.50],[.26,.17],[.55,.04],[1,0]])q.addColorStop(a,`rgba(255,255,255,${b})`);g.fillStyle=q;g.fillRect(0,0,128,128)}const gt=new(T().CanvasTexture)(gc),grp=new(T().Group)();grp.name='q4lamps';scene.add(grp);
 L.forEach((l,i)=>{const n=l.d?V(...l.d).normalize():V(0,0,0);l.n=n;Rg[i]=l.r||6;P.set([...l.p,l.d?Math.cos((l.a2||l.a*.45)*PI/180):1],i*4);D.set([n.x,n.y,n.z,l.d?Math.cos(l.a*PI/180):-1],i*4);const s=new(T().Sprite)(new(T().SpriteMaterial)({map:gt,color:new(T().Color)(...l.c.map(q=>Math.min(1,q+.10))),blending:T().AdditiveBlending,depthWrite:false,transparent:true,opacity:0,toneMapped:false}));s.position.set(...l.p).addScaledVector(n,.05);s.visible=false;s.renderOrder=6;grp.add(s);l.s=s;
  if(l.b){const len=l.b[0],r1=Math.tan(l.a*.62*PI/180)*len,g=new(T().CylinderGeometry)(r1,.05,len,40,1,true);g.translate(0,len/2,0);const q=new(T().Mesh)(g,new(T().ShaderMaterial)({transparent:true,depthWrite:false,side:2,blending:T().AdditiveBlending,uniforms:{c:{value:new(T().Color)(...l.c)},k:{value:0},L:{value:len}},vertexShader:'varying float h;varying vec3 n,v;uniform float L;void main(){h=position.y/L;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*vec3(position.x,0.,position.z);v=q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'varying float h;varying vec3 n,v;uniform vec3 c;uniform float k;void main(){float e=abs(dot(normalize(n),normalize(v)));float a=pow(e,1.6)*pow(1.-h,1.7)*smoothstep(0.,.02,h);gl_FragColor=vec4(c,a*k);}'}));q.position.set(...l.p);q.quaternion.setFromUnitVectors(V(0,1,0),n);q.visible=false;q.renderOrder=5;grp.add(q);l.q=q}});
 const day={bg:scene.background,env:scene.environment},sk={};let when='day',t=0;const base={};for(const k of['red','green','lens','lamp','cab','glass'])base[k]={e:m[k].emissive.clone(),i:m[k].emissiveIntensity};
 const env=k=>{if(k==='day')return day;if(!sk[k]){const x=skyPic(k),pm=new(T().PMREMGenerator)(R3);sk[k]={bg:x,env:pm.fromEquirectangular(k==='night'?skyPic('nightenv'):x).texture};pm.dispose()}return sk[k]};
 /* stars */
 const sg=new(T().BufferGeometry)(),sp=[],sc=[];{let q=11;const r=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<900;i++){const y=.05+.93*r()**1.5,a=r()*2*PI,h=Math.sqrt(1-y*y),b=.25+.75*r()**4;sp.push(h*Math.sin(a)*420,y*420,h*Math.cos(a)*420);sc.push(b*.92,b*.96,b)}}sg.setAttribute('position',new(T().Float32BufferAttribute)(sp,3));sg.setAttribute('color',new(T().Float32BufferAttribute)(sc,3));const stars=new(T().Points)(sg,new(T().PointsMaterial)({size:1.7,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,toneMapped:false}));stars.visible=false;grp.add(stars);
 const api={on,grp,list:L,get when(){return when},
  time(k){when=k;const e=env(k),s=ap.sun;stars.visible=k==='night';scene.background=e.bg;scene.environment=e.env;const q={day:[2.05,0xfff1dc,[SUN[0],SUN[1],SUN[2]-6]],dusk:[1.05,0xffb888,[-26,7.5,-24]],night:[.42,0x9db8ff,[-18,26,14]]}[k];s.intensity=q[0];s.color.set(q[1]).convertSRGBToLinear();if(k==='day')s.color.set(q[1]);s.position.set(...q[2]);m.cab.emissive.set(k==='day'?0:0xffc67c);m.cab.emissiveIntensity=k==='night'?.46:.22;m.glass.emissive.set(k==='day'?0:0xffd9a8);m.glass.emissiveIntensity=k==='night'?.035:.02;R3.shadowMap.needsUpdate=true},
  /* call just before and just after drawing, so other pages never see the lamps */
  draw(cam,dt,render){t+=dt;const f1=(()=>{const p=t%1.15;return p<.055||(p>.14&&p<.185)?1:0})(),p2=t%1.2,f2=p2<.34?Math.sin(p2/.34*PI)**.7:0;const K={day:[.35,0,.55],dusk:[.8,.45,.85],night:[1,1,1]}[when],d=V(0,0,0);let any=0;const tall=cam.aspect<1?1.25:1;
   L.forEach((l,i)=>{const a=on[l.id]?(l.fl===1?f1:l.fl===2?f2:1):0;any+=on[l.id]?1:0;C.set([l.c[0]*l.i*a*(when==='day'?.55:1),l.c[1]*l.i*a*(when==='day'?.55:1),l.c[2]*l.i*a*(when==='day'?.55:1),l.f],i*4);d.set(cam.position.x-l.p[0],cam.position.y-l.p[1],cam.position.z-l.p[2]);const r=d.length();d.divideScalar(r||1);let v=1;if(l.om)v=d.dot(l.n)>-.35?1:0;else if(l.d)v=.10+.90*Math.max(0,d.dot(l.n))**1.4;if(l.d&&!l.om&&d.dot(l.n)<-.15)v=0;if(l.arc){const az=Math.atan2(cam.position.x,cam.position.z+6)*180/PI,[p,q]=l.arc,ins=p<q?az>=p-4&&az<=q+4:az>=p-4||az<=q+4;v=ins?1:0}
    l.s.visible=a>.01&&v>.01;l.s.material.opacity=Math.min(1,a*v*K[2]*1.2);const z=l.g*(.35+r*.030)*tall*(when==='day'?.62:1)*(.6+.4*v);l.s.scale.set(z,z,1);if(l.q){l.q.visible=a>0&&K[1]>0;l.q.material.uniforms.k.value=l.b[1]*K[1]}});
   const lit=(k,id,e,i)=>{const o=on[id];m[k].emissive.copy(o?new(T().Color)(e):base[k].e);m[k].emissiveIntensity=o?i:when==='day'?base[k].i:base[k].i*.06};lit('green','pos',0x22ff66,2.2);const r=on.pos||(on.red&&f2>.3);m.red.emissiveIntensity=r?1.6:when==='day'?base.red.i:.03;m.lens.emissiveIntensity=when==='day'?base.lens.i:.03;m.lamp.emissive.set(0xfff0d8);m.lamp.emissiveIntensity=on.app&&on.flare?1.3:on.app||on.flare?.55:0;
   LU.uLn.value=any?1:0;render();LU.uLn.value=0},
  /* leave everything as it was for the other pages */
  rest(){this.time('day');for(const k in base){m[k].emissive.copy(base[k].e);m[k].emissiveIntensity=base[k].i}LU.uLn.value=0}};return api}
/* ---------- daylight apron ---------- */
const SUN=[24,27,24.5];
function apron(scene,R,cb){const sky=tex('sky');const set=()=>{sky.mapping=T().EquirectangularReflectionMapping;scene.background=sky;const pm=new(T().PMREMGenerator)(R);scene.environment=pm.fromEquirectangular(sky).texture;cb&&cb()};sky.image&&sky.image.width?set():sky.on.push(set);
 const a=tex('apron');a.wrapS=a.wrapT=T().RepeatWrapping;a.repeat.set(36,36);const mt=new(T().MeshStandardMaterial)({map:a,roughness:.93,envMapIntensity:.55,transparent:true});
 mt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat d=length(vW.xz-vec2(0.,-6.));gl_FragColor.a*=1.-smoothstep(70.,175.,d);')
  .replace('#include <map_fragment>',`#include <map_fragment>
  {vec2 q=vW.xz-vec2(0.,-6.);float n=texture2D(map,vUv*.13).r;diffuseColor.rgb*=.80+.42*n;
  float l=smoothstep(.10,.085,abs(q.x))*step(-60.,q.y);float e=smoothstep(.25,.235,abs(q.x));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05),e*.55);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.52,.03),l*.88*(.7+.4*n));
  float st=smoothstep(.10,.085,abs(q.y-13.24))*step(abs(q.x),2.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.52,.03),st*.88);
  /* soft contact shade under the aircraft */
  float f=exp(-pow(q.x/2.1,2.))*smoothstep(-16.,-9.,q.y)*smoothstep(16.5,10.,q.y);float w=exp(-pow((q.y+.2)/2.2,2.))*smoothstep(15.5,9.,abs(q.x))*.5;
  float t=0.;vec2 m=vec2(abs(q.x)-4.6,q.y+.8);t=exp(-dot(m*vec2(1.,1.6),m*vec2(1.,1.6))*5.);vec2 nn=q-vec2(0.,13.24);t+=.8*exp(-dot(nn,nn)*13.);diffuseColor.rgb*=1.-.42*f;diffuseColor.rgb*=1.-.30*w;diffuseColor.rgb*=1.-.62*clamp(t,0.,1.);}`)};
 const p=new(T().Mesh)(new(T().PlaneGeometry)(360,360),mt);p.rotation.x=-PI/2;p.position.y=GY;p.receiveShadow=true;p.renderOrder=-1;scene.add(p);
 const sun=new(T().DirectionalLight)(0xfff1dc,2.05);sun.position.set(SUN[0],SUN[1],SUN[2]-6);sun.target.position.set(0,1,-6);scene.add(sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:18,bottom:-18,near:4,far:80});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=2.5;scene.add(sun);return{ground:p,sun}}
return{lamps,LIGHTS,BAY,wheel2,mainGear,panes,pane,gears,wheel,blade,patch,ori,ctr,angY,surf3,WL,WT,F,fuv,exterior,geos,spin,apron,prop,M,tex,merge,rod,lat,rbox,put,grid,both,mir,F,Fn,wing,foil,fin,stab,N,nPt,race,KY,GY,lerp,S,soft,V}
})();
