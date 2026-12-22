/* Comblement par morceaux de pelage (PatchMatch + vote, multi-échelle appelé depuis Python).
   img : float RGB h*w*3 ; trou : 1 = à remplir ; src : 1 = centre de morceau utilisable comme source ; pv : pénalité par pixel d'écart vertical */
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define P 4
static unsigned long long S=88172645463325252ULL; static inline unsigned rnd(){S^=S<<13;S^=S>>7;S^=S<<17;return (unsigned)(S>>11);}
static float dist(const float*I,const unsigned char*dom,int w,int h,int ax,int ay,int bx,int by,float best){
  float d=0;int n=0;
  for(int j=-P;j<=P;j++){int ya=ay+j; if(ya<0||ya>=h)continue; for(int i=-P;i<=P;i++){int xa=ax+i; if(xa<0||xa>=w||!dom[ya*w+xa])continue; const float*a=I+3*(ya*w+xa),*b=I+3*((by+j)*w+bx+i); float r=a[0]-b[0],g=a[1]-b[1],l=a[2]-b[2]; d+=r*r+g*g+l*l;n++;}
    if(n>20&&d/(81.f)>best)return 1e30f;}
  return n?d/n:1e30f;}
void combler(float*I,const unsigned char*trou,const unsigned char*dom,const unsigned char*src,int w,int h,int em,int pmi,float pv,float ph,int*nx,int*ny,int init){
  int N=w*h; int*sx=malloc(N*4),*sy=malloc(N*4),ns=0; for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(src[y*w+x]){sx[ns]=x;sy[ns++]=y;} if(!ns)return;
  unsigned char*cible=calloc(N,1); for(int y=0;y<h;y++)for(int x=0;x<w;x++)if(trou[y*w+x])for(int j=-P;j<=P;j++)for(int i=-P;i<=P;i++){int a=x+i,b=y+j;if(a>=0&&b>=0&&a<w&&b<h&&dom[b*w+a])cible[b*w+a]=1;}
  float*D=malloc(N*4),*A=malloc(N*12),*W=malloc(N*4);
  if(init)for(int k=0;k<N;k++)if(cible[k]){ int y=k/w; int best=rnd()%ns; for(int t=0;t<12;t++){int r=rnd()%ns; if(abs(sy[r]-y)+abs(sx[r]-k%w)/3<abs(sy[best]-y)+abs(sx[best]-k%w)/3)best=r;} nx[k]=sx[best];ny[k]=sy[best]; }
  for(int k=0;k<N;k++)if(cible[k]&&(nx[k]<0||nx[k]>=w||ny[k]<0||ny[k]>=h||!src[ny[k]*w+nx[k]])){int r=rnd()%ns;nx[k]=sx[r];ny[k]=sy[r];}
  for(int e=0;e<em;e++){
    #define C(x,y,a,b,best) (dist(I,dom,w,h,x,y,a,b,best)+pv*abs((b)-(y))+ph*abs((a)-(x)))
    for(int y=0;y<h;y++)for(int x=0;x<w;x++){int k=y*w+x;if(cible[k])D[k]=C(x,y,nx[k],ny[k],1e30f);}
    for(int it=0;it<pmi;it++){int f=it&1; for(int q=0;q<N;q++){int k=f?N-1-q:q;if(!cible[k])continue;int x=k%w,y=k/w,s=f?1:-1;
        if(x+s>=0&&x+s<w&&cible[k+s]){int a=nx[k+s]-s,b=ny[k+s];if(a>=0&&a<w&&src[b*w+a]){float d=C(x,y,a,b,D[k]);if(d<D[k]){D[k]=d;nx[k]=a;ny[k]=b;}}}
        if(y+s>=0&&y+s<h&&cible[k+s*w]){int a=nx[k+s*w],b=ny[k+s*w]-s;if(b>=0&&b<h&&src[b*w+a]){float d=C(x,y,a,b,D[k]);if(d<D[k]){D[k]=d;nx[k]=a;ny[k]=b;}}}
        for(int R=w>h?w:h;R>=1;R/=2){int a=nx[k]+(int)(rnd()%(2*R+1))-R,b=ny[k]+(int)(rnd()%(2*R+1))-R;if(a<0||b<0||a>=w||b>=h||!src[b*w+a])continue;float d=C(x,y,a,b,D[k]);if(d<D[k]){D[k]=d;nx[k]=a;ny[k]=b;}}
    }}
    memset(A,0,N*12);memset(W,0,N*4);
    for(int y=0;y<h;y++)for(int x=0;x<w;x++){int k=y*w+x;if(!cible[k])continue;float wt=expf(-D[k]/(2*(e==em-1?60.f:200.f)))+1e-6f;int R=e==em-1?1:P;
      for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){int a=x+i,b=y+j;if(a<0||b<0||a>=w||b>=h||!trou[b*w+a])continue;const float*p=I+3*((ny[k]+j)*w+nx[k]+i);float ww=wt*(e==em-1&&(i||j)?0.15f:1);A[3*(b*w+a)]+=ww*p[0];A[3*(b*w+a)+1]+=ww*p[1];A[3*(b*w+a)+2]+=ww*p[2];W[b*w+a]+=ww;}}
    for(int k=0;k<N;k++)if(trou[k]&&W[k]>0){I[3*k]=A[3*k]/W[k];I[3*k+1]=A[3*k+1]/W[k];I[3*k+2]=A[3*k+2]/W[k];}
  }
  free(sx);free(sy);free(cible);free(D);free(A);free(W);}
