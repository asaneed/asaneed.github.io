#pragma once
#include "book.hpp"
// حلقة سلسلة، وقلادة مفصّصة لكل راوٍ
inline V oval(double u,double L,double R){double q=tau/2*R,T=2*L+2*q,s=fmod(u,1.)*T;
    if(s<L)return {R,-L/2+s,0}; s-=L; if(s<q){double a=s/R;return {R*cos(a),L/2+R*sin(a),0};} s-=q;
    if(s<L)return {-R,L/2-s,0}; s-=L; double a=tau/2+s/R;return {R*cos(a),-L/2+R*sin(a),0};}
template<class C> void wire(saql::Scene&s,const std::string&id,int nu,int nv,unsigned c,double ro,double me,double r,C path,Put T,double flat=1){
    s.patch(id.c_str(),nu,nv,c,ro,me,{0,0,0},{0,0,0},{0,1,0},0,[=](double u,double v){
        V p=path(u),d=(path(fmod(u+1e-4,1.))-path(fmod(u+1-1e-4,1.))).unit(),n=V{0,0,1}.cross(d).unit();
        double a=v*tau;return T(p+n*(r*cos(a))+V{0,0,flat*r*sin(a)});});}
inline double lobe(double a){return 1+.045*pow(fabs(cos(a*6)),.7)*1.0;}
inline void pendant(saql::Scene&s,const std::string&n,unsigned enamel,Put T){
    const unsigned gold=0xF0C987;const double R=.30;
    wire(s,n+"rim",192,14,gold,.24,.9,.017,[=](double u){double a=u*tau,k=R*lobe(a);return V{k*cos(a),k*sin(a),0};},T,1.5);
    wire(s,n+"rin",144,10,gold,.24,.9,.0065,[=](double u){double a=u*tau,k=.215;return V{k*cos(a),k*sin(a),.022};},T);
    for(int f=0;f<2;f++){double z=f?-1:1;
      s.patch((n+(f?"faceb":"facea")).c_str(),144,30,enamel,.32,.05,{0,0,0},{0,0,0},{0,1,0},0,[=](double u,double v){
        double a=(f?-1:1)*u*tau,r=.02+.98*v,k=R*lobe(a)*r,m=exp(-pow((r-.86)/.09,2));
        return T(V{k*cos(a),k*sin(a),z*(.018+.006*(1-r*r)+.0055*m*(.5+.5*cos(a*24)))});});
      s.patch((n+(f?"bossb":"bossa")).c_str(),144,34,gold,.27,.85,{0,0,0},{0,0,0},{0,1,0},0,[=](double u,double v){
        double a=(f?-1:1)*u*tau,r=.015+.985*v,w=.165*(1+.13*pow(fabs(cos(a*4)),1.4)+.05*cos(a*16)),k=w*r;
        double h=.030+.016*(1-pow(r,7))+.0075*cos(a*8)*sin(tau/2*r)*r+.004*cos(r*tau*2.5);
        return T(V{k*cos(a),k*sin(a),z*h*(r>.96?(1-r)/.04*.45+.55:1)});});}
    for(int i=0;i<2;i++){double y=i?-1:1;wire(s,n+"loop"+char('a'+i),40,10,gold,.24,.9,.011,[=](double u){double a=u*tau;return V{.034*cos(a),y*(R*1.045+.030)+.034*sin(a),0};},T);}
}
inline void clink(saql::Scene&s,const std::string&id,Put T){wire(s,id,56,12,0xF0C987,.22,.92,.0125,[](double u){return oval(u,.085,.040);},T);}
