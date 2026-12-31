#pragma once
#include "engine/saql.hpp"
#include <string>
using saql::V; using saql::tau;
// هندسة أصلية: مجلد قديم مغلق، وقاعدة مسدسة، ومدارج الطبقات
inline V rr(double u,double hx,double hz,double r){ // محيط مستطيل مدوّر الأركان
    double a=2*(hx-r),b=2*(hz-r),q=r*tau/4,L=2*a+2*b+4*q,s=fmod(u,1.)*L;
    auto arc=[&](double cx,double cz,double t0,double d){double t=t0+d/r;return V{cx+r*cos(t),0,cz+r*sin(t)};};
    if(s<b)return {hx,0,-hz+r+s}; s-=b; if(s<q)return arc(hx-r,hz-r,0,s); s-=q;
    if(s<a)return {hx-r-s,0,hz}; s-=a; if(s<q)return arc(-hx+r,hz-r,tau/4,s); s-=q;
    if(s<b)return {-hx,0,hz-r-s}; s-=b; if(s<q)return arc(-hx+r,-hz+r,tau/2,s); s-=q;
    if(s<a)return {-hx+r+s,0,-hz}; s-=a; return arc(hx-r,-hz+r,3*tau/4,s);
}
inline V hexa(double u,double R){ // مسدس بأركان ملساء، رؤوسه عند مواضع الكتب
    double t=u*tau,m=fmod(t+tau/12+tau,tau/6)-tau/12,flat=cos(tau/12)/cos(fabs(m)-tau/12);
    double k=pow(pow(flat,-60)+pow(.975,-60),-1./60);
    return {R*k*cos(t+tau/12+tau/6),0,R*k*sin(t+tau/12+tau/6)};
}
inline V turn(V p,double a){return {p.x*cos(a)+p.z*sin(a),p.y,-p.x*sin(a)+p.z*cos(a)};}
struct Put{V at;double yaw;double k;V operator()(V p)const{V q=turn(p*k,yaw);return q+at;}};
template<class R> void slab(saql::Scene&s,const std::string&id,int nu,unsigned c,double ro,double me,double y,double h,double e,R ring,Put T,double rib=0){
    int nv=rib>0?64:22;
    s.patch(id.c_str(),nu,nv,c,ro,me,{0,0,0},{0,0,0},{0,1,0},0,[=](double u,double v){
        double in=0,yy,sc=1;
        if(v<.25){sc=.02+.98*v/.25;in=e;yy=h;}
        else if(v<.35){double t=(v-.25)/.1*tau/4;in=e*(1-sin(t));yy=h-e*(1-cos(t));}
        else if(v<.65){double t=(v-.35)/.3;yy=(h-e)*(1-2*t);in=rib*(.5-.5*cos(t*tau*11));}
        else if(v<.75){double t=(v-.65)/.1*tau/4;in=e*(1-cos(t));yy=-h+e*(1-sin(t));}
        else {sc=1-.98*(v-.75)/.25;in=e;yy=-h;}
        V p=ring(u,in);return T(V{p.x*sc,y+yy,p.z*sc});});
}
template<class C> void tube(saql::Scene&s,const std::string&id,int nu,int nv,unsigned c,double ro,double me,double r,C path,Put T){
    s.patch(id.c_str(),nu,nv,c,ro,me,{0,0,0},{0,0,0},{0,1,0},0,[=](double u,double v){
        V p=path(u),d=(path(fmod(u+1e-4,1.))-path(fmod(u+1-1e-4,1.))).unit(),n=V{0,1,0}.cross(d).unit();
        double a=v*tau;return T(p+n*(r*cos(a))+V{0,r*sin(a),0});});
}
inline void book(saql::Scene&s,const std::string&n,unsigned leather,Put T){
    const double X=.15,Z=.205;const unsigned gold=0xF4D49C;
    auto cov=[=](double u,double in){return rr(u,X-in,Z-in,.012);};
    slab(s,n+"cover",64,leather,.42,0,.056,.0085,.005,cov,T);
    slab(s,n+"back",64,leather,.42,0,-.056,.0085,.005,cov,T);
    slab(s,n+"pages",64,0xF0E2CC,.85,0,0,.049,.003,[=](double u,double in){V p=rr(u,X-.012-in,Z-.012-in,.006);return V{p.x-.004,0,p.z};},T,.0022);
    s.patch((n+"spine").c_str(),20,72,leather,.4,0,{0,0,0},{0,0,0},{0,1,0},0,[=](double u,double v){
        double a=tau/4+u*tau/2,z=(v*2-1)*(Z-.002),b=0;for(int i=0;i<4;i++)b+=exp(-pow((v-.17-.22*i)/.018,2));
        double k=1+.10*b;return T(V{-X+.006+.030*k*cos(a),.0635*(1+.03*b)*sin(a),z});});
    s.patch((n+"medal").c_str(),72,14,gold,.34,.3,{0,0,0},{0,0,0},{0,1,0},0,[=](double u,double v){
        double a=u*tau,r=(.02+.98*v),w=.045*(1+.10*cos(a*12)+.10*fabs(cos(a*2)));
        return T(V{.004+r*w*cos(a),.0635+.009*(1-pow(r,6))*(1+.22*cos(r*17)),r*w*1.42*sin(a)});});
    for(int i=0;i<2;i++){double g=.016+.012*i;tube(s,n+"frame"+char('a'+i),96,8,gold,.36,.3,i?.0014:.0026,[=](double u){V p=rr(u,X-g,Z-g,.012);return V{p.x+.004,.0645,p.z};},T);}
}
inline void stage(saql::Scene&s){
    Put I{{0,0,0},0,1};
    slab(s,"base",192,0x3A1828,.5,0,-.05,.05,.016,[](double u,double in){return hexa(u,1.42-in);},I);
    slab(s,"plinth",192,0x4C2235,.42,0,.012,.014,.006,[](double u,double in){return hexa(u,.86-in);},I);
    tube(s,"inlay",192,8,0xF4D49C,.36,.3,.005,[](double u){V p=hexa(u,1.30);p.y=.001;return p;},I);
    const double rad[4]={.33,.60,.81,.93},hy[4]={1.28,.94,.605,.32};
    for(int i=0;i<4;i++)tube(s,std::string("ring")+char('1'+i),192,6,0xC98F7C,.5,.3,.0022,[=](double u){V p=hexa(u,rad[i]);p.y=hy[i];return p;},I);
}
inline unsigned leather(int b){static const unsigned c[6]={0xC06A10,0x15699F,0x2C7F3E,0xB52C50,0x5B3DB5,0xB5A637};return c[b];}
inline Put seat(int b){double a=(-90+60*b)*tau/360;return {{1.13*cos(a),.0655*1.05,1.13*sin(a)},tau/4-a,1.05};}
