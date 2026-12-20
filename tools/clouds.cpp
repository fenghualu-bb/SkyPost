// Generate an optical-depth atlas for the low and high layers of the skyscape.
#include <algorithm>
#include <cmath>
#include <vector>
#include <random>
#include <cstdio>
using namespace std;
constexpr int X=648, Y=388, Z=205, N=64;
float vol[Z][Y][X], light[Z][Y][X], noise[N*N*N];
unsigned char out[Y][X][2];
std::mt19937 rng(731391);
inline float random01(){return float(rng()>>8)/16777216;}
inline float noise3(float x,float y,float z){
 x+=128;y+=128;z+=128;int a=int(x),b=int(y),c=int(z);x-=a;y-=b;z-=c;
 auto cubic=[](float a){return a*a*(3-2*a);};
 x=cubic(x);y=cubic(y);z=cubic(z);
 int a1=(a+1)&63;a&=63;b&=63;c&=63;
 auto row=[&](int k){return noise[k+a]*(1-x)+noise[k+a1]*x;};
 auto plane=[&](int k){return row(k+b*64)*(1-y)+row(k+((b+1)&63)*64)*y;};
 return plane(c*4096)*(1-z)+plane(((c+1)&63)*4096)*z;
}
inline float sq(float x){return x*x;}
inline float sat(float v){return max(0.f,min(v,1.f));}
struct Sphere{float x,y,z,r;};
void generate(int variant){
 vector<Sphere> b;
 float tall=variant==1||variant==3?1.f:.55f;
 for(int i=0;i<15;i++){
   float x=(i-7)*.109f;
   float y=-.255f-.04f*random01();
   b.push_back({x,y,(random01()-.5f)*.16f,.095f+random01()*.075f});
 }
 float center=variant==0?-.25f:variant==1?.13f:variant==2?.22f:-.2f;
 if(variant!=2) b.push_back({center,-.17f+tall*.34f,.06f,.318f});
 for(int i=0;i<21;i++){
  float x=random01()*1.32f-.66f;
  float y=-.245f+(1.04f-abs(x-center))*random01()*.38f*tall;
  float r=(.132f+random01()*.108f)*(1-abs(x)*.22f);
  b.push_back({x,y,random01()*.31f-.155f,r});
 }
 for(int i=0;i<71;i++){
  Sphere s=b[15+i%18];
  float u=random01()*6.28f,v=random01()*3.14f;
  b.push_back({s.x+s.r*.87f*sinf(u)*sinf(v),s.y+s.r*.87f*cosf(v),s.z+s.r*.85f*cosf(u)*sinf(v),.042f+random01()*.075f});
 }
 for(float &v:noise) v=random01()-.5f;
 for(int k=0;k<Z;k++)for(int j=0;j<Y;j++){
  float z=(k-Z*.5f)/Z*.987f,y=(Y*.5f-j)*2.f/X;
  Sphere row[150];int n=0;
  for(auto &s:b){
   float d=sq(y-s.y)+sq(z-s.z);
   if(d<sq(s.r+.123f))row[n++]={s.x,d,0,s.r};
  }
  for(int i=0;i<X;i++){
    float x=i*2.f/X-1.f;
    float d=-1.f;
    for(int l=0;l<n;l++){
     Sphere s=row[l];float p=sq(x-s.x)+s.y;
     if(p<sq(s.r+.12f)){float q=s.r-sqrtf(p);d=max(d,q)+sq(max(.046f-abs(q-d),0.f))*5.435f;}
    }
    if(d>-.118f){
     float f=.139f*(noise3(x*7,y*7,z*7)+.51f*noise3(x*16,y*16,z*16)+.24f*noise3(x*33,y*33,z*33)+.124f*noise3(x*71,y*71,z*71)+.066f*noise3(x*143,y*143,z*143));
     d=min(d+f, y+.453f+.138f*noise3(x*3.1f,z*3.2f,0)+f*.72f);
     vol[k][j][i]=sat(d*25)*sat((.975f-abs(x))*13)*sat((y+.564f)*7);
    }else vol[k][j][i]=0;
  }
 }
 for(int k=Z-1;k>=0;k--)for(int j=0;j<Y;j++)for(int i=0;i<X;i++){
   float l=0;
   if(i>0&&k<Z-1&&j>0)
    l=.55f*(light[k][j-1][i-1]*.47f+light[k][j-1][i]*.53f)+.45f*(light[k+1][j-1][i-1]*.47f+light[k+1][j-1][i]*.53f);
   light[k][j][i]=l+vol[k][j][i]*.054f;
 }
 for(int j=0;j<Y;j++)for(int i=0;i<X;i++){
  float a=0,l=0;
  for(int k=Z-1;k>=0;k--){
    float v=vol[k][j][i];if(v<.001f)continue;
    float w=(1-a)*(1-expf(-v*.183f));
    float t=light[k][j][i];
    float vlight=.67f*expf(-t*.96f)+.26f*expf(-t*.15f)+.32f*sat(1.05f-float(j)/Y);
    l+=vlight*w;
    a+=w;if(a>.998f)break;
  }
  out[j][i][0]=(unsigned char)roundf(255*sat(l/(a+.00001f)));
  out[j][i][1]=(unsigned char)roundf(255*sat(a));
 }
 fwrite(out,1,sizeof(out),stdout);
}
int main(){for(int i=0;i<4;i++)generate(i);}
