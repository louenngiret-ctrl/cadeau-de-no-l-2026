// Calcule l'éclairage de la salle (torches, lune par l'oculus, fenêtres, rebonds) en chaque sommet. gcc -O3 -march=native -ffast-math -fopenmp
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V; static inline V v(float a,float b,float c){V r={a,b,c};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V mul(V a,float k){return v(a.x*k,a.y*k,a.z*k);} static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);} static inline V nor(V a){float l=sqrtf(dot(a,a))+1e-12f;return mul(a,1/l);}
int nv,nt,no,nf;V*P,*N;int*M,*T;V*Tor;float*Fen;
typedef struct{V lo,hi;int a,b;}Nd;Nd*nd;int nn=0;int*ord;V*cen;
static int cmpax;static int cmp(const void*a,const void*b){float x=((float*)&cen[*(int*)a])[cmpax],y=((float*)&cen[*(int*)b])[cmpax];return x<y?-1:x>y;}
int bat(int s,int e){int id=nn++;V lo=v(1e9,1e9,1e9),hi=v(-1e9,-1e9,-1e9);for(int i=s;i<e;i++)for(int k=0;k<3;k++){V p=P[T[3*ord[i]+k]];lo=v(fminf(lo.x,p.x),fminf(lo.y,p.y),fminf(lo.z,p.z));hi=v(fmaxf(hi.x,p.x),fmaxf(hi.y,p.y),fmaxf(hi.z,p.z));}
 nd[id].lo=lo;nd[id].hi=hi;if(e-s<=4){nd[id].a=-s-1;nd[id].b=e;return id;}V d=sub(hi,lo);cmpax=d.x>d.y&&d.x>d.z?0:d.y>d.z?1:2;qsort(ord+s,e-s,sizeof(int),cmp);int m=(s+e)/2;int a=bat(s,m),b=bat(m,e);nd[id].a=a;nd[id].b=b;return id;}
int coup(V o,V d,float tm,int any,float*tt,float*bu,float*bv){V inv=v(1/(fabsf(d.x)<1e-9f?1e-9f:d.x),1/(fabsf(d.y)<1e-9f?1e-9f:d.y),1/(fabsf(d.z)<1e-9f?1e-9f:d.z));int st[64],sp=0,best=-1;st[sp++]=0;while(sp){Nd*n=&nd[st[--sp]];float x0=(n->lo.x-o.x)*inv.x,x1=(n->hi.x-o.x)*inv.x,y0=(n->lo.y-o.y)*inv.y,y1=(n->hi.y-o.y)*inv.y,z0=(n->lo.z-o.z)*inv.z,z1=(n->hi.z-o.z)*inv.z;
 float a=fmaxf(fmaxf(fminf(x0,x1),fminf(y0,y1)),fmaxf(fminf(z0,z1),0)),b=fminf(fminf(fmaxf(x0,x1),fmaxf(y0,y1)),fminf(fmaxf(z0,z1),tm));if(a>b)continue;
 if(n->a<0){for(int i=-n->a-1;i<n->b;i++){int t=ord[i];V p0=P[T[3*t]],e1=sub(P[T[3*t+1]],p0),e2=sub(P[T[3*t+2]],p0),pv=cross(d,e2);float det=dot(e1,pv);if(fabsf(det)<1e-10f)continue;float id=1/det;V tv=sub(o,p0);float u=dot(tv,pv)*id;if(u<-1e-5f||u>1.00001f)continue;V q=cross(tv,e1);float w=dot(d,q)*id;if(w<-1e-5f||u+w>1.00001f)continue;float t0=dot(e2,q)*id;if(t0>1e-3f&&t0<tm){if(any)return t;tm=t0;best=t;*tt=t0;*bu=u;*bv=w;}}}
 else{st[sp++]=n->a;st[sp++]=n->b;}}return best;}
static inline float al(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return(*s&0xffffff)/16777216.f;}
int main(){FILE*f=fopen("entree.bin","rb");int h[4];fread(h,4,4,f);nv=h[0];nt=h[1];no=h[2];nf=h[3];int G=200,ng=G*G,tot=nv+ng;P=malloc(12*tot);N=malloc(12*tot);M=calloc(tot,4);T=malloc(12*nt);Tor=malloc(12*no);Fen=malloc(24*nf);fread(P,12,nv,f);fread(N,12,nv,f);fread(M,4,nv,f);fread(T,12,nt,f);fread(Tor,12,no,f);fread(Fen,24,nf,f);fclose(f);
 for(int j=0;j<G;j++)for(int i=0;i<G;i++){float x=-20+40*(i+.5f)/G,z=-20+40*(j+.5f)/G;int in=fabsf(x)<14.45f&&fabsf(z)<14.45f;P[nv+j*G+i]=v(x,in?0.f:-.45f,z);N[nv+j*G+i]=v(0,1,0);}
 nd=malloc(sizeof(Nd)*nt*2);ord=malloc(4*nt);cen=malloc(12*nt);for(int i=0;i<nt;i++){ord[i]=i;cen[i]=mul(add(add(P[T[3*i]],P[T[3*i+1]]),P[T[3*i+2]]),1/3.f);}bat(0,nt);
 float*Lu=calloc(tot,4),*To=calloc(tot,4),*AO=calloc(tot,4),*L2=calloc(tot,4),*T2=calloc(tot,4),*Ld=calloc(tot,4),*Td=calloc(tot,4);V*DL=calloc(tot,12),*DT=calloc(tot,12);
 V lune=nor(v(-.08f,1,-.14f));
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<tot;i++){unsigned s=i*7919+13;for(int k=0;k<4;k++)al(&s);V n=N[i],o=add(P[i],mul(n,.03f));V dt=v(0,0,0),dl=v(0,0,0);float t=0,l=0;
  for(int k=0;k<no;k++){V c=Tor[k];float acc=0;V dd=v(0,0,0);for(int q=0;q<6;q++){V p=add(c,v((al(&s)-.5f)*.3f,(al(&s)-.2f)*.5f,(al(&s)-.5f)*.3f));V d=sub(p,o);float r2=dot(d,d),r=sqrtf(r2);if(r>26)continue;d=mul(d,1/r);float co=dot(n,d);if(co<=0)continue;float tt,a,b;if(coup(o,d,r-.12f,1,&tt,&a,&b)>=0)continue;float e=co*7.f/(r2+.35f);acc+=e;dd=add(dd,mul(d,e));}t+=acc/6;dt=add(dt,mul(dd,1/6.f));}
  // lune : faisceau parallèle par l'oculus
  float e=0;for(int q=0;q<8;q++){V d=nor(add(lune,v((al(&s)-.5f)*.03f,0,(al(&s)-.5f)*.03f)));float co=dot(n,d);if(co<=0)continue;float ty=(22.5f-o.y)/d.y;float ox=o.x+d.x*ty,oz=o.z+d.z*ty;if(ox*ox+oz*oz>3.15f*3.15f)continue;float tt,a,b;if(coup(o,d,ty+1.2f,1,&tt,&a,&b)>=0)continue;e+=co;}e*=3.4f/8;l+=e;dl=add(dl,mul(lune,e));
  for(int k=0;k<nf;k++){float*F=Fen+6*k;V fn=v(F[3],F[4],F[5]);float I=(F[5]>.5f||F[3]>.5f)?1.f:.5f;for(int q=0;q<3;q++){V lat=v(fabsf(F[5]),0,fabsf(F[3]));V p=add(add(v(F[0],F[1],F[2]),mul(lat,(al(&s)-.5f)*1.8f)),v(0,(al(&s)-.5f)*3.4f,0));V d=sub(p,o);float r2=dot(d,d),r=sqrtf(r2);d=mul(d,1/r);float co=dot(n,d),c2=-dot(fn,d);if(co<=0||c2<=0)continue;float tt,a,b;if(coup(o,d,r-.2f,1,&tt,&a,&b)>=0)continue;float g=I*co*c2*6.6f*3.2f/(r2+1)/3.14159f/3;l+=g;dl=add(dl,mul(d,g));}}
  Lu[i]=l;To[i]=t;DL[i]=dl;DT[i]=dt;}
 memcpy(Ld,Lu,4*tot);memcpy(Td,To,4*tot);
 for(int pass=0;pass<3;pass++){
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<tot;i++){unsigned s=i*104729+17+pass*31;for(int k=0;k<4;k++)al(&s);V n=N[i],o=add(P[i],mul(n,.03f));V a=fabsf(n.x)>.5f?v(0,1,0):v(1,0,0),b1=nor(cross(a,n)),b2=cross(n,b1);int R=160;float l=0,t=0,ao=0;V dl=v(0,0,0),dt=v(0,0,0);
  for(int q=0;q<R;q++){float u1=(q+al(&s))/R,u2=al(&s)*6.2831853f,r=sqrtf(u1),z=sqrtf(1-u1);V d=add(add(mul(b1,r*cosf(u2)),mul(b2,r*sinf(u2))),mul(n,z));float tt=1e9,bu,bv;int h=coup(o,d,60,0,&tt,&bu,&bv);if(h<0){ao+=1;l+=.55f;dl=add(dl,mul(d,.55f/R));continue;}ao+=1-expf(-tt/2.2f);int*T3=T+3*h;V g=cross(sub(P[T3[1]],P[T3[0]]),sub(P[T3[2]],P[T3[0]]));if(dot(g,d)>0)continue;
   if(M[T3[0]]==3){continue;}float al_=.42f;float w=1-bu-bv;float x=al_*(w*Lu[T3[0]]+bu*Lu[T3[1]]+bv*Lu[T3[2]]),y=al_*(w*To[T3[0]]+bu*To[T3[1]]+bv*To[T3[2]]);l+=x;t+=y;dl=add(dl,mul(d,x/R));dt=add(dt,mul(d,y/R));}
  L2[i]=Ld[i]+l/R;T2[i]=Td[i]+t/R;AO[i]=ao/R;if(pass==2){DL[i]=add(DL[i],dl);DT[i]=add(DT[i],dt);}}
 memcpy(Lu,L2,4*tot);memcpy(To,T2,4*tot);fprintf(stderr,"rebond %d\n",pass+1);}
 f=fopen("sortie.bin","wb");fwrite(Lu,4,tot,f);fwrite(To,4,tot,f);fwrite(AO,4,tot,f);fwrite(DL,12,tot,f);fwrite(DT,12,tot,f);fclose(f);return 0;}
