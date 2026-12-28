// GLSL for theatre.js. World space is the stage: x right, y down, z at the player, 1000 units tall.
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler3D;
#define D 2600.
`;
const NOISE = `
float h1(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
uniform sampler3D nz; // smooth value noise that repeats every 16: value, then gradient
vec4 nx(vec3 p){ return texture(nz,p*.0625); }
float vn(vec3 p){ return texture(nz,p*.0625).r; }
float fbm(vec3 p){ return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3+1.)*.08; }`;
const LIGHT = `
const vec3 L=normalize(vec3(-.42,-.70,.66));
uniform vec3 blood; // linear
// The room as a wet thing sees it: teal tiles, a red floor, a cluster of surgical bulbs and a strip light.
vec3 env(vec3 d, float ro){
 float up=smoothstep(.35,-.7,d.y), dn=smoothstep(.0,.7,d.y);
 vec3 c=mix(vec3(.085,.17,.165),vec3(.02,.045,.05),up); c=mix(c,blood*.55,dn); c*=.75+.5*max(d.z,0.);
 vec3 x=normalize(cross(L,vec3(0,1,0))), y=cross(x,L); float f=dot(d,L);
 if(f>0.){ vec2 q=vec2(dot(d,x),dot(d,y))/f; float s=.03+ro*.42, g=0.;
  for(int i=0;i<7;i++){ float a=float(i)*1.0471976; vec2 o=i==6?vec2(0):vec2(cos(a),sin(a))*.215; g+=smoothstep(.088+s,.088-min(s,.08),length(q-o)); }
  c+=vec3(1.,.93,.80)*g*mix(11.,.9,smoothstep(0.,.55,ro)); }
 float w=smoothstep(.10+ro*.5,.02,abs(d.x*.8+d.z*.25-.82))*smoothstep(.85,.35,abs(d.y+.12)); c+=vec3(.55,.85,.95)*w*mix(2.6,.6,ro);
 return c; }
vec3 lit(vec3 N, vec3 V, vec3 al, float gloss, float thick, float ao, float mat, float sh, float sss){
 float nl=dot(N,L), nv=clamp(dot(N,V),0.,1.);
 vec3 w=mix(vec3(.05),vec3(.62,.26,.20),sss), dif=clamp((nl+w)/(1.+w),0.,1.); dif*=dif*.6+.4;
 vec3 shc=mix(mix(vec3(.10),vec3(.40,.07,.06),sss),vec3(1.),sh);
 vec3 amb=mix(vec3(.20,.31,.33),vec3(.17,.22,.23),N.y*.5+.5)+blood*.55*smoothstep(-.1,1.,N.y)+vec3(.20,.19,.20)*max(N.z,0.);
 vec3 aoc=pow(vec3(ao),mix(vec3(1.5),vec3(.85,1.6,1.7),sss));
 vec3 c=al*(dif*shc*vec3(1.62,1.48,1.30)+amb*aoc*.95);
 c+=al*vec3(1.25,.30,.20)*sss*(1.-thick)*(.30+.9*pow(clamp(dot(V,-normalize(L-N*.6)),0.,1.),2.)); // light through thin meat
 float rim=pow(1.-nv,3.2); c+=(vec3(.22,.46,.50)*smoothstep(.5,-.8,N.y)+blood*.5*smoothstep(-.1,.9,N.y))*rim*ao*(.35+gloss);
 float ro=mix(.75,.10,gloss), F=mix(.045,.75,step(1.5,mat)); F+=(1.-F)*pow(1.-nv,5.)*.7*gloss;
 vec3 e=env(reflect(-V,N),ro)*mix(.3,1.,sh)*mix(.5,1.,ao);
 if(mat>1.5) c=c*.25+al*e*1.7; else c+=e*F*(.35+gloss*1.25);
 return c; }`;
const DEFORM = `
uniform vec4 ring[12]; uniform vec4 dent[6]; uniform float beat, jaw; uniform int kind;
float ringAt(float a){ float t=a/6.2831853*48.; t=mod(t+48.,48.); int i=int(t), j=(i+1)%48; return mix(ring[i/4][i%4],ring[j/4][j%4],fract(t)); }
vec3 bodyWarp(vec3 p){
 float r=length(p.xy), w=smoothstep(.05,.7,r)*(1.-.65*smoothstep(.85,1.3,-p.y));
 p.xy*=1.+ringAt(atan(p.y,p.x))*w; p*=1.+beat*.022*(1.-.5*smoothstep(.8,1.2,-p.y)); p.z*=1.+beat*.05;
 float f=smoothstep(-.15,.4,p.z);
 for(int i=0;i<6;i++){ vec4 q=dent[i]; if(q.z<=0.) continue; vec2 e=p.xy-q.xy; float d=length(e), g=exp(-d*d*13.);
  float k=q.z*exp(-q.w*7.)*cos(q.w*19.); p.z-=k*g*.42*f; p.xy+=e*g*k*.55; p.z+=q.z*.055*sin(d*19.-q.w*30.)*exp(-d*3.-q.w*4.5)*f; }
 return p; }`;
export const OBJ_VS = HEAD + DEFORM + `
layout(location=0) in vec3 pos; layout(location=1) in vec3 nrm; layout(location=2) in vec3 col; layout(location=3) in vec4 mix_;
uniform mat4 M, S; uniform mat3 Nm; uniform float w, bend; uniform vec3 b0, b1, b2; uniform vec2 rad; uniform bool toLamp;
out vec3 vP, vN, vC, vR; out vec4 vM;
void main(){
 vec3 p=pos, n=nrm;
 if(kind==1){ vec3 t=normalize(abs(n.y)>.9?cross(n,vec3(1,0,0)):cross(n,vec3(0,1,0))), b=cross(n,t); float e=.012;
  vec3 a=bodyWarp(p); n=normalize(cross(bodyWarp(p+t*e)-a,bodyWarp(p+b*e)-a)); if(dot(n,nrm)<0.) n=-n; p=a; }
 else if(kind==2){ float k=smoothstep(.30,.62,p.y)*smoothstep(.80,.70,p.y)*smoothstep(-.1,.3,p.z)*smoothstep(.62,.4,abs(p.x)); p.y+=jaw*.17*k; }
 else if(kind==3){ // leech: bend along its length
  float a=bend*p.x, c=cos(a), s=sin(a); vec2 q=vec2(p.x*(1.-abs(a)*.12),0)+vec2(-s,c)*p.y; q.y+=p.x*a*.45; p.xy=q; n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y); }
 if(kind==6){ // tube along a curve
  float t=pos.x, u=1.-t; vec3 c=b0*u*u+b1*2.*u*t+b2*t*t, d=normalize((b1-b0)*u+(b2-b1)*t), x=normalize(cross(d,vec3(0,0,1))), y=cross(x,d);
  n=x*nrm.x+y*nrm.y; float r=mix(rad.x,rad.y,t); float cap=pos.y, cr=sqrt(1.-cap*cap); p=c+n*r*cr+d*cap*r; n=n*cr+d*cap; vP=p; vN=n; }
 else { vP=(M*vec4(p,1)).xyz; vN=normalize(Nm*n); }
 vR=pos; vC=col; vM=mix_;
 if(toLamp) gl_Position=S*vec4(vP,1);
 else gl_Position=vec4((vP.x-w*.5)/(w*.5),-(vP.y-500.)/500.,.3462-.0011111*vP.z,(D-vP.z)/D); }`;
export const DEPTH_FS = `#version 300 es
precision highp float; out vec4 o; void main(){ o=vec4(1); }`;
export const OBJ_FS = HEAD + NOISE + LIGHT + `
in vec3 vP, vN, vC, vR; in vec4 vM; out vec4 o;
uniform int kind; uniform float w, time, wear, fever, glow; uniform mat4 S; uniform sampler2DShadow shadow; uniform sampler2D soak; uniform mat3 Rot;
uniform vec4 mouth; uniform vec4 zit; uniform mat3 Nm; uniform vec4 tint; uniform vec4 look; uniform vec2 lids; uniform float pupil, hurtEye;
float shade(vec3 P, vec3 N){ vec4 q=S*vec4(P+N*7.,1); vec3 c=q.xyz*.5+.5; if(any(lessThan(c,vec3(0)))||any(greaterThan(c,vec3(1)))) return 1.; float s=0., r=.0024;
 float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*6.283; mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));
 for(int i=0;i<8;i++){ float k=float(i)*2.4; s+=texture(shadow,vec3(c.xy+m*vec2(cos(k),sin(k))*r*sqrt(float(i)+.5)*.6,c.z-.0022)); } return s/8.; }
vec3 bump(vec3 N, float h){ vec3 a=dFdx(vP), b=dFdy(vP), r1=cross(b,N), r2=cross(N,a); float d=dot(a,r1); vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(max(abs(d),1e-4)*N-g); }
float ridge(float x){ x=1.-abs(x*2.-1.); x*=x*x; return x*x; }
float ridgeD(float v){ float x=1.-abs(v*2.-1.), y=x*x; return y*y*x*-12.*sign(v-.5); }
vec3 tilt(vec3 N, vec3 g){ g=g*Rot; return normalize(N-(g-N*dot(g,N))); } // lean a normal by a gradient in model space
// Lips and what is behind them. mouth: centre x, corner y, half width, openness.
vec2 gape(float x){ float u=(x-mouth.x)/mouth.z, c=1.-u*u, k=kind==2?-.05:.075; return vec2(mouth.y-c*(k+mouth.w*.055), mouth.y+c*(kind==2?.085+mouth.w*.30:.012+mouth.w*.40)); }
float teeth(vec3 q, out float id){ float n=kind==2?8.:6., cw=mouth.z*2./n, x=q.x-mouth.x+mouth.z; id=clamp(floor(x/cw),0.,n-1.); float xc=mouth.x-mouth.z+(id+.5)*cw; vec2 g=gape(xc);
 float j=fract(sin(id*7.7+2.)*43.7); if(kind==1&&id==4.) return 1.; if(kind==2){ float th=.13+.06*j, v=clamp((q.y-g.x+.03)/th,0.,1.); vec3 e=abs(q-vec3(xc,g.x+th*.5-.03,-.07))-vec3(cw*.46*(1.-v*.85),th*.5,.03*(1.-v*.6)); return length(max(e,0.))+min(max(e.x,max(e.y,e.z)),0.)-.008; }
 float th=.115+.035*j; vec3 e=abs(q-vec3(xc,g.x+th*.5-.035,-.075))-vec3(cw*.36,th*.5-.02,.02); return length(max(e,0.))-.026; }
float cave(vec3 q, out int m){ vec2 g=gape(q.x); float dep=-q.z, a=min(q.y-g.x+dep*.35+.01,g.y+dep*.45+.01-q.y); a=min(a*.8,min((mouth.z*1.12-abs(q.x-mouth.x))*.7,q.z+.55)); m=0; float id, t=teeth(q,id); if(t<a){ a=t; m=1; }
 vec2 c=gape(mouth.x); float H=c.y-c.x; vec3 r=vec3(mouth.z*.62,.03+H*.30,.24), k=(q-vec3(mouth.x+.02,c.y+.02-H*.02,-.27))/r; float l=length(k); float tg=(l-1.)*min(r.y,r.z)+.012*exp(-abs(q.x-mouth.x-.02)*50.); if(tg<a){ a=tg*.8; m=2; } return a; }
vec4 insideMouth(vec3 q, vec3 rd){ int m=0; float t=0., d=0.; vec3 p=vec3(q.xy,0); for(int i=0;i<34;i++){ d=cave(p,m); if(d<.0015) break; t+=d; p+=rd*d; if(t>1.4) break; }
 int z; vec2 e=vec2(.004,0); vec3 n=normalize(vec3(cave(p+e.xyy,z)-cave(p-e.xyy,z),cave(p+e.yxy,z)-cave(p-e.yxy,z),cave(p+e.yyx,z)-cave(p-e.yyx,z))); if(m==0) n=-n*sign(dot(n,rd));
 vec3 al=m==1?(kind==2?vec3(.86,.70,.28):vec3(.90,.84,.66)):m==2?vec3(.78,.17,.22):vec3(.24,.012,.03); if(m==1) al*=mix(1.,.55,smoothstep(.02,-.0,p.y-gape(p.x).x)); float dep=clamp(1.+p.z*2.1,.05,1.);
 vec3 N=normalize(transpose(Rot)*n); return vec4(lit(N,vec3(0,0,1),al,m==0?.55:.9,.8,dep*dep,1.,mix(.25,1.,dep),.5)*mix(.35,1.,dep),1); }
float seg(vec2 p, vec2 a, vec2 b, out float t){ vec2 q=p-a, d=b-a; t=clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*t); }
void stitch(vec2 p, vec2 a, vec2 b, float n, inout vec3 al, inout float h, inout float gl){ float t, d=seg(p,a,b,t); if(d>.12) return; h-=.020*exp(-d*d*900.); al=mix(al,al*vec3(.45,.2,.3),exp(-d*d*700.)); vec2 u=normalize(b-a); float s=(fract(t*n)-.5)/n*length(b-a), c=dot(p-a-(b-a)*t,vec2(-u.y,u.x)); float k=length(vec2(s,max(abs(c)-.055,0.))); float m=smoothstep(.0135,.009,k)*step(.001,t)*step(t,.999); al=mix(al,vec3(.012),m); h+=m*.014; gl=mix(gl,.3,m); }
void plaster(vec2 p, vec2 c, float r, inout vec3 al, inout float h, inout float gl, inout float ss){ p-=c; for(int i=0;i<2;i++){ float a=r+(i==0?.78:-.78); vec2 q=vec2(cos(a)*p.x+sin(a)*p.y,-sin(a)*p.x+cos(a)*p.y); vec2 e=abs(q)-vec2(.155,.02); float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.045; float m=smoothstep(.006,-.006,d); if(m>0.){ vec2 f=fract(q*34.)-.5; float hole=smoothstep(.2,.14,length(f))*step(abs(q.x)-.05,.12)*step(.065,abs(q.x)); vec3 k=mix(vec3(.80,.50,.32),vec3(.90,.74,.60),step(abs(q.x),.06)); al=mix(al,k*(1.-.45*hole),m); h=mix(h,.028-hole*.004,m); gl=mix(gl,.22,m); ss=mix(ss,.3,m); } } float b=smoothstep(.05,.02,length(p)+.01*sin(atan(p.y,p.x)*5.)); al=mix(al,blood*.6,b); }
void main(){
 vec3 N=normalize(vN), V=normalize(vec3(w*.5,500.,D)-vP); if(dot(N,V)<0.&&kind!=4) N=-N; vec3 al=vC*vC, P=vP; float ao=vM.x, th=vM.y, mat=vM.z, gl=vM.w, ss=mat<.5?1.:0., h=0.;
 if(kind==1){ vec3 r=vR; vec2 g=gape(r.x); float s=min(r.y-g.x,g.y-r.y), ex=mouth.z-abs(r.x-mouth.x); bool front=r.z>.2;
  if(front&&ex>0.&&s>0.){ vec3 rd=normalize(Rot*-V); rd=normalize(rd*vec3(1,1,1)); o=vec4(insideMouth(r,rd).rgb,P.z*.001); return; }
  al*=mix(vec3(1),tint.rgb,tint.a); float yel=smoothstep(.25,.5,al.g), below=smoothstep(-1.0,-.8,r.y);
  // marbling, pores and little vessels
  vec4 a=nx(r*5.), b=nx(r*10.3+7.), c=nx(r*21.+3.), wp=nx(r*2.7+3.), pr=nx(r*44.); vec3 q=r*2.6+wp.gba*.55; vec4 v1=nx(q), v2=nx(q*2.3+5.); float n1=a.r*.5+b.r*.3+c.r*.2, n2=pr.r, R1=ridge(v1.r), R2=ridge(v2.r);
  float ve=smoothstep(.45,.95,R1)*(1.-yel), vs=smoothstep(.5,.97,R2)*.6*(1.-yel);
  al*=mix(.40+.92*n1,.8+.3*n1,yel); al=mix(al,vec3(.13,.010,.050),(ve*.60+vs*.42)*below); al=mix(al,al*vec3(1.35,1.1,1.05)+vec3(.05,.005,.01),smoothstep(.5,.8,wp.r)*.5*(1.-yel));
  vec3 G=a.gba*.105+b.gba*.115+c.gba*.075+pr.gba*.13+(v1.gba*.060*ridgeD(v1.r)+v2.gba*.040*ridgeD(v2.r))*(1.-yel*.7);
  if(front){ // lips
   float od=max(-s,-ex*.9); float lip=smoothstep(.075,.0,od)*step(0.,max(od,.0001)); h+=.017*sin(clamp(1.-od/.075,0.,1.)*2.6); al=mix(al,vec3(.42,.020,.055),lip*.75); gl=mix(gl,.92,lip); ao*=mix(1.,.45,smoothstep(.018,0.,od));
   if(wear>.12) stitch(r.xy,vec2(-.60,.62),vec2(-.18,.84),5.,al,h,gl); if(wear>.3) stitch(r.xy,vec2(.62,-.56),vec2(.82,-.10),5.,al,h,gl); if(wear>1.) stitch(r.xy,vec2(.18,.62),vec2(.42,.80),4.,al,h,gl);
   if(wear>.45){ float b=smoothstep(.17,.05,length((r.xy-vec2(-.70,.26))*vec2(1.,1.3))+n1*.06); al=mix(al,vec3(.10,.02,.20),b*.75); }
   if(wear>.2) plaster(r.xy,vec2(-.56,-.56),-.5,al,h,gl,ss); if(wear>.75) plaster(r.xy,vec2(.10,.80),.3,al,h,gl,ss);
   if(zit.z>0.){ float zd=length(r.xy-zit.xy)/zit.z; al=mix(al,vec3(.95,.13,.13),smoothstep(2.4,.9,zd)*.8); h+=.05*exp(-zd*zd*.9); }
   vec4 sk=texture(soak,r.xy*vec2(.36,.36)+.5); float a=smoothstep(.22,.62,sk.a+n2*.10); if(a>0.){ vec3 k=sk.rgb/max(sk.a,.01); al=mix(al,k*k*.55,a*.88); gl=mix(gl,1.,a); h=h*(1.-a*.7)+smoothstep(.2,.9,sk.a)*.016; } }
  gl*=.86+.3*n1; N=tilt(N,G*(1.-.8*clamp(h*30.,0.,1.))); N=bump(N,h*200.); }
 else if(kind==2){ vec3 r=vR; vec2 g=gape(r.x); float s=min(r.y-g.x,g.y-r.y), ex=mouth.z-abs(r.x-mouth.x); bool front=r.z>.24&&r.y<.8&&mat<.5; vec4 a=nx(r*7.), b=nx(r*15.), c=nx(r*46.); float n1=a.r*.6+b.r*.4;
  if(front&&ex>0.&&s>0.){ o=vec4(insideMouth(r,normalize(Rot*-V)).rgb,P.z*.001); return; }
  if(mat<.5){ float sp=smoothstep(.62,.72,vn(r*13.)); al*=.72+.62*n1; al=mix(al,vec3(.045,.13,.012),sp*.35); al=mix(al,vec3(.50,.10,.06),smoothstep(.12,.9,r.z)*smoothstep(-.2,.1,r.y)*.25*smoothstep(.3,.0,abs(r.x))); if(front){ float od=max(-s,-ex); float lp=smoothstep(.06,0.,od); al=mix(al,vec3(.16,.10,.03),lp*.7); h+=.02*sin(clamp(1.-od/.06,0.,1.)*2.6); ao*=mix(1.,.5,smoothstep(.02,0.,od)); } N=tilt(N,a.gba*.14+b.gba*.16+c.gba*.20); N=bump(N,h*88.); ss=.8; }
  else { float c=vn(r*vec3(90.,90.,90.)); h=c*.004+fbm(r*8.)*.02; al*=.8+.4*fbm(r*7.); N=bump(N,h*88.); } }
 else if(kind==4){ // eyeball: look is where it points, w the spiral
  vec3 n=normalize(vR), g=normalize(look.xyz); float a=acos(clamp(dot(n,g),-1.,1.)), I=.50; vec3 u=normalize(cross(g,vec3(0,1,.01))), v=cross(g,u); float t=atan(dot(n,v),dot(n,u));
  float vv=1.-abs(vn(n*5.+fbm(n*4.)*1.4)*2.-1.); al=mix(tint.rgb,vec3(.75,.05,.05),smoothstep(.86,.98,vv)*smoothstep(I+.12,I+.75,a)*.8); al=mix(al,vec3(.80,.28,.25),smoothstep(1.0,1.55,a)*.7); al=mix(al,vec3(.55,.01,.02),hurtEye*(.35+.5*vv));
  if(look.w>.5){ float sp=sin(t+a*15.-time*13.); al=mix(al,vec3(.01),smoothstep(.0,.25,sp)*step(a,1.3)); }
  else { float ir=smoothstep(I+.02,I-.02,a), fi=vn(vec3(cos(t)*9.,sin(t)*9.,a*5.)); vec3 ic=mix(vec3(.02,.17,.15),vec3(.16,.62,.50),fi)*mix(1.5,.5,smoothstep(I*.45,I,a)); if(tint.a>.5) ic=mix(vec3(.60,.12,.0),vec3(.95,.55,.05),fi); ic=mix(ic,vec3(.004,.02,.02),smoothstep(I*.80,I,a)); al=mix(al,ic,ir);
   float pa=tint.a>.5?length(vec2(dot(n,u)*3.0,dot(n,v)*.95)):a; al=mix(al,vec3(.002),smoothstep(pupil+.02,pupil-.02,pa)); N=normalize(mix(N,N+.0*V,ir)); }
  float up=atan(-vR.y,vR.z), lo=atan(vR.y,vR.z); ao=mix(.42,1.,smoothstep(0.,.55,lids.x-up))*mix(.55,1.,smoothstep(0.,.45,lids.y-lo)); gl=1.; ss=.35; th=.8; mat=1.; }
 else if(kind==5){ float up=atan(-vR.y,vR.z), lo=atan(vR.y,vR.z); float e=max(up-lids.x,lo-lids.y); if(e<0.||vR.z<-.25) discard; al=tint.rgb*(.8+.4*fbm(vR*4.)); al*=mix(.45,1.,smoothstep(0.,.10,e)); N=bump(N,(sin(clamp(e*14.,0.,1.57))*.03-abs(sin(e*16.))*.008)*60.); gl=.8; ss=1.; th=.4; ao=.9; mat=0.; }
 else if(kind==6){ al=tint.rgb*(.8+.4*fbm(P*.05)); float rg=sin(vR.x*look.x); N=bump(N,rg*look.y+fbm(P*.09)*2.); gl=tint.a; ss=look.z; th=.35; ao=1.; mat=1.-look.z; }
 else if(kind==7){ vec3 n=normalize(vR); float tp=smoothstep(.45,.80,n.z), n1=fbm(n*4.+3.); al=mix(vec3(.85,.10,.10),mix(vec3(.95,.62,.40),vec3(.86,.84,.22),zit.w),tp)*(.8+.4*n1); al=mix(al,vec3(.95,.93,.62),smoothstep(.93,.985,n.z)*zit.w); N=bump(N,n1*4.); gl=.98; ss=1.; th=mix(.6,.05,tp); ao=mix(.55,1.,smoothstep(-.1,.5,n.z)); mat=0.; al*=1.+tp*zit.w*.35; }
 else if(kind==8){ al=tint.rgb; gl=1.; ss=1.; th=.1; ao=1.; mat=0.; }
 else if(kind==3){ al*=.75+.5*fbm(vR*vec3(9.,14.,14.)); al=mix(al,vec3(.42,.02,.05),tint.a*ss*.75*smoothstep(.1,.5,vR.x)); th*=1.-tint.a*.5; N=bump(N,sin(vR.x*62.)*1.3*ss+vn(vR*30.)*.8*ss); }
 else { al*=tint.rgb*(.9+.2*fbm(vR*6.)); if(mat>1.5&&mat<2.5) N=bump(N,vn(vR*vec3(60.,60.,60.))*.5); }
 float sh=shade(P,N); vec3 c;
 if(mat>2.5) c=al*vec3(9.,8.2,6.6)*glow; else c=lit(N,V,al,clamp(gl,0.,1.),th,ao,mat,sh,ss);
 if(kind==0&&glow>1.5&&mat<2.5) c+=al*glow*.10;
 if(kind==1) c+=al*vec3(1.,.12,.10)*fever*(.5+.5*sin(time*18.))*.55;
 o=vec4(c,P.z*.001); }`;
export const FULL_VS = `#version 300 es
in vec2 q; out vec2 uv; void main(){ uv=q*.5+.5; gl_Position=vec4(q,0,1); }`;
// The wall, painted once per resize: albedo + gloss, then height-derived normal + occlusion.
export const WALL_FS = HEAD + NOISE + `
in vec2 uv; layout(location=0) out vec4 A; layout(location=1) out vec4 B; uniform float w; uniform vec2 px;
float crack(vec2 p, float s){ float m=9.; vec2 i=floor(p*s); float a=9., b=9.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=i+vec2(x,y); vec2 o=g+vec2(h1(vec3(g,1.)),h1(vec3(g,2.))); float d=length(o-p*s); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return b-a; }
float tile(vec2 X, out vec2 id, out float e){ vec2 q=(X-vec2(w*.5,4.))/92.; float row=floor(q.y); q.x+=mod(row,2.)*.5; id=floor(q); vec2 f=abs(fract(q)-.5)*92.; vec2 d=f-(vec2(46.)-7.); e=length(max(d,0.))+min(max(d.x,d.y),0.)-4.; return smoothstep(1.5,-5.,e); }
float height(vec2 X){ vec2 id; float e, t=tile(X,id,e); float r=h1(vec3(id,3.)); float H=t*6.+(h1(vec3(id,5.))-.5)*2.*t; vec2 q=(X-vec2(w*.5,4.)-id*92.)/92.; H+=t*(q.x*(r-.5)+q.y*(h1(vec3(id,7.))-.5))*2.6; H+=t*fbm(vec3(X*.012,1.))*2.6; H+=(1.-t)*fbm(vec3(X*.12,2.))*1.6; if(r>.80){ float c=crack(X+fbm(vec3(X*.03,4.))*30.,.018); H-=t*2.4*smoothstep(.055,.0,c); } if(h1(vec3(id,9.))>.93) H-=t*4.*smoothstep(.45,.55,fbm(vec3(X*.022,8.))); return H; }
void main(){ vec2 X=vec2(uv.x*w,(1.-uv.y)*1000.)*1.13-vec2(w,1000.)*.065; vec2 id; float e, t=tile(X,id,e), r=h1(vec3(id,3.)), n=fbm(vec3(X*.006,1.)), n2=fbm(vec3(X*.04,5.)), E=1.3;
 float hx=height(X+vec2(E,0))-height(X-vec2(E,0)), hy=height(X+vec2(0,E))-height(X-vec2(0,E)); vec3 N=normalize(vec3(-hx/(2.*E),-hy/(2.*E),1.));
 vec3 c=mix(vec3(.105,.315,.285),vec3(.17,.43,.375),h1(vec3(id,5.))); if(r<.07) c=vec3(.05,.17,.17); if(r>.965) c=vec3(.62,.60,.46); c*=.80+.42*n2;
 vec3 gr=vec3(.055,.060,.050)*(.6+.8*n2); c=mix(gr,c,t); float gl=mix(.12,.86,t)*(1.-.45*smoothstep(.45,.75,n2));
 if(r>.80){ float k=crack(X+fbm(vec3(X*.03,4.))*30.,.018); c=mix(c,vec3(.02,.025,.02),smoothstep(.055,.0,k)*t*.85); }
 // age: soot from above, damp from below, rust under the hooks
 float st=fbm(vec3(X.x*.035,X.y*.0035,3.)); c*=mix(1.,.42,smoothstep(.45,.80,st)*smoothstep(700.,0.,X.y)); c*=mix(vec3(1.),vec3(.36,.24,.17),smoothstep(620.,1010.,X.y+n*260.)*.85); c=mix(c,vec3(.16,.055,.018),smoothstep(.55,.78,fbm(vec3(X*.009,11.)))*.45); gl*=mix(1.,.5,smoothstep(.45,.8,st));
 // stains nobody could shift
 float s=0.; for(int i=0;i<7;i++){ float f=float(i); vec2 o=vec2(w*(i<4?mix(.03,.24,h1(vec3(f,1.,8.))):mix(.76,.97,h1(vec3(f,1.,8.)))),140.+680.*h1(vec3(f,2.,8.))), p=X-o; float R=26.+60.*h1(vec3(f,3.,8.)), a=atan(p.y,p.x), k=R*(.55+.75*vn(vec3(cos(a)*2.4,sin(a)*2.4,f*5.))+.55*pow(vn(vec3(cos(a)*7.,sin(a)*7.,f)),3.)); float b=smoothstep(k,k*.86,length(p)); float cx=p.x/(R*.30), ci=floor(cx), l=R*(1.+4.5*h1(vec3(ci,f,4.))); if(abs(p.x)<R*.62&&p.y>0.) b=max(b,smoothstep(.36,.22,abs(fract(cx)-.5))*smoothstep(l,l*.96,p.y)); s=max(s,b*(.55+.45*h1(vec3(f,6.,6.)))); }
 float dr=.55+.6*n2; c=mix(c,vec3(.10,.010,.010)*dr+vec3(.03,.0,.0),s*.88*mix(.8,1.,t)); gl=mix(gl,.55,s);
 A=vec4(sqrt(c),gl); B=vec4(N.xy*.5+.5,mix(.45,1.,smoothstep(5.,-3.,e)),1.); }`;
export const ROOM_FS = HEAD + NOISE + LIGHT + `
in vec2 uv; out vec4 o; uniform sampler2D A, B, soak; uniform mat4 S; uniform sampler2DShadow shadow; uniform float w, time, flick; uniform vec2 lampAt; uniform vec3 shut;
void main(){ vec3 P=vec3(uv.x*w,(1.-uv.y)*1000.,-200.); vec2 c0=vec2(w*.5,500.); P.xy=c0+(P.xy-c0)*(D+200.)/D; vec3 V=normalize(vec3(c0,D)-P);
 vec4 a=texture(A,uv), b=texture(B,uv); vec3 N=vec3(b.xy*2.-1.,0.); N.z=sqrt(max(0.,1.-dot(N.xy,N.xy))); vec3 al=a.rgb*a.rgb; float gl=a.a, ao=b.z;
 vec2 e=vec2(1./float(textureSize(soak,0).x),1./float(textureSize(soak,0).y)); vec4 s=texture(soak,uv); float k=smoothstep(.20,.50,s.a); if(k>0.){ vec2 g=vec2(texture(soak,uv+vec2(e.x,0)).a-texture(soak,uv-vec2(e.x,0)).a,texture(soak,uv-vec2(0,e.y)).a-texture(soak,uv+vec2(0,e.y)).a); N=normalize(mix(N,vec3(N.xy*.35-g*1.9,1.),k)); vec3 q=s.rgb/max(s.a,.01); al=mix(al,q*q*mix(.75,.36,smoothstep(.4,1.,s.a)),k*.96); gl=mix(gl,1.,k); ao=mix(ao,1.,k); }
 vec4 q=S*vec4(P,1); vec3 c=q.xyz*.5+.5; float sh=0.; for(int i=0;i<12;i++){ float t=float(i)*2.4, r=.0095*sqrt((float(i)+.5)/12.); sh+=texture(shadow,vec3(c.xy+vec2(cos(t),sin(t))*r,c.z-.002)); } sh/=12.;
 vec3 l=lit(N,V,al,gl,1.,ao,0.9,sh,0.); vec2 d=(P.xy-lampAt); float pool=exp(-dot(d*vec2(1.,.82),d*vec2(1.,.82))/(460.*460.)); l*=mix(vec3(.10,.15,.19),vec3(.98,.90,.78),pool)*flick; l*=mix(1.,.55,smoothstep(.35,.62,abs(uv.x-.5)));
 o=vec4(l,P.z*.001); }`;
export const DROP_VS = `#version 300 es
in vec2 q; in vec4 a; in vec4 b; uniform float w; out vec2 p; flat out float k; flat out float m; flat out float rr;
void main(){ p=q; k=a.w; m=b.w; rr=a.z; vec2 u=b.xy, v=vec2(-u.y,u.x); float s=1.+(b.z-1.)*(m<.5?.38:1.); vec2 o=(u*q.y*s+v*q.x/sqrt(s))*a.z*2.1; vec2 c=a.xy+o; gl_Position=vec4(c.x/w*2.-1.,1.-c.y/500.,0,1); }`;
export const DROP_FS = `#version 300 es
precision highp float; in vec2 p; flat in float k; flat in float m; flat in float rr; out vec4 o;
void main(){ float t=.5-.5*p.y; vec2 q=vec2(p.x*(1.+.9*t*t*step(m,.5)),p.y); float d=dot(q,q); if(d>1.) discard; float f=(1.-d)*(1.-d)*1.25; o=vec4(k<.5?f:0.,k>.5&&k<1.5?f:0.,k>1.5?f:0.,m>1.5?f:0.); }`;
export const SOAK_FS = HEAD + NOISE + `
in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float time, rate;
void main(){ vec4 c=texture(t,uv); float col=floor(uv.x/px.x/3.), sp=h1(vec3(col,2.,1.)); float th=.50+.45*h1(vec3(col,floor(time*.6),3.)); vec4 a=texture(t,uv+vec2((vn(vec3(uv*40.,time*.2))-.5)*px.x*1.2,px.y*(1.+sp*1.4))*rate); if(a.a>th&&sp>.45) c=max(c,a*.994);
 float r=h1(vec3(gl_FragCoord.xy,fract(time)*91.)); c-=step(r,.045)*vec4(c.rgb/max(c.a,.02),1.)/255.*1.2; o=max(c,0.); }`;
export const STAMP_VS = `#version 300 es
in vec2 q; uniform vec4 at; uniform vec2 dir, asp; out vec2 p; void main(){ p=q; vec2 u=dir, v=vec2(-u.y,u.x); vec2 x=at.xy+(u*q.x*at.w+v*q.y)*at.z*asp; gl_Position=vec4(x.x*2.-1.,x.y*2.-1.,0,1); }`;
export const STAMP_FS = HEAD + NOISE + `
in vec2 p; out vec4 o; uniform vec3 ink; uniform float seed, amt;
void main(){ float a=atan(p.y,p.x), r=length(p), k=.30+.24*vn(vec3(cos(a)*1.6,sin(a)*1.6,seed))+.42*pow(vn(vec3(cos(a)*5.5,sin(a)*5.5,seed+4.)),3.5); float b=smoothstep(k,k*.55,r); for(int i=0;i<9;i++){ float f=float(i), t=h1(vec3(f,seed,1.))*6.283, d=.38+.52*h1(vec3(f,seed,2.)); b=max(b,smoothstep(1.,.3,length(p-vec2(cos(t),sin(t))*d)/(.022+.055*h1(vec3(f,seed,3.))*(1.15-d)))); } b*=amt; o=vec4(ink*b,b); }`;
// Pool, droplets, refraction and reflection, over the finished scene.
export const WET_FS = HEAD + NOISE + LIGHT + `
in vec2 uv; out vec4 o; uniform sampler2D scene, drops; uniform vec4 pool[24]; uniform vec2 px; uniform float w, time, clear;
float surf(float x){ float c=clamp(x/w*95.,0.,94.999); int i=int(c), j=i+1; float t=fract(c); t=t*t*(3.-2.*t); return mix(pool[i/4][i%4],pool[j/4][j%4],t); }
float field(vec2 u){ vec4 s=texture(drops,u); return s.x+s.y+s.z; }
vec3 back(vec2 u){ return texture(scene,clamp(u,vec2(.002),vec2(.998))).rgb; }
vec2 toUv(vec3 P){ float k=D/(D-P.z); vec2 q=vec2(w*.5,500.)+(P.xy-vec2(w*.5,500.))*k; return vec2(q.x/w,1.-q.y*.001); }
void main(){
 vec4 sc=texture(scene,uv); vec2 X=vec2(uv.x*w,(1.-uv.y)*1000.); vec3 col=sc.rgb; float cz=sc.a*1000.;
 vec4 s=texture(drops,uv); float f=s.x+s.y+s.z;
 if(clear<.5){ float fs=field(uv+vec2(.012,.018)); col*=1.-.42*smoothstep(.25,1.1,fs)*(1.-smoothstep(.3,.5,f)); 
 // pool: where does this ray meet the surface?
 float ys=surf(X.x)-10.*smoothstep(.1,.8,f), zf=210., zb=-200.;
 for(int i=0;i<2;i++){ float xw=w*.5+(X.x-w*.5); ys=surf(xw)-10.*smoothstep(.1,.8,f); }
 float yf=500.+(ys-500.)*D/(D-zf), yb=500.+(ys-500.)*D/(D-zb);
 if(X.y>yb){ float z=D-D*(ys-500.)/max(X.y-500.,1.); 
  if(X.y<yf){ if(cz<z+14.){ // the top of the pool
    float xw=w*.5+(X.x-w*.5)*(D-z)/D; vec3 q=vec3(xw,z*1.7,0.); float t=time;
    float sl=(surf(xw+9.)-surf(xw-9.))/18.; vec2 e=vec2(2.,0); 
    #define RIP(a) (vn(vec3((a).xy*.020,t*.7))*7.+vn(vec3((a).xy*.055+9.,t*1.1))*2.6)
    vec2 g=vec2(RIP(q+e.xyy)-RIP(q-e.xyy),RIP(q+e.yxy)-RIP(q-e.yxy))/4.; vec3 N=normalize(vec3(sl*.9+g.x,-1.,g.y*.9)), V=normalize(vec3(w*.5,500.,D)-vec3(xw,ys,z));
    vec3 R=reflect(-V,N); if(R.y>-.02) R.y=-.02; float fr=.05+.95*pow(1.-clamp(dot(N,V),0.,1.),4.); 
    float go=clamp((-0.-z)/min(R.z,-.02),0.,900.); go=min(go,520.); vec2 ru=uv+vec2(g.x*.10+sl*.05,0); float my=2.*yb+ (yf-yb)*0. - X.y; vec2 mu=vec2(ru.x,1.-(my-(X.y-yb)*1.9)*.001+g.y*.05); vec3 rc=mix(back(mu),env(R,.08),smoothstep(.02,.0,1.-mu.y)); rc=min(rc,vec3(6.))+env(normalize(R+vec3(0,-.25,.25)),.05)*.22;
    vec3 body=blood*(.40+.45*smoothstep(-200.,200.,z)); body+=blood*vec3(.9,.25,.2)*smoothstep(.0,.35,-g.y)*.7; body*=mix(1.,.45,exp(-abs(cz-z)*.025)); // contact shade
    col=mix(body,rc*mix(vec3(1.),blood*3.,.35),min(fr,.42)); float edge=smoothstep(16.,0.,abs(cz-z)); col+=blood*edge*.5; } }
  else { // looking through the front of the tank
    float d=X.y-yf; vec3 q=vec3(X*.006,time*.12); float n=fbm(q+vec3(0,-time*.05,0)); vec2 ru=uv+vec2(n-.5,vn(q*3.)-.5)*.02; vec3 be=back(ru); float deep=exp(-(20.+d*.9)*.030); vec3 mur=blood*mix(.50,.05,smoothstep(0.,280.,d))*(.72+.65*n); mur+=blood*vec3(1.3,.35,.3)*smoothstep(.62,.80,vn(vec3(X.x*.012+time*.05,X.y*.004,time*.1)))*exp(-d*.012)*.65;
    float bub=0.; for(int i=0;i<3;i++){ float k=float(i)+1.; vec2 g=vec2(X.x/(58.*k),(X.y+time*(34.+13.*k))/(70.*k)); vec2 id=floor(g), r=vec2(h1(vec3(id,k)),h1(vec3(id,k+5.))); vec2 c=(fract(g)-.2-.6*r)*vec2(58.,70.)*k; float R=(2.2+4.*r.x)*step(.55,r.y); float l=length(c); bub+=smoothstep(R,R-1.4,l)*(.25+.75*smoothstep(R*.3,R*.95,l))+2.*smoothstep(R*.4,0.,length(c+vec2(R*.35,R*.35))); }
    col=mix(mur,be*blood*3.2,deep*.75)+blood*vec3(1.2,.5,.45)*bub*.35*exp(-d*.004); float lip=exp(-pow((d-3.)/3.2,2.)); col+=vec3(1.,.62,.55)*lip*.55+blood*exp(-d*.05)*.55; float gsp=smoothstep(.985,1.,sin(X.x*.0045+1.3+X.y*.0012)); col+=vec3(.5,.7,.72)*gsp*.05*exp(-d*.01); } } }
 // droplets and splats
 float a=smoothstep(.30,.40,f);
 if(a>0.){ vec2 e=px*1.6; vec2 g=vec2(field(uv+vec2(e.x,0))-field(uv-vec2(e.x,0)),field(uv-vec2(0,e.y))-field(uv+vec2(0,e.y))); float H=1.-exp(-(f-.30)*2.1); vec3 N=normalize(vec3(-g*2.7*(1.15-H*.75),.42+H*.35)), V=vec3(0,0,1);
  vec3 kind=(s.x*blood+s.y*vec3(.70,.74,.10)+s.z*vec3(1.,.52,.04))/max(f,.001); vec3 be=back(uv+vec2(-N.x,N.y)*.030*(1.-H*.4)); 
  vec3 thick=lit(N,V,kind*1.02,1.,.55,1.,0.,1.,.9); vec3 thin=be*mix(vec3(1.),kind/max(max(kind.r,kind.g),kind.b)*1.35,.92); vec3 c=mix(thin,thick,smoothstep(.08,.62,H)); c+=env(reflect(-V,N),.05)*(.03+.5*pow(1.-N.z,4.))*.9; c*=mix(.42,1.,smoothstep(.30,.52,f));
  col=mix(col,c,a*mix(1.,.94,clamp(s.w,0.,1.))); sc.a=mix(sc.a,.3,a); }
 o=vec4(max(col,0.),clear>.5?sc.a:1.); }`;
export const DOWN_FS = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float first;
void main(){ vec3 c=texture(t,uv).rgb*4.; for(int i=0;i<4;i++){ vec2 d=vec2(i%2==0?-1.:1.,i<2?-1.:1.); c+=texture(t,uv+d*px).rgb; c+=texture(t,uv+d*px*2.).rgb*.75; } c/=11.; if(first>.5){ float m=max(c.r,max(c.g,c.b)); c*=smoothstep(1.3,3.2,m); c=min(c,vec3(12.)); } o=vec4(c,1); }`;
export const UP_FS = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 px;
void main(){ vec3 c=vec3(0); for(int y=-1;y<2;y++) for(int x=-1;x<2;x++) c+=texture(t,uv+vec2(x,y)*px*1.2).rgb*(x==0?2.:1.)*(y==0?2.:1.); o=vec4(c/16.,1); }`;
export const POST_FS = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D t, bloom; uniform float time, hit, clear, fever;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 d=uv-.5; float k=.0011+hit*.006; vec4 m=texture(t,uv); vec3 c=vec3(texture(t,uv+d*k*2.).r,m.g,texture(t,uv-d*k*2.).b); if(clear>.5) c=m.rgb; c+=texture(bloom,uv).rgb*(clear>.5?0.:.20);
 float v=1.-dot(d,d)*(clear>.5?0.:.95); c*=v; c=mix(c,c*vec3(1.35,.72,.75),fever*.55); c=aces(c*.92); c=pow(c,vec3(1./2.2)); c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.10); c+=(fract(sin(dot(gl_FragCoord.xy+fract(time)*71.,vec2(12.9898,78.233)))*43758.5)-.5)*.022;
 float a=clear>.5?clamp((m.a+9.)/8.5,0.,1.):1.; o=vec4(clamp(c,0.,1.)*a,a); }`;
