#include "book.hpp"
void product(saql::Scene& s){
    stage(s);
    book(s,"book_",0xC06A10,Put{{0,0,0},0,1});
    auto ball=[](double u,double v){double a=u*tau,t=(.004+.992*v)*tau/2;return V{sin(t)*cos(a),cos(t),sin(t)*sin(a)};};
    s.patch("bead",16,10,0xF3D9D2,.35,0,{0,0,0},{0,0,0},{0,1,0},0,ball);
    s.patch("beadlo",7,5,0xF3D9D2,.35,0,{0,0,0},{0,0,0},{0,1,0},0,ball);
    s.patch("link",7,1,0xFF8F70,.4,0,{0,0,0},{0,0,0},{0,1,0},0,[](double u,double v){double a=u*tau;return V{cos(a),v,sin(a)};});
}
