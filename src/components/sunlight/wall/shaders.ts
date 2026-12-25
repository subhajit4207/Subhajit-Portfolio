/* The wall is drawn in this order: daylight, light bent by the glass, wall,
   pictures, printed words, and last the glass itself in front of everything.

   All thirteen shapes together take a computer almost two seconds to prepare.
   The top of the page only needs a cube and a play button, in the light of a
   window and between curtains, and those are ready in a third of a second. So
   there is a small version for the start (FIRST) and the whole one follows. */

const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`;

/** Covers the whole screen. */
const FULL = `in vec2 aS;out vec2 u;void main(){u=aS*.5+.5;gl_Position=vec4(aS,0,1);}`;

/** A box on the page. uQ is its middle and half its size, in CSS pixels. */
const BOX = `in vec2 aS;uniform vec4 uQ;uniform vec2 uRs;uniform float uPd;out vec2 q;
void main(){q=aS*(uQ.zw+uPd);vec2 p=uQ.xy+q;gl_Position=vec4(p.x/uRs.x*2.-1.,1.-p.y/uRs.y*2.,0,1);}`;

/** The colours of the rainbow, from red at 0 to violet at 1. */
const SPECTRUM = `vec3 spec(float s){vec3 c;c.r=exp(-pow((s-.14)/.2,2.))+.30*exp(-pow((s-.99)/.13,2.));c.g=.95*exp(-pow((s-.48)/.19,2.));c.b=exp(-pow((s-.80)/.21,2.))+.12*exp(-pow((s-.02)/.13,2.));return c;}
`;

/** The glass: its shapes, and the way a ray of light goes through it. The order
    of the shapes is the order of GLASS in days.ts. All fit in a ball of .87. */
const GLASS = `uniform int uA,uB,uSt,uZ;uniform float uK,uSz;uniform vec3 uC;uniform mat3 uM;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float tri(vec2 p,float r){const float k=1.7320508;p.x=abs(p.x)-r;p.y+=r/k;if(p.x+k*p.y>0.)p=vec2(p.x-k*p.y,-k*p.x-p.y)*.5;p.x-=clamp(p.x,-2.*r,0.);return -length(p)*sign(p.y);}
float rbx(vec3 p,vec3 h,float r){vec3 q=abs(p)-h;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float slab(float d,float z,float h,float r){vec2 w=vec2(d,abs(z)-h);return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
#ifdef FIRST
float shape(int i,vec3 p){return i==0?rbx(p,vec3(.37),.12):slab(tri(vec2(p.y,p.x+.04),.46),p.z,.06,.12);}
#else
float shape(int i,vec3 p){
 if(i<4){
  if(i==0)return rbx(p,vec3(.37),.12);
  if(i==1)return slab(tri(p.yz,.34),p.x,.56,.06);
  if(i==2){float a=length(p-vec3(-.16,-.12,0))-.43,b=length(p-vec3(.38,.20,.10))-.24,c=length(p-vec3(.10,.50,-.06))-.14;return smin(smin(a,b,.16),c,.10);}
  return slab(length(p.xy)-.34,p.z,.09,.15);
 }
 if(i<8){
  if(i==4)return rbx(p,vec3(.25,.52,.07),.09);
  if(i==5)return rbx(p,vec3(.05,.74,.05),.055);
  if(i==6)return length(vec2(length(p.xy)-.50,p.z))-.17;
  float y=p.y-.23;vec2 q=abs(p.xz);float r=max(dot(q,vec2(.9239,.3827)),dot(q,vec2(.3827,.9239)));
  return smax(smax(r*.64+y*.768-.46,r*.80-y*.60-.42,.03),smax(y-.24,r-.55,.03),.03);
 }
 if(i<10){
  if(i==8)return slab(tri(vec2(p.y,p.x+.04),.46),p.z,.06,.12);
  vec2 b=abs(p.xy-vec2(0,.08))-vec2(.34,.18);float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.12;
  vec2 t=p.xy-vec2(-.20,-.30);d=smin(d,tri(vec2(dot(t,vec2(.894,-.447)),dot(t,vec2(-.447,-.894))),.15),.05);
  return slab(d,p.z,.06,.09);
 }
 if(i==10)return length(p)-.58;
 if(i==11)return slab(length(p.xz)-.22,p.y,.44,.10);
 vec2 k=vec2(p.x+p.y,p.y-p.x)*.70711;return rbx(vec3(k,p.z),vec3(.36,.36,.05),.11);
}
#endif
float sd(vec3 p){float d=shape(uA,p);if(uK>.002)d=mix(d,shape(uB,p),uK);return d;}
vec3 nrm(vec3 p){vec3 n=vec3(0);for(int i=uZ;i<4+uZ;i++){vec3 e=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=e*sd(p+.0065*e);}return normalize(n);}
float enter(vec3 o,vec3 d,out float near){near=1e3;float b=dot(o,d),h=b*b-dot(o,o)+.77;if(h<0.)return -1.;h=sqrt(h);float t=max(-b-h,0.),e=-b+h;for(int i=uZ;i<uSt*2;i++){float s=sd(o+d*t);if(s<.0014)return t;near=min(near,s);t+=s;if(t>e)break;}return -1.;}
bool through(inout vec3 p,inout vec3 d,vec3 n,float ior,out float len){d=refract(d,n,1./ior);p+=d*.014;len=0.;for(int b=uZ;b<4;b++){for(int i=uZ;i<uSt;i++){float s=-sd(p);if(s<.0014)break;p+=d*s;len+=s;}vec3 m=-nrm(p);vec3 x=refract(d,m,ior);if(dot(x,x)>.01){d=x;return true;}d=reflect(d,m);p+=d*.014;}return false;}
`;

/** Daylight on the wall, through eleven different windows. The order is the order
    of WINDOW in days.ts. */
const daylight = `in vec2 u;out vec4 o;uniform float uT,uAs,uF,uLf,uK,uSh,uCw,uOn;uniform int uA,uB;uniform vec3 uPa,uPb;
float bx(vec2 p,vec2 h,float s){vec2 d=abs(p)-h;return smoothstep(s,-s,max(d.x,d.y));}
float ln(float x,float w,float s){return smoothstep(w+s,w-s,abs(x));}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float leaf(vec2 p,vec2 c,float a,float l,float w){p-=c;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;float x=p.x/l;if(x<0.||x>1.)return 0.;float h=w*sin(3.1416*pow(x,.8));return smoothstep(.018,-.018,abs(p.y)-h);}
float leaves(vec2 p){float m=0.;for(int k=0;k<3;k++){float f=float(k);vec2 b=vec2(1.42-.62*f,1.16+.05*f);float a=-2.35+.34*f+.05*sin(uT*.7+f*2.);for(int i=0;i<11;i++){float q=float(i);a+=.035+.012*sin(uT*.9+q*.4+f);b+=.105*vec2(cos(a),sin(a));float s=mod(q,2.)*2.-1.;float r=a+s*(.85+.06*sin(uT*1.3+q+f*3.));float l=.30*(1.-.05*q);m=max(m,leaf(p,b,-r,l,.052));}}return m;}
float dots(vec2 p,float z,float g){p=p*z+g;vec2 i=floor(p),f=fract(p);float v=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=vec2(x,y),h=h2(i+c);vec2 d=c+.5+.40*sin(uT*(.25+.35*h.yx)+6.283*h)-f;float r=.34+.34*h.y;v=max(v,(.55+.45*h.x)*smoothstep(r,r-.20,length(d)));}return v;}
float gob(int m,vec2 p,float pr){
 if(m==0){vec2 q=p-vec2(uSh,0);q.x+=q.y*.46;float s=.016+.012*(1.-u.y);return bx(q,vec2(.92,.90),s)*(1.-ln(q.x,.024,s))*(1.-ln(abs(q.y)-.30,.02,s));}
#ifndef FIRST
 if(m==10)
#endif
 {float x=abs(p.x)-mix(.10,uCw*1.10,pr)+.02*sin(p.y*2.3+uT*.6);float f=.5+.5*sin(x*17.+.9*sin(p.y*1.1+uT*.45)+.7*sin(uT*.3));return mix(1.,.06+.58*f*f*f,smoothstep(-.012,.022,x));}
#ifndef FIRST
 if(m==1){vec2 q=p;q.y+=q.x*.30+uSh*.5;float f=fract(q.y*4.4),s=.05;float st=smoothstep(0.,s,f)*smoothstep(.60+s,.60,f);vec2 w=p;w.x+=w.y*.35;return st*bx(w,vec2(1.36,2.),.05)*(1.-ln(w.x-.22,.035,.03));}
 if(m==2){vec2 q=p*3.1+vec2(uSh*3.,0);float v=0.;for(int i=0;i<4;i++){float f=float(i);q+=.62*vec2(sin(q.y*1.25+uT*.85+f*2.1),cos(q.x*1.15-uT*.62+f*1.7));q=mat2(.82,.57,-.57,.82)*q*1.12;v+=pow(1.-abs(sin(q.x*.9+f)),7.)*.55;}return clamp(.34+v*.62,0.,1.25);}
 if(m==3){float r=0.;for(int k=0;k<2;k++){vec2 q=p-vec2(-.49+.98*float(k)+uSh,0);q.x+=q.y*.34;float s=.016;float top=length(vec2(q.x,max(q.y-.55,0.)))-.42;float d=max(top,max(abs(q.x)-.42,-q.y-1.4));r=max(r,smoothstep(s,-s,d)*(1.-ln(q.x,.018,s))*(1.-ln(mod(q.y+.2,.52)-.26,.016,s)));}return r;}
 if(m==4){vec2 q=p-vec2(uSh,0);q.x+=q.y*1.15;float s=.02;return bx(q,vec2(1.05,.62),s)*(1.-ln(mod(q.x+.35,.7)-.35,.028,s));}
 if(m==5){vec2 q=p-vec2(uSh,0);q.x+=q.y*.42;float s=.018,d=length(q);return smoothstep(s,-s,d-1.02)*(1.-ln(d-.60,.017,s))*(1.-ln(q.x,.017,s))*(1.-ln(q.y,.017,s));}
 if(m==6){vec2 q=mat2(.86,.5,-.5,.86)*p;return clamp(.10+dots(q,1.55,uSh)*.72+dots(q.yx,2.9,4.)*.42,0.,1.12);}
 if(m==7){float r=0.;for(int i=0;i<5;i++){float f=float(i);vec2 q=p-vec2(((f+.5)*.4-1.)*uCw,.16);q.x+=q.y*.16;float w=uCw*.152,s=.014;float d=max(abs(q.x)-w,abs(q.y)-1.02);r=max(r,smoothstep(s,-s,d)*(1.-ln(q.y-.18,.017,s))*smoothstep(f*.17,f*.17+.22,pr));}return r;}
 if(m==8){vec2 q=p-vec2(uSh,0);q.x+=q.y*.20;vec2 g=q*3.3,c=abs(fract(g)-.5),e=abs(fract(g+.5)-.5);float s=.05;float v=smoothstep(s,-s,min(max(c.x,c.y),(c.x+c.y)*.7071)-.295);v=max(v,smoothstep(s,-s,(e.x+e.y)*.7071-.095));float a=max(length(vec2(q.x,max(q.y-.10,0.)))-1.02,max(abs(q.x)-1.02,-q.y-2.));return v*smoothstep(.02,-.02,a);}
 vec2 q=p;q.x+=q.y*.12;float w=mix(.05,1.75,pr),s=.012+.022*pr;return smoothstep(-s,s,q.x+.80)*smoothstep(s,-s,q.x+.80-w)*smoothstep(s,-s,q.y-.80-.10*q.x);
#endif
}
void main(){vec2 p=(u*2.-1.)*vec2(uAs,1.)/uF;vec2 e=vec2(1.3*(1.-uOn),0);float m=gob(uA,p-uPa.xy+e,uPa.z);if(uK>.002)m=mix(m,gob(uB,p-uPb.xy+e,uPb.z),uK);
 if(uLf>.01)m*=1.-.80*uLf*leaves(p+vec2(uAs/uF<1.?.45:-.32*(uAs/uF-1.4),0));o=vec4(m*uOn,0,0,1);}`;

/** Light through the glass, landing on the wall. Every colour bends a little
    more than the last, which is what makes the rainbows. */
const rainbowV = `in vec2 aS;uniform vec3 uL,uU,uV;uniform float uAs,uN;out vec2 vO,vP;out float vk;out vec3 vC;
void main(){float s=(float(gl_InstanceID)+.5)/uN;vec3 ro=uC-uL*2.2+(uU*aS.x+uV*aS.y)*uSz*.88;vec3 o=(ro-uC)*uM/uSz,d=uL*uM;float nr,t=enter(o,d,nr);vO=ro.xy+uL.xy*(ro.z/-uL.z);vP=vO;vk=0.;vC=spec(s);
 if(t>0.){vec3 p=o+d*t,n=nrm(p),e=d;float l;if(through(p,e,n,mix(1.33,1.52,s),l)){vec3 q=uC+uM*(p*uSz),x=uM*e;if(x.z<-.06){vP=q.xy+x.xy*(q.z/-x.z);vk=1.;}}}
 gl_Position=vec4(vP/vec2(uAs,1.),0,1);}`;
const rainbowF = `in vec2 vO,vP;in float vk;in vec3 vC;out vec4 o;float cr(vec2 a,vec2 b){return abs(a.x*b.y-a.y*b.x);}
void main(){float a=cr(dFdx(vO),dFdy(vO)),b=cr(dFdx(vP),dFdy(vP));if(vk<.999)discard;o=vec4(vC*min(a/max(b,1e-9),7.),0);}`;

/** The soft shadow of the glass, kept in the alpha of the rainbow picture. */
const glassShadow = `in vec2 u;out vec4 o;uniform vec3 uL;uniform float uAs;
void main(){vec2 w=(u*2.-1.)*vec2(uAs,1.);vec3 a=(vec3(w,0.)-uL*3.2-uC)*uM/uSz,d=uL*uM;float n,t=enter(a,d,n);float k=t>0.?1.:smoothstep(.075,.0,n);o=vec4(0,0,0,k*k*(3.-2.*k));}`;

const wall = `in vec2 u;out vec4 o;uniform sampler2D tG,tC;uniform vec3 uS,uL;uniform vec2 uCt;uniform float uAs,uCg;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 w=(u*2.-1.)*vec2(uAs,1.);float m=texture(tG,u).r;vec4 c=vec4(0);float W=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){float k=exp(-float(x*x+y*y)*.42);c+=k*texture(tC,u+vec2(x,y)*uCt);W+=k;}c/=W;
 float gr=1.+.035*(ns(w*9.)-.5)+.03*(ns(w*31.)-.5);vec3 L=uL-uS;vec3 k=uS*(1.-.16*c.a)+L*m*(1.-.95*c.a);k+=(uL*.22+L*.65)*c.rgb*uCg;k*=gr*(1.-.10*dot(u-.5,u-.5));
 // Brighter than this looks the same, but would shine through the words.
 k*=min(1.,2.2/max(k.r,max(k.g,k.b)));o=vec4(k,1);}`;

/** What a picture throws on the wall around it. */
const glow = `in vec2 q;uniform vec4 uQ,uUv;uniform float uPd,uPx,uAl;uniform sampler2D t;out vec4 o;
void main(){vec2 c=clamp(q/uQ.zw,-.92,.92);float d=length(q-c*uQ.zw);vec3 k=pow(textureLod(t,uUv.xy+(c*.5+.5)*uUv.zw,5.).rgb,vec3(2.2));o=vec4(k*exp(-d*uPx*4.6)*smoothstep(1.,.5,d/uPd)*uAl,1);}`;

const pictureShadow = `in vec2 q;uniform vec4 uQ;uniform vec2 uOf;uniform float uUp,uAl;out vec4 o;
void main(){vec2 d=abs(q-uOf*(1.+.7*uUp))-uQ.zw+26.;float s=length(max(d,0.))+min(max(d.x,d.y),0.)-26.;vec2 e=abs(q-vec2(1.,3.)*(1.+uUp))-uQ.zw+10.;float s2=length(max(e,0.))+min(max(e.x,e.y),0.)-10.;float a=34.+14.*uUp;
 o=vec4(vec3(1.-uAl*(.30*smoothstep(a,-a,s)+.22*smoothstep(7.+5.*uUp,-5.,s2))),1);}`;

/** A picture or video. uUv says which part of it shows, uCl how far it is open,
    uCs how much of the light from the glass you see on it.
    A sheet of paper is the same thing without a picture. */
const picture = `in vec2 q;uniform vec4 uQ,uUv,uCl;uniform vec2 uRs;uniform float uRd,uPp,uCs;uniform vec3 uS;uniform sampler2D t,tC,tG;out vec4 o;
void main(){vec2 d=abs(q)-uQ.zw+uRd;float s=length(max(d,0.))+min(max(d.x,d.y),0.)-uRd;float a=smoothstep(.7,-.7,s);vec2 l=q/uQ.zw*.5+.5;if(l.x<uCl.x||l.y<uCl.y||l.x>uCl.z||l.y>uCl.w)discard;
 vec2 v=vec2(uQ.x+q.x,uRs.y-uQ.y-q.y)/uRs;vec4 c=texture(tC,v);vec3 k;if(uPp>.5)k=mix(mix(uS,vec3(1),.62),vec3(1),texture(tG,v).r);else k=pow(texture(t,uUv.xy+l*uUv.zw).rgb,vec3(2.2));k=k*(1.-1.6*uCs*c.a)+c.rgb*uCs;o=vec4(k,a);}`;

const words = `in vec2 q;uniform vec4 uQ;uniform float uAl;uniform sampler2D t;out vec4 o;
void main(){o=vec4(mix(vec3(1),vec3(.012,.015,.022),texture(t,q/uQ.zw*.5+.5).r*uAl),1);}`;

const glass = `in vec2 u;out vec4 o;uniform sampler2D tS;uniform vec2 uRs;uniform float uAs,uD,uN,uJ;uniform vec3 uL,uS,uT;
vec3 env(vec3 d){vec3 c=mix(mix(uS,uT,.22),uT*1.04,smoothstep(-.6,.6,d.y));vec3 l=-uL,r=normalize(cross(l,vec3(0,1,0))),v=cross(r,l);float z=dot(d,l);vec2 q=vec2(dot(d,r),dot(d,v))/max(z,.001);float w=z>0.?smoothstep(.46,.42,abs(q.x))*smoothstep(.62,.58,abs(q.y))*smoothstep(.02,.05,abs(q.x))*smoothstep(.02,.05,abs(q.y)):0.;return c+uT*w*2.4;}
vec3 wal(vec3 p,vec3 d){if(d.z>-.03)return env(d);vec2 w=p.xy+d.xy*(p.z/-d.z),q=w/vec2(uAs,1.)*.5+.5,m=abs(q-.5)-.5;vec3 c=textureLod(tS,clamp(q,.002,.998),0.).rgb;return mix(c,mix(uS,uT,.4),smoothstep(0.,.30,max(m.x,m.y)));}
void main(){vec2 v=gl_FragCoord.xy/uRs;vec3 bs=texelFetch(tS,ivec2(gl_FragCoord.xy),0).rgb,ro=vec3(0,0,uD),rd=normalize(vec3((v*2.-1.)*vec2(uAs,1.),0.)-ro);vec3 a=(ro-uC)*uM/uSz,d=rd*uM;float nr,t=enter(a,d,nr);float px=2.2/uRs.y/uSz;
 if(t<0.){float k=clamp(1.-nr/px,0.,1.);o=vec4(mix(bs,env(rd)*.92,k*.7),1);return;}
 vec3 p=a+d*t,n=nrm(p);float c=clamp(dot(-d,n),0.,1.),F=.035+.965*pow(1.-c,5.);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uJ);vec3 col=vec3(0),sm=vec3(0);
 for(int i=uZ;i<int(uN);i++){float s=(float(i)+j)/uN;vec3 k=spec(s);sm+=k;vec3 q=p,e=d;float l;vec3 x;if(through(q,e,n,mix(1.33,1.52,s),l))x=wal(uC+uM*(q*uSz),uM*e);else x=env(uM*e)*.95;col+=k*x*exp(-l*(.08+.42*(1.-uS)));}
 col=col/sm*(1.-.34*pow(1.-c,2.2))*(1.-F)+F*env(uM*reflect(d,n));o=vec4(col,1);}`;

const finish = `in vec2 u;uniform sampler2D t;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture(t,u).rgb;float m=max(c.r,max(c.g,c.b));if(m>.94)c*=(.94+(1.-exp(-(m-.94)*2.2))*.07)/m;c=pow(max(c,0.),vec3(1./2.2));o=vec4(c+(h(gl_FragCoord.xy)-.5)/200.,1);}`;

type Pair = [string, string];
const pair = (v: string, f: string): Pair => [HEAD + v, HEAD + f];
const first = ([v, f]: Pair): Pair =>
  [v, f].map((s) => s.replace("\n", "\n#define FIRST\n")) as Pair;

/** The ones that know every shape and window. */
export const whole = {
  daylight: pair(FULL, daylight),
  rainbow: pair(SPECTRUM + GLASS + rainbowV, rainbowF),
  glassShadow: pair(FULL, GLASS + glassShadow),
  glass: pair(FULL, SPECTRUM + GLASS + glass),
};

/** What the page starts with. */
export const start = {
  daylight: first(whole.daylight),
  rainbow: first(whole.rainbow),
  glassShadow: first(whole.glassShadow),
  glass: first(whole.glass),
  wall: pair(FULL, wall),
  glow: pair(BOX, glow),
  pictureShadow: pair(BOX, pictureShadow),
  picture: pair(BOX, picture),
  words: pair(BOX, words),
  finish: pair(FULL, finish),
};
