// Transparent controls handle gestures. Studer stores the six trims together.
autowatch = 0;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;
let g = mgraphics;
const dark = [.12,.12,.13], ink = [.21,.21,.22], white = [.96,.96,.96];
const paths = ["THRU","INPUT","SYNC","REPRO"], tapes = ["250","456","900","GP9"];
const speeds = ["OFF","7.5","15","30"], calibration = ["+3","+6","+7.5","+9"];
const red = [.59,.13,.11];
let v = [.5,.5,1,2/3,1/3,1/3,0,.18,.6565,.35,.88,.35,.88,0,.5,.5,1];
let ready = false, secondary = false, bypass = false, playing = false;
let angle = 0, last = 0;
let nextFrame;
function status(s) { ready = s === "ready"; stopReel(); g.redraw(); }
function secondaryview(s) { secondary = !!s; }
function panelLayoutChanged() { stopReel(); }
function stopReel() {
    if (nextFrame) nextFrame.cancel();
    last = 0;
}
function playstate(active) {
    playing = !!active;
    if (!playing) stopReel();
    else if (ready && !compact && !bypass) g.redraw();
}
function values(off,...args) {
    if (args.length !== v.length) return;
    // Retain hidden calibration values for the next expansion without repainting.
    const visible = secondary && !compact ? args.length : 6;
    const changed = !!off !== bypass || args.some((n,i)=>i<visible && n!==v[i]);
    bypass = !!off;
    v = args;
    if (!changed) return;
    if (bypass) stopReel();
    g.redraw();
}
function choice(i) { return Math.round(v[i]*3); }
function db(i) {
    const n = (v[i]-.5)*(i===0 ? (v[i]<.5?24:48) : (v[i]<.5?48:24));
    return (n>=.05?"+":"")+(Math.abs(n)<.05?0:n).toFixed(1)+" dB";
}
const black = [.035,.032,.03], silver = [.81,.81,.82], tau = 2*Math.PI;
function color(c,a=1) { g.set_source_rgba(...c,a); }
function rect(x,y,w,h,c,a) {
    if(c) color(c,a);
    g.rectangle(x,y,w,h); g.fill();
}
function dot(x,y,r,c,a) {
    if(c) color(c,a);
    g.ellipse(x-r,y-r,2*r,2*r); g.fill();
}
function ring(x,y,r,w,c,a) {
    color(c,a); g.set_line_width(w);
    g.ellipse(x-r,y-r,2*r,2*r); g.stroke();
}
function line(x,y,a,b,w,c,opacity) {
    color(c,opacity); g.set_line_width(w); g.move_to(x,y); g.line_to(a,b); g.stroke();
}
function text(s,x,y,size,c=dark,bold=false) {
    g.select_font_face("Arial","normal",bold?"bold":"normal");
    g.set_font_size(size); color(c);
    g.move_to(x-g.text_measure(s)[0]/2,y); g.show_text(s);
}
function gradient(x,y,x2,y2,...colors) {
    const p=g.pattern_create_linear(x,y,x2,y2);
    colors.forEach((c,i)=>p.add_color_stop_rgba(i/(colors.length-1),...c,1));
    g.set_source(p);
}
// Keep the expensive machining marks and artwork out of the animation loop.
// Use device-independent coordinates, with a 2x backing store for Retina.
const layers = new Map();
function layer(id,w,h,draw,revision=0) {
    if (typeof MGraphics === "undefined") { draw(); return; }
    let item=layers.get(id);
    if (!item || item.revision!==revision) {
        const previous=g;
        g=new MGraphics(2*w,2*h);
        try {
            g.scale(2,2);
            draw();
            item={image:new Image(g), revision};
            layers.set(id,item);
        } finally { g=previous; }
    }
    // image_surface_draw scales the diagonal of a rotated rectangle in Max.
    // Paint the surface through the current transform so the reel stays round.
    g.save();
    g.scale(.5,.5);
    g.set_source_surface(item.image,0,0);
    rect(0,0,2*w,2*h);
    g.restore();
}
function grain(x,y,w,h) {
    let n=91231;
    function noise(){ n=(n*16807)%2147483647; return n/2147483647; }
    for(let i=0;i<h*2;i++) {
        const yy=y+i*.5;
        rect(x,yy,w,.47,noise()<.5?white:ink,.026*noise());
        for(let l=x;l<x+w;){
            const len=Math.min(5+noise()*45,x+w-l);
            rect(l,yy,len,.4,noise()<.5?white:ink,.051*noise());
            l+=len;
        }
    }
}
function plate(x,y,w,h) {
    gradient(x,y,x+w*.97,y+h*.38,[.74,.735,.74],[.85,.85,.86],[.8,.795,.8],[.87,.865,.87],[.78,.78,.79]);
    rect(x,y,w,h);
    grain(x,y,w,h);
    line(x,y+.4,x+w,y+.4,.8,white,.82);
    line(x,y+h-.5,x+w,y+h-.5,1,black,.55);
    line(x+.35,y,x+.35,y+h,.7,white,.7);
    line(x+w-.4,y,x+w-.4,y+h,.8,dark,.66);
}
function screw(x,y,r) {
    dot(x,y+.3,r+.4,white,.68); dot(x,y,r,dark);
    gradient(x-r,y-r,x+r,y+r,white,[.42,.4,.4],silver);
    dot(x,y,r*.86); dot(x,y,.58*r,ink);
    line(x-r*.44,y+r*.44,x+r*.44,y-r*.44,.55,black);
}
function shadow(x,y,r) {
    for(let i=6;i>0;i--) dot(x+.5,y+1.6+i*.21,r+i*.8,black,.08);
}
// Circular tool marks over a soft, directional reflection, not a glass highlight.
function turned(r) {
    gradient(-r,-r,r,r,white,[.77,.76,.76],[.85,.84,.84],[.76,.75,.75]);
    dot(0,0,r);
    for(let j=0;j<120;j++) {
        const a=tau*j/120, b=a+.062;
        const light=.162*Math.cos(4*a+.8)+.052*Math.cos(8*a+.4);
        color(light>0?white:ink,Math.abs(light));
        g.move_to(0,0); g.line_to(r*Math.cos(a),r*Math.sin(a));
        g.line_to(r*Math.cos(b),r*Math.sin(b)); g.fill();
    }
    for(let d=1;d<r;d+=.48) ring(0,0,d,.26,Math.sin(d*123)>0?white:ink,.125);
}
function knobFace() {
    g.save(); g.translate(26,26);
    shadow(0,0,19);
    dot(0,0,19.5,black);
    gradient(-10,-19,10,19,white,[.58,.57,.57],ink,white);
    dot(0,0,18.9);
    turned(18);
    ring(0,0,18,.5,white,.64);
    g.restore();
}
function dial(i,x,y,name,labels) {
    const span=labels?1.52:4.7, steps=labels?3:12;
    const scale=compact ? .707 : 1;
    g.save(); g.translate(x,y); g.scale(scale,scale);
    for(let k=0;k<=steps;k++) {
        const a=span*(k/steps-.5), dx=Math.sin(a),dy=-Math.cos(a);
        line(21*dx,21*dy,25*dx,25*dy,labels?1.35:1,ink);
        if(labels && !compact) text(labels[k],[-32,-11,11,32][k],k===0||k===3?-21:-26,9.4);
    }
    g.save(); g.translate(-26,-26); layer("knob",52,52,knobFace); g.restore();
    g.rotate(span*(v[i]-.5));
    rect(-1.6,-17.8,3.2,35.6,[.68,.67,.67],.78);
    line(-1.55,-17.6,-1.55,17.6,.45,dark,.62);
    line(1.55,-17.6,1.55,17.6,.6,white);
    rect(-1.05,-17.7,2.1,8.5,dark);
    g.restore();
    if(compact) {
        text(labels?labels[choice(i)]:db(i),x,y-20,8.7);
        text(name,x,y+24,8.8);
    } else {
        if(!labels) {
            text(db(i),x,y-27,9.3);
            text(i===0?"-12":"-24",x-27,y+19,8.1);
            text(i===0?"+24":"+12",x+27,y+19,8.1);
        }
        text(name,x,y+30,10);
    }
}
function badge(x,y,w,h) {
    rect(x+.7,y+1.2,w+1,h+1,black,.24);
    rect(x-.5,y-.5,w+1,h+1,dark);
    plate(x,y,w,h);
    gradient(x,y,x,y+h*.48,[.14,.135,.13],[.28,.275,.27],ink);
    rect(x+.6,y+.6,w-1.2,h*.48);
    line(x,y+h*.5,x+w,y+h*.5,.6,white);
    g.save(); g.translate(x+w/2,y); g.scale(w/67,h/28);
    g.scale(1.28,1);
    text("STUDER",0,10.9,10.8,white,true);
    text("A800",0,25.6,12.6);
    g.restore();
}
function button(i,y) {
    // Thru is itself a bypass path. Keep the selected path visible in every view.
    const lit=i===choice(2);
    const x=compact?5:17, w=compact?46:52, h=compact?21:23;
    for(let k=3;k>0;k--) rect(x-k*.48,y+1-k*.22,w+k*.95,h+k*.55,black,.12);
    rect(x-1,y-1,w+2,h+2,black);
    gradient(x,y,x+.06*w,y+h,[.64,.6,.54],black,[.32,.29,.26],black);
    rect(x,y,w,h);
    rect(x+1.1,y+1.1,w-2.2,h-2.2,lit?[.89,.62,.31]:[.25,.21,.17]);
    const edge=lit?[1,.8,.51]:[.6,.54,.43];
    const center=lit?[1,.987,.933]:[.78,.73,.63];
    gradient(x,y+1,x,y+h-1,edge,center,center,edge);
    rect(x+1.8,y+1.8,w-3.6,h-3.6);
    for(let j=0;j<4;j++) {
        rect(x+1.8+j,y+2,1,h-4,edge,.76-j*.18);
        rect(x+w-2.8-j,y+2,1,h-4,edge,.76-j*.18);
    }

    line(x+2.5,y+2.3,x+w-2.5,y+2.3,.7,white,.75);
    line(x+2.4,y+2.4,x+2.4,y+6,.6,white,.72);
    line(x+w-2.4,y+h-2.4,x+w-2.4,y+h-6,.5,white,.53);
    text(paths[i],x+w/2,y+h/2+3.1,compact?8.7:9.6,i===2?red:dark);
}
function reelWindow(outer,inner,depth) {
    g.move_to(-outer+2,-43); g.line_to(outer-2,-43);
    g.curve_to(outer,-43,outer+.6,-42,outer,-39);
    g.line_to(inner,-depth-2);
    g.curve_to(inner,-depth,inner-1,-depth,inner-2,-depth);
    g.line_to(2-inner,-depth);
    g.curve_to(1-inner,-depth,-inner,-depth,-inner,-depth-2);
    g.line_to(-outer,-39);
    g.curve_to(-outer-.6,-42,-outer,-43,-outer+2,-43);
    g.close_path();
}
function spool(stock) {
    g.save(); g.translate(50,50);
    const gold=stock===0, gp9=stock===3;
    const base=gold?[.81,.64,.34]:gp9?[.72,.09,.08]:stock===1?[.835,.83,.83]:[.72,.71,.71];
    const rim=gold?[1,.86,.54]:gp9?[.91,.24,.18]:white;
    const shade=gold?[.63,.43,.15]:gp9?[.47,.05,.04]:[.56,.55,.55];
    dot(0,0,48.6,ink);
    gradient(-38,-40,32,41,shade,rim,shade,rim);
    dot(0,0,48.25);
    gradient(-42,-33,34,41,shade,base,base,base,shade);
    dot(0,0,47.55);
    for(let d=15;d<47.5;d+=.54) ring(0,0,d,.29,Math.sin(d*53)>0?rim:dark,.083);
    for(let k=0;k<3;k++) {
        g.save(); g.rotate(k*tau/3+Math.PI/6);
        const outer=[8.5,4.4,11.9,6.1][stock], inner=[5.7,3.8,7.8,4.6][stock];
        reelWindow(outer,inner,20); color(rim,.9); g.set_line_width(1.05); g.stroke();
        gradient(-outer,-43,outer,-43,black,[.26,.235,.215],[.34,.31,.29],black);
        reelWindow(outer,inner,20); g.fill();
        gradient(-outer,-22,inner,-22,[.125,.064,.03],[.32,.19,.095],[.19,.095,.044]);
        // The brown tape pack ends inside the outer flange.
        g.move_to(-inner,-22);g.line_to(-outer*.85,-35);
        g.curve_to(-outer*.35,-36,outer*.35,-36,outer*.85,-35);
        g.line_to(inner,-22);
        g.curve_to(inner,-19.5,-inner,-19.5,-inner,-22); g.fill();
        for(let l=0;l<12;l++) line(-inner,-23-l,inner,-23-l,.3,black,.19);
        g.restore();
    }
    for(let k=0;k<6;k++) {
        const a=tau*k/6+.19;
        screw(16.7*Math.cos(a),16.7*Math.sin(a),1.85);
    }
    dot(0,0,14.4,black); ring(0,0,14.4,.4,rim);
    gradient(-9,-12,9,13,ink,black,[.3,.29,.29],black);
    dot(0,0,13.7); ring(0,0,10.7,.6,silver);
    gradient(-6,-9,6,9,ink,silver,[.4,.4,.4]);
    dot(0,0,9.3);
    for(const dx of [-5,5]) for(const dy of [-3,3]) dot(dx,dy,.7,black);
    g.save(); g.rotate(-.64);
    rect(-2,-10,4.8,20,dark);
    gradient(-2,0,2,0,white,[.63,.63,.64],silver);
    rect(-2,-10,3.9,20); g.restore();
    if(gold) {
        rect(22,-10,19,20,[.89,.71,.4],.8);
        text("UA",31.5,-1,9.5,black,true);
        line(22,0,41,0,.4,dark,.72); text("250",31.5,8,8,black);
    } else if(stock===1) {
        rect(21,-7,22,14,white,.28);
        for(const y of [-5.7,5.7]) line(21,y,43,y,.35,ink,.68);
        text("456",32,3.7,10.5,black,true);
    } else if(stock===2) {
        rect(21,-15,21,30,black);
        text("HIGH OUTPUT",31.5,-10,2.7,white,true);
        text("TAPE",31.5,-6,3.7,white,true);
        text("900",31.5,4,10.6,[.92,.21,.16],true);
        text("STUDIO",31.5,9,3.9,white,true);
        text("MASTER",31.5,13,3.8,rim,true);
    } else {
        for(let j=0;j<3;j++) line(20+6*j,-2,31+6*j,4,2.6,white,.65);
        text("GP9",31,-.5,10,black,true);
    }
    g.restore();
}
// The cover hides 35% of the diameter. Only animate after a visible paint.
function reel() {
    const speed=choice(3), stock=choice(4), r=compact?27:48;
    if (playing && ready && !bypass && !compact && speed) {
        const now=Date.now();
        if(last) angle=(angle-Math.min(now-last,150)*.00065*(1 << (speed-1)))%tau;
        last=now;
        if(!nextFrame) nextFrame=new Task(function(){g.redraw();},this);
        nextFrame.cancel(); nextFrame.schedule(42);
    } else last=0;
    g.save(); g.translate(compact?140:244,(compact?0:20)+.3*r);
    g.scale(r/48,r/48);
    shadow(0,0,48);
    if(!compact) g.rotate(angle);
    g.translate(-50,-50);
    layer("reel"+stock,100,100,()=>spool(stock));
    g.restore();
    if(bypass) text("BYPASSED",compact?140:244,compact?48:93,compact?8:9,red,true);
}
function faceplate() {
    plate(0,0,compact?224:400,compact?145:169);
    const sep=compact?56:86;
    line(sep,0,sep,169,.7,ink,.58);
    line(sep+1,0,sep+1,169,.8,white,.7);
    if(compact) badge(4,6,48,25);
    else {
        badge(10,25,66,26);
        for(const x of [6,394]) for(const y of [55,143]) screw(x,y,2.9);
    }
}
function controls() {
    for(let i=0;i<4;i++) button(i,compact?37+27*i:57+27*i);
    const left=compact?85:139, center=compact?140:244, right=compact?195:350;
    const top=compact?32:55, lower=compact?109:130;
    dial(4,left,top,"TAPE",tapes); dial(5,right,top,"CAL",calibration);
    dial(0,left,lower,"INPUT"); dial(3,center,lower,"IPS",speeds); dial(1,right,lower,"OUTPUT");
}
function toolbar() {
    plate(0,0,400,20);
    line(0,20,400,20,.8,black,.76);
    g.save(); g.translate(14,10);g.rotate(-.43);
    line(-6,0,-1,0,1.3,ink);
    rect(-3,-2.5,5,5,ink);
    for(const y of [-1.4,1.4]) line(1,y,5,y,.9,ink);
    g.restore();
    text("Open plug-in",52,13.5,10);
    text("v1.0",139,13.5,8,ink);
    text(secondary?"◀ Secondary":"Secondary ▶",350,13.5,10);
}
function primary() {
    const w=compact?224:400, h=compact?145:169;
    layer("plate"+w,w,h,faceplate);
    layer("controls"+w,w,h,controls,[bypass,...v.slice(0,6)].join("/"));
    reel();
    if(compact) drawWrapperFooter();
    else layer("toolbar",400,21,toolbar,secondary);
}
function trimFace() {
    g.save(); g.translate(20,20);
    for(let i=0;i<11;i++) {
        const a=4.7*(i/10-.5);
        line(14*Math.sin(a),-14*Math.cos(a),16*Math.sin(a),-16*Math.cos(a),.75,ink);
    }
    dot(0,.6,13.4,white); dot(0,0,13.3,black);
    gradient(-9,-12,9,12,white,ink,black,[.7,.67,.64]);
    dot(0,0,12.4); dot(0,0,11.3,dark);
    turned(10.2);
    ring(0,0,10.2,.6,white,.7);
    g.restore();
}
function trim(i,x,y,name) {
    text(name,x,y-19,9);
    g.save();g.translate(x-20,y-20);layer("trim",40,40,trimFace);g.restore();
    g.save();g.translate(x,y);g.rotate(4.7*(v[i]-.5));
    rect(-1.6,-9.6,3.2,19.5,white);
    rect(-1.4,-9.8,2.4,19.4,dark);
    rect(-.8,-9.4,1.4,18.3,black);
    dot(0,-8,2,black);
    g.restore();
    const s=i===8?(v[i]*15.5).toFixed(2)+" V":i>=14?(v[i]*50-25).toFixed(1)+" dB":(v[i]*10).toFixed(2);
    text(s,x,y+25,8.6);
}
function pair(i,x,y,name) {
    const eq=i===6, aes=eq && choice(3)===3;
    for(let k=0;k<2;k++){
        const cx=x+(k?17:-17), active=k===Math.round(v[i]);
        text((eq?["NAB","CCIR"]:["OFF","ON"])[k],cx,y,8.5,white);
        const led=eq||!k?[1,.71,.12]:[.6,.96,.26], lit=active&&!aes&&!bypass;
        if(lit) for(let d=9;d>4;d--) dot(cx,y+9,d,led,.048);
        dot(cx,y+9,4.1,black); dot(cx,y+9,3.35,lit?led:ink);
        dot(cx-1,y+8,1,white,lit ? .7 : .25);
        gradient(cx,y+15,cx,y+35,[.55,.55,.55],black,[.37,.37,.37]);
        dot(cx,y+25,10.2); dot(cx,y+25,9.3,black);
        const cap=active?[.6,.15,.11]:[.12,.11,.11];
        gradient(cx,y+17,cx,y+33,active?[.79,.31,.25]:[.32,.32,.32],cap,black);
        dot(cx,y+25,active?6.9:8.1); dot(cx,y+25.8,active?5.7:6.5,cap);
        ring(cx,y+25.8,active?5.7:6.5,.4,white,.24);
    }
    text(aes?"AES · "+(v[i]?"50":"60")+" Hz":name,x,y+49,9,white);
}
function chassis() {
    gradient(0,0,0,169,ink,[.085,.08,.08],[.14,.135,.13]); rect(0,0,400,169);
    grain(0,0,400,169);
    gradient(0,0,0,169,[.81,.7,.51],[.39,.31,.19],[.62,.49,.28]);
    rect(4,4,239,161);rect(6,6,235,157,black);
    const stripes=[[.81,.32,.28],[.92,.68,.32],[.87,.82,.75],[.56,.65,.76]];
    for(let j=0;j<4;j++){
        const x=11+j*58;
        plate(x,8,56,152);
        text(["DRIVER","SYNC","REPRO","NOISE"][j],x+28,20,9);
        line(x+1,24,x+55,24,.5,ink);
        rect(x+43,24.5,12,134.5,stripes[j],.84);
        line(x+43,24,x+43,159,.6,dark,.72);
        g.save();g.translate(x+52,92);g.rotate(-Math.PI/2);
        text(["HF DRIVER","SYNC EQ","REPRO EQ","NOISE"][j],0,0,8.6);
        g.restore();
        for(const y of [31,152]) screw(x+49,y,2.6);
    }
    line(254,86,389,86,.65,black);
    line(254,87,389,87,.55,white,.33);
    for(const x of [251,393]) for(const y of [8,161]) screw(x,y,2.5);
}
function drawer() {
    layer("chassis",400,169,chassis);
    for(let j=0;j<4;j++) {
        const x=32+j*58, i=[7,9,11,14][j];
        trim(i,x,56,j===3?"HUM":"HF");
        trim(i+1,x,122,["BIAS","LF","LF","HISS"][j]);
    }
    pair(6,284,27,"EQUALISER"); pair(13,360,27,"NOISE"); pair(16,284,101,"AUTO CAL");
}
function viewWidth() { return compact?224:secondary?800:400; }
function paint() {
    g.save();
    try {
        g.scale(g.size[0]/viewWidth(),g.size[1]/169);
        primary();
        if(!compact && secondary) {
            g.translate(400,0);
            layer("drawer",400,169,drawer,[bypass,v[3],...v.slice(6)].join("/"));
        }
    } finally { g.restore(); }
}
function onclick(px,py) {
    const x=px*viewWidth()/g.size[0], y=py*169/g.size[1];
    if(compact) overviewClick(x,y,false);
    else if(y<20 && x<86 && ready) outlet(0,"action");
    else if((y<20 && x>=300 && x<400)||(x<86 && y>=20 && y<55)) outlet(0,"toggleSecondary");
}
onclick.local=1;
function notifydeleted() { stopReel(); layers.clear(); }
