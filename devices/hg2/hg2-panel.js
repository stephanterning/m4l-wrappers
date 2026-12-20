// The transparent live.* objects above this panel own the controls and gestures.
autowatch = 0;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;
const g = mgraphics;
const white = [.94,.95,.97], silver = [.68,.71,.75], blue = [.16,.55,1];
const black = [.017,.02,.025], steel = [.22,.24,.27], navy = [.035,.12,.24];
let v = [1,.5,.5,0,.5,.5,0,0,.5,.5,.5,.5,.5,1];
let ready = false;

function values(...next) {
    if (next.length !== v.length || next.every((n,i) => n === v[i])) return;
    v = next;
    g.redraw();
}
function status(s) { ready = s === "ready"; }
function color(c) { g.set_source_rgba(c[0],c[1],c[2],1); }
function boxFill(x,y,w,h,r,c) {
    color(c);
    if (r) g.rectangle_rounded(x,y,w,h,r,r);
    else g.rectangle(x,y,w,h);
    g.fill();
}
function dot(x,y,r,c) {
    color(c); g.ellipse(x-r,y-r,2*r,2*r); g.fill();
}
function line(x,y,a,b,w,c) {
    color(c); g.set_line_width(w); g.move_to(x,y); g.line_to(a,b); g.stroke();
}
function label(t,x,y,size,c=white,bold=true) {
    g.select_font_face("Arial","normal",bold ? "bold" : "normal");
    g.set_font_size(size); color(c);
    g.move_to(x-g.text_measure(t)[0]/2,y); g.show_text(t);
}
function dial(i,x,y,r,title,baseline) {
    for (let k=0;k<=12;k++) {
        const a = Math.PI*(.75+k/8);
        dot(x+(r+4)*Math.cos(a),y+(r+4)*Math.sin(a),r>18?1.15:.85,white);
    }
    dot(x,y+1,r+1,black); dot(x,y,r,steel); dot(x,y+.6,r-1,black);
    dot(x,y-1,r*.82,[.115,.12,.13]); dot(x,y+1,r*.7,[.065,.07,.08]);
    const a = Math.PI*(.75+1.5*v[i]);
    line(x,y,x+(r-1)*Math.cos(a),y+(r-1)*Math.sin(a),2,white);
    label(title,x,baseline,r>18?10:8.5);
    label(Math.round(100*v[i])+"%",x,baseline+11,9,silver,false);
}
function lamp(i,x,y,title) {
    dot(x,y,8,black); dot(x,y,6.6,steel); dot(x,y,5,v[i]?blue:[.36,.37,.38]);
    dot(x-1,y-1,2.7,v[i]?white:silver);
    label(title,x,y+20,8.5,v[i]?blue:white);
}
function selector(i,x,y,w,names) {
    names.forEach((s,k)=>{
        const on = Math.round(v[i]*2)===k;
        boxFill(x+k*w,y,w-1,17,3,on?navy:[.097,.105,.115]);
        label(s,x+(k+.5)*w,y+12,9,on?blue:silver);
    });
}
function tube(x) {
    boxFill(x-18,43,36,81,18,black);
    const on=v[0]>.5;
    for (let k=0;k<6;k++) {
        const b=(k+1)/6;
        boxFill(x-15+2*k,48+6*k,30-4*k,71-7*k,14-2*k,
            on?[.02+.08*b,.06+.40*b,.16+.84*b]:[.09,.10,.12]);
    }
    for (const d of [-1,1]) {
        line(x+d*5,107,x+d*2,69,1.7,on?white:steel);
        for (let y=53;y<101;y+=16) {
            line(x-d*12,y,x,y+15,2,steel);
            line(x,y,x+d*12,y+15,2,steel);
        }
    }
    dot(x,107,3,on?white:steel);
}
function db(n) { return (n>0?"+":"")+n.toFixed(1)+" dB"; }
function overview() {
    label(v[0]?"BLACK BOX   HG-2":"HG-2   ·   BYPASSED",112,17,11,v[0]?blue:silver);
    for(const [i,x,t] of [[4,30,"SAT"],[1,84,"PENTODE"],[2,140,"TRIODE"],[12,194,"OUTPUT"]])
        dial(i,x,51,15,t,82);
    lamp(3,30,113,"IN/OUT"); lamp(6,84,113,"ALT TUBE"); lamp(7,140,113,"AIR");
    label("MIX",194,113,9); label(Math.round(100*v[13])+"%",194,133,10,blue);
    drawWrapperFooter();
}
function paint() {
    g.save(); g.scale(g.size[0]/(compact?224:520),g.size[1]/169);
    boxFill(0,0,520,169,0,[.075,.079,.084]);
    if (compact) { overview(); g.restore(); return; }
    boxFill(0,0,520,28,0,black); line(0,28,520,28,1,steel);
    boxFill(7,5,80,18,3,steel); label("Open plug-in",47,17,10);
    label("CAL.",115,17,9,silver);
    selector(9,132,5,121/3,["Dark","Norm","Bright"]);
    for (const [i,x,t,s] of [[10,304,"Density",Math.round(200*v[10]-100)+"%"],
        [11,395,"Input",db(24*v[11]-12)],[13,479,"Mix",Math.round(100*v[13])+"%"]]) {
        label(t,x-26,17,9.5); label(s,x+16,17,9.5,blue,false);
        line(x-10,23,x+37,23,1.6,steel);
        line(x-10+(i===13?0:23.5),23,x-10+47*v[i],23,1.6,blue);
    }
    selector(5,25,46,41,["LOW","FLAT","HIGH"]); label("SAT. FREQ.",87,77,8.5);
    dial(4,87,110,15,"SATURATION",143);
    lamp(3,33,130,"IN/OUT"); lamp(6,141,130,"ALT TUBE");
    dial(1,178,76,22,"PENTODE",115);
    tube(238); tube(282);
    label(v[0]?"B L A C K   B O X":"BYPASSED",260,144,13,v[0]?blue:silver);
    label("A N A L O G   D E S I G N",260,156,7.5,silver);
    dial(2,342,76,22,"TRIODE",111);
    lamp(7,342,136,"AIR");
    dial(8,398,120,13,"AIR AMOUNT",147);
    dial(12,455,76,22,"OUTPUT",115);
    label("HG-2",479,149,14); label("v1.0",479,160,8,silver,false);
    g.restore();
}
function onclick(px,py) {
    if (!ready) return;
    const x=px*(compact?224:520)/g.size[0], y=py*169/g.size[1];
    if (compact) overviewClick(x,y,y<23);
    else if (x>=7 && x<=87 && y>=5 && y<=23) outlet(0,"action");
}
onclick.local=1;
