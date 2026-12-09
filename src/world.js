// Provisional world geometry and collision footprints. Units are metres.
// `add` is the renderer's primitive collector; the returned footprints are
// also consumed by movement collision without creating a second world copy.
export function buildWorld({add,cube,sphere,white,road,concrete}) {
// Training ground, adjacent street, facilities and a small neighborhood scene.
add(-50,-.16,0,100,.25,150,[.31,.38,.28]);add(0,-.15,0,150,.25,150,[.35,.39,.27]);for(let i=0;i<12;i++)add(0,-.01,-29.7+i*5.4,37,.05,5.4,i%2?[.22,.37,.16]:[.25,.40,.18]);
function line(x,z,w,d){add(x,.025,z,w,.015,d,white)}line(0,-32.4,36,.10);line(0,32.4,36,.10);line(-18,0,.10,64.8);line(18,0,.10,64.8);line(0,0,36,.1);for(let i=0;i<64;i++){let a=i*Math.PI/32;add(Math.cos(a)*5,.028,Math.sin(a)*5,.51,.016,.095,white,cube,-a-Math.PI/2)}for(let sign of [-1,1]){let z=sign*32.4;line(0,z-sign*10,22,.1);line(-11,z-sign*5,.1,10);line(11,z-sign*5,.1,10);for(let x of [-3.5,3.5]){add(x,1.2,z,.12,2.4,.12,white);add(x,.055,z+sign*1.6,.08,.08,3.2,white);add(x,1.2,z+sign*3.2,.08,2.4,.08,white)}add(0,2.4,z,7.12,.12,.12,white);add(0,2.4,z+sign*3.2,7.1,.08,.08,white);for(let i=0;i<19;i++)add(-3.5+i*7/18,1.2,z+sign*3.2,.025,2.4,.025,[.76,.78,.72]);for(let j=1;j<7;j++)add(0,j*.35,z+sign*3.2,7,.025,.025,[.76,.78,.72]);}
add(29,.02,0,8,.06,130,road);add(23,.07,0,3,.13,130,concrete);add(35,.07,0,3,.13,130,concrete);for(let i=-7;i<=7;i++)add(29,.06,i*8, .10,.015,3,[.8,.79,.62]);
const buildings=[];function building(x,z,w,d,h,col){buildings.push({x,z,w,d,h});add(x,h/2,z,w,h,d,col);add(x,h+.12,z,w+.5,.25,d+.5,[.30,.32,.30]);for(let y=1.65;y<h-.4;y+=2.6)for(let xx=x-w/2+1.4;xx<x+w/2-.6;xx+=2.6){add(xx,y,z-d/2-.02,1.05,1.1,.06,[.18,.27,.30]);add(xx,y-.6,z-d/2-.07,1.3,.10,.2,concrete)}add(x,1.0,z-d/2-.03,.95,2,.07,[.26,.21,.17])}
building(-25,-14,8,12,4,[.64,.60,.51]);building(-25,2,8,11,3.7,[.68,.67,.58]);building(43,-21,10,12,6.3,[.67,.57,.47]);building(43,-4,10,12,4.2,[.65,.65,.59]);building(43,15,10,13,7.5,[.56,.60,.56]);building(43,35,10,12,4.5,[.70,.64,.55]);building(-25,23,9,10,4.1,[.64,.60,.53]);building(-52,-22,12,14,5.1,[.61,.56,.48]);building(-52,8,12,14,4.7,[.70,.63,.52]);building(-52,30,12,12,6.1,[.58,.61,.56]);add(-39,.01,0,7,.04,130,road);add(-70,.02,0,4,.05,130,road);
for(let i=0;i<13;i++){let z=-45+i*7.4;add(21,1.25,z,.22,2.5,.22,[.32,.25,.16]);add(21,3.1,z,2.8,3.7,2.8,[.25,.40,.18],sphere);if(i%2===0){add(36,2.7,z,.13,5.4,.13,[.34,.37,.36]);add(35.45,5.35,z,1.2,.13,.25,[.34,.37,.36])}}
for(let i=0;i<8;i++){let x=-14+i*4;add(x,.24,-20,.19,.48,.19,[.96,.40,.08],sphere);add(x,.055,-20,.36,.1,.36,[.96,.45,.08])}

return buildings;
}
