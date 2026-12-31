#include "parts.hpp"
void product(saql::Scene& s){
    Put I{{0,0,0},0,1};
    slab(s,"base",192,0x3A1828,.5,0,-.05,.05,.016,[](double u,double in){return hexa(u,1.42-in);},I);
    slab(s,"plinth",192,0x4C2235,.42,0,.012,.014,.006,[](double u,double in){return hexa(u,.86-in);},I);
    tube(s,"inlay",192,8,0xF4D49C,.36,.3,.005,[](double u){V p=hexa(u,1.30);p.y=.001;return p;},I);
    book(s,"book_",0xC06A10,I); pendant(s,"med_",0x5E1430,I); clink(s,"clink",I);
    auto ball=[](double u,double v){double a=u*tau,t=(.004+.992*v)*tau/2;return V{sin(t)*cos(a),cos(t),sin(t)*sin(a)};};
    s.patch("bead",16,10,0xF3D9D2,.35,0,{0,0,0},{0,0,0},{0,1,0},0,ball);
    s.patch("beadlo",7,5,0xF3D9D2,.35,0,{0,0,0},{0,0,0},{0,1,0},0,ball);
    s.patch("link",8,1,0xF0C987,.3,.6,{0,0,0},{0,0,0},{0,1,0},0,[](double u,double v){double a=u*tau;return V{cos(a),v,sin(a)};});
    // مشهد ثابت للصورة البديلة
    for(int k=0;k<2;k++)pendant(s,std::string("still")+char('a'+k)+"_",0x5E1430,Put{{0,k?-1.02:.52,0},k?.35:-.3,1});
    int c=0;for(double y:{1.76,1.60,1.44,1.28,1.12,.96,.05,-.11,-.27,-.43,-.57,-1.5,-1.66,-1.82}){clink(s,"stillk"+std::to_string(c),Put{{0,y,0},(c%2)?tau/4:0.,1});c++;}
}
