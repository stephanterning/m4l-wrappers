autowatch=0;inlets=1;outlets=1;
mgraphics.init();mgraphics.relative_coords=0;mgraphics.autofill=0;
var skin=null; // The builder can embed a locally supplied Oxford skin.
var vals=[0,0,0,0,1,0,1,0], state="cold";
var W=318,H=169;
function value(i,v){if(vals[i]!==v){vals[i]=v;mgraphics.redraw();}}
function status(s){if(state!==s){state=s;mgraphics.redraw();}}
var selection=null;
function selected(){var a=Array.prototype.slice.call(arguments);selection=a.length===4?a:null;mgraphics.redraw();}
function col(g,c){g.set_source_rgba(c[0],c[1],c[2],c.length===4?c[3]:1);}
function rect(g,x,y,w,h,c){col(g,c);g.rectangle(x,y,w,h);g.fill();}
function gradientRect(g,x,y,w,h,start,end,horizontal){
    var pattern=g.pattern_create_linear(x,y,horizontal?x+w:x,horizontal?y:y+h);
    pattern.add_color_stop_rgba(0,start[0],start[1],start[2],1);
    pattern.add_color_stop_rgba(1,end[0],end[1],end[2],1);
    g.set_source(pattern);g.rectangle(x,y,w,h);g.fill();
}
function rr(g,x,y,w,h,r,c){col(g,c);g.rectangle_rounded(x,y,w,h,r,r);g.fill();}
function txt(g,t,x,y,size,c,align,bold){
    g.select_font_face("Arial","normal",bold?"bold":"normal");g.set_font_size(size);
    var tw=g.text_measure(t)[0];col(g,c);g.move_to(x-(align===1?tw*.5:align===2?tw:0),y);g.show_text(t);
}
function art(g,x,y,w,h,X,Y,ww,hh){g.image_surface_draw(skin,x,y,w,h,X,Y,ww,hh);}
var dark=[.14,.17,.23],ink=[.045,.055,.075],pale=[.94,.96,1],yellow=[.85,.84,.57];
function readout(g,s,cx){
    rr(g,cx-23,45,46,15,2,[.06,.08,.12]);rr(g,cx-22,46,44,12,1,[.19,.23,.31]);
    txt(g,s,cx,56.4,11,yellow,1,false);
}
function fader(g,i,cx){
    var min=[-6,0,-50,-12][i],max=[12,100,50,0][i];
    var norm=Math.max(0,Math.min(1,(vals[i]-min)/(max-min)));
    var y=146-69*norm;
    rr(g,cx-12,64,24,97,2,[.21,.29,.44,.19]);
    rr(g,cx-2,74,4,76,2,[.19,.24,.34]);rr(g,cx-1,76,2,71,1,[.44,.51,.65]);
    if(skin) art(g,49,405,57,111,cx-12,y-14,24,29);
    else {
        rr(g,cx-11,y-10,22,20,3,[.72,.77,.87]);
        rect(g,cx-8,y-1,16,2,ink);
    }
}
function button(g,cx,y,label,v,oncolor){
    var c=v?oncolor:[.61,.66,.75];
    rr(g,cx-28,y+2,57,22,1,[.22,.24,.32]);rect(g,cx-28,y,56,22,[.25,.28,.35]);
    rect(g,cx-27,y+1,54,20,[.93,.95,.98]);rect(g,cx-25,y+3,50,16,c);
    rect(g,cx-24,y+4,48,2,[1,1,1,.20]);g.select_font_face("Arial","normal","bold");
    g.set_font_size(9);
    var labelWidth=g.text_measure(label)[0];
    var fontSize=Math.min(9,9*44/Math.max(1,labelWidth));
    txt(g,label,cx,y+14,fontSize,ink,1,true);
}
function paintFace(g){
    rect(g,0,0,W,H,dark);
    if(skin){
    art(g,5,6,875,47,2,2,314,23);
    art(g,8,58,11,619,2,27,60,140);art(g,279,58,10,619,64,27,189,140);
    art(g,864,58,12,619,255,27,61,140);
    }else{
        gradientRect(g,2,2,314,23,[.54,.64,.80],[.47,.56,.75],true);
        txt(g,"Oxford Inflator",159,18,14,pale,1,true);
        gradientRect(g,2,27,60,140,[.55,.65,.80],[.50,.60,.77],false);
        gradientRect(g,64,27,189,140,[.72,.77,.88],[.67,.73,.86],false);
        gradientRect(g,255,27,61,140,[.47,.56,.75],[.40,.48,.70],false);
    }
    rr(g,247,5,64,17,2,[.29,.37,.54]);
    txt(g,"Open plug-in",279,17,9,pale,1,true);
    var xs=[32,94,222,286],titles=["INPUT","EFFECT","CURVE","OUTPUT"];
    for(var i=0;i<4;i++){
        txt(g,titles[i],xs[i],41,11,i===0||i===3?pale:ink,1,true);
        var v=vals[i],display=i===0||i===3?v.toFixed(1)+" dB":i===1?Math.round(v)+" %":String(Math.round(v));
        readout(g,display,xs[i]);fader(g,i,xs[i]);
    }

    txt(g,"v1.3",158,41,9,[.34,.41,.54],1,false);
    button(g,158,68,"CLIP 0 dB",vals[6],[.82,.37,.43]);
    button(g,158,100,"BAND SPLIT",vals[5],[.85,.85,.54]);
    button(g,158,132,"EFFECT IN",vals[4],[.29,.80,.53]);
    if(selection)corners(g,selection);
}
// Drawn just inside Live's own corners, so one of the two pairs shows on any background.
// The buttons fill their whole rectangle with a dark frame, so theirs sit just outside.
function corners(g,r){
    var d=r[3]<40?-3:2,x=r[0]+d,y=r[1]+d,w=r[2]-2*d,h=r[3]-2*d,n=7;
    col(g,ink);g.set_line_width(1.5);
    g.move_to(x,y+n);g.line_to(x,y);g.line_to(x+n,y);
    g.move_to(x+w-n,y);g.line_to(x+w,y);g.line_to(x+w,y+n);
    g.move_to(x+w,y+h-n);g.line_to(x+w,y+h);g.line_to(x+w-n,y+h);
    g.move_to(x+n,y+h);g.line_to(x,y+h);g.line_to(x,y+h-n);
    g.stroke();
}
var compact=false, preDb=0, postDb=0, compactW=224, headerH=24, footerY=145;
function layoutmode(v){compact=Number(v)===1;mgraphics.redraw();}
var compensateOn=false;
function driveLinkChanged(v){compensateOn=Number(v)!==0;if(compact)mgraphics.redraw();}
function pretrim(v){preDb=Number(v);if(compact)mgraphics.redraw();}
function posttrim(v){postDb=Number(v);if(compact)mgraphics.redraw();}
function dbText(v){return (v>=0.05?"+":"")+(Math.abs(v)<0.05?0:v).toFixed(1)+" dB";}
function positionMark(g,cx,n){
    var top=68,span=40,x=cx-1;
    for(var k=0;k<5;k++)rect(g,x,top+k*span/4,k%2?6:12,1,[.15,.22,.33,.52]);
    var y=top+.5+(1-Math.max(0,Math.min(1,n)))*span;
    col(g,[.14,.22,.33]);g.move_to(x-9,y-4);g.line_to(x-2,y);g.line_to(x-9,y+4);g.close_path();g.fill();
}
function indicator(g,x,w,label,on,tint){
    rr(g,x,122,w,16,2,[.38,.44,.53]);
    rr(g,x+1,123,w-2,14,1,on?tint:[.76,.80,.87]);
    col(g,on?ink:[.38,.44,.53]);g.ellipse(x+4,127,5,5);
    if(on)g.fill();else{g.set_line_width(1);g.stroke();}
    txt(g,label,x+(w+8)/2,133,8.7,ink,1,true);
}
function paintCompact(g){
    rect(g,0,0,compactW,H,dark);
    gradientRect(g,1,1,222,22,[.57,.66,.81],[.49,.58,.75],true);
    txt(g,"Oxford Inflator",112,17.2,15,pale,1,true);
    var titles=["INPUT","EFFECT","CURVE","OUTPUT"],lo=[-6,0,-50,-12],hi=[12,100,50,0];
    for(var i=0;i<4;i++){
        var x=i*56,cx=x+28,v=vals[i],left=i===0,right=i===3;
        var a=left?[.58,.67,.80]:right?[.51,.60,.76]:[.75,.79,.89];
        var b=left?[.52,.61,.76]:right?[.44,.53,.69]:[.68,.73,.85];
        gradientRect(g,x+1,headerH,55,92,a,b,false);
        txt(g,titles[i],cx,37,10,ink,1,true);
        rr(g,x+3,41,50,17,2,dark);rr(g,x+4,42,48,15,1,[.20,.25,.32]);
        txt(g,left||right?dbText(v):i===1?Math.round(v)+" %":String(Math.round(v)),cx,53.8,11,[.97,.91,.51],1,true);
        positionMark(g,cx,(v-lo[i])/(hi[i]-lo[i]));
    }
    rect(g,1,116,222,29,[.65,.70,.81]);
    indicator(g,5,66,"CLIP 0 dB",vals[6],[.91,.63,.66]);
    indicator(g,75,74,"BAND SPLIT",vals[5],[.91,.85,.58]);
    indicator(g,153,66,"EFFECT IN",vals[4],[.61,.85,.69]);
    var neutral=[.28,.29,.30],fg=[.89,.91,.91];
    rect(g,0,footerY,compactW,H-footerY,neutral);
    rr(g,5,148,54,18,3,[.52,.55,.56]);rr(g,6,149,52,16,2,neutral);
    txt(g,"Expand",32,161,10,fg,1,true);
    const prefix="Pre Gain "+dbText(preDb)+"   Post Gain ";
    const value=dbText(postDb-(compensateOn?preDb:0));
    g.select_font_face("Arial","normal","normal");g.set_font_size(10);
    const size=Math.min(10,1540/(g.text_measure(prefix)[0]+g.text_measure(value)[0]));
    g.set_font_size(size);
    const valueX=218-g.text_measure(value)[0];
    txt(g,prefix,valueX,161,size,fg,2,false);
    txt(g,value,valueX,161,size,compensateOn?[1,159/255,64/255]:fg,0,false);
}
function paint(){
    var g=mgraphics,size=g.size;
    g.save();g.scale(size[0]/(compact?compactW:W),size[1]/H);
    if(compact)paintCompact(g);else paintFace(g);
    g.restore();
}
function onclick(x,y,but,cmd,shift,caps,alt,ctrl){
    if(!compact || state!=="ready" || ctrl || but!==1)return;
    var size=mgraphics.size;
    x=x*compactW/size[0];y=y*H/size[1];
    if(y<headerH && x>=58 && x<=166)outlet(0,"action");
    else if(y<footerY || (x>=5 && x<=59 && y>=148 && y<=166))outlet(0,"oxfordLayout",0);
}
onclick.local=1;
