/* The page's measured landmarks are the stage; scroll position is the only clock. */
(function (root) {
  'use strict';
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, p) => a + (b - a) * p;
  const ease = p => p * p * (3 - 2 * p);
  const pose = (sheet, row) => ({ sheet, row });
  const SIT = pose('white', 0), POINT = pose('white', 1), DOWN = pose('white', 2);
  const RUN = pose('white', 3), WAVE = pose('classic', 0), DANCE = pose('classic', 1), CARRY = pose('classic', 2);

  function build(m, person) {
    const size = m.size, tall = size * 4 / 3, w = m.width;
    const centered = (cx, y, scale = 1) => ({x: cx - size * scale / 2, y, scale});
    const time = (box, fraction = .54) => box.y + m.top + box.h / 2 - m.viewport * fraction;
    const side = person === 1 ? w - size - 3 : 3;
    const other = person === 1 ? 3 : w - size - 3;
    const row = [0, 1, 2][person];
    const nodes = [];
    function add(t, position, mode, art, extra = {}) {
      const previous = nodes.at(-1);
      nodes.push({t: Math.max(previous ? previous.t + 1 : 0, t), ...position, mode, pose: art, mirror: 1, black: 0, blackRow: row, ...extra});
    }
    // Sitting hips meet three real deck coordinates in the yacht SVG.
    const boatScale = .76;
    const deck = [[150,141],[278,100],[426,147]][person];
    const boat = centered(m.yacht.x + m.svgInsetX + deck[0] * m.svgScale,
      m.yacht.y + m.svgInsetY + deck[1] * m.svgScale - tall * boatScale * .67, boatScale);
    const cueTime = Math.max(220, time(m.heroDate));
    const cue = person === 0
      ? {x: Math.max(3, m.heroDate.x - size * .94), y:m.heroDate.y + m.heroDate.h * .55 - tall * .46, scale:1}
      : person === 1
        ? {x:Math.min(w-size-3,m.heroDate.x+m.heroDate.w-size*.06), y:m.heroDate.y+m.heroDate.h*.55-tall*.46, scale:1}
        : {x:w/2-size*.63, y:m.heroDate.y-tall-8, scale:1};
    const cueArt = person === 2 ? DOWN : POINT;
    const cueMirror = person === 1 ? -1 : 1;
    add(0, boat, 'sit-boat', SIT);
    add(Math.max(35,cueTime-180), boat, 'sit-boat', SIT);
    add(cueTime, cue, 'hop-to-invitation', cueArt, {mirror:cueMirror, travel:RUN});
    add(cueTime+105, cue, 'point-invitation', cueArt, {mirror:cueMirror});
    // Running, tumbling and bowing through the letter, with no overhead hands.
    add(time(m.letterBody,.62), {x:side,y:m.letterBody.y+person*90,scale:.9}, 'run-letter', RUN, {mirror:person===1?-1:1});
    add(time(m.signature,.62), centered(w*(.2+person*.3),m.signature.y-tall-16,.9), 'tumble', RUN);
    add(time(m.signature,.42), centered(w*(.2+person*.3),m.signature.y-tall-16,.9), 'bow', WAVE);
    const date = {x:m.date.x+m.date.w*[.16,.49,.84][person]-size*.60,y:m.date.y-tall-7,scale:1};
    add(time(m.date,.66)-50, date, 'hop-to-date', DOWN, {travel:RUN});
    add(time(m.date,.43), date, 'point-date', DOWN);
    // White -> black during landing; three different button-top performances.
    const buttonScale=.94, bh=tall*buttonScale;
    const button = person === 0 ? centered(m.calendar.x+m.calendar.w*.5,m.calendar.y-bh,buttonScale)
      : person === 1 ? centered(m.map.x+m.map.w*.77,m.map.y-bh*.67,buttonScale)
        : centered(m.map.x+m.map.w*.23,m.map.y-bh-9,buttonScale);
    const buttonArt = [WAVE,SIT,DANCE][person];
    const buttonTime = time(m.calendar,.61);
    add(buttonTime, button, 'jump-to-buttons', buttonArt, {black:1,blackRow:row,travel:RUN});
    add(buttonTime+125, button, 'button-play', buttonArt, {black:1,blackRow:row});
    const change = centered(m.dressTitle.x+m.dressTitle.w*(.15+person*.35),m.dressTitle.y-tall-15);
    const changeTime=time(m.dressTitle,.56);
    add(changeTime-70,change,'arrive-black',WAVE,{black:1,blackRow:0});
    add(changeTime+70,change,'change-white',WAVE,{black:0,blackRow:0});
    // Yaya points at the gown; the men point at the jacket and trousers.
    const photoScale=.86, pw=size*photoScale, ph=tall*photoScale;
    const photo = person === 0
      ? {x:Math.max(2,m.photo.x-pw*.9),y:m.photo.y+m.photo.h*.35-ph*.45,scale:photoScale}
      : {x:Math.min(w-pw-2,m.photo.x+m.photo.w-pw*.08),y:m.photo.y+m.photo.h*(person===1?.27:.62)-ph*.45,scale:photoScale};
    const photoTime=time(m.photo,.57);
    add(photoTime-85,photo,'hop-to-outfits',POINT,{mirror:person===0?1:-1,travel:RUN});
    add(photoTime+155,photo,'point-outfits',POINT,{mirror:person===0?1:-1});
    add(time(m.closing,.65),{x:other,y:m.closing.y+125+person*80,scale:.94},'skip',RUN,{mirror:person===1?1:-1});
    add(Math.min(m.end-420,time(m.countdown,.55)),centered(w*(.2+person*.3),m.countdown.y-tall-20,.94),'dance',DANCE);
    add(m.end-330,{x:side,y:m.liftY+140+person*12,scale:1},'run-finale',RUN);
    const carrying=centered(m.liftX+m.liftWidth*(.17+person*.33),m.liftY+75+62);
    add(m.end-190,carrying,'gather',WAVE,{travel:RUN});
    // The overhead-carry artwork appears ONLY in these final two beats.
    add(m.end-145,carrying,'raise-hands',CARRY);
    add(m.end,{...carrying,y:m.liftY+75},'lift',CARRY);
    return nodes;
  }
  function sample(path, scroll, person = 0) {
    let a=path[0],b=path[1];
    for(let i=1;i<path.length;i++) { b=path[i];if(scroll<=b.t||i===path.length-1)break;a=b; }
    const p=clamp((scroll-a.t)/Math.max(1,b.t-a.t)),q=ease(p),mode=b.mode;
    let x=mix(a.x,b.x,q),y=mix(a.y,b.y,q),angle=0,turn=1;
    const jumping=/hop|jump-to|tumble/.test(mode);
    if(jumping)y-=Math.sin(Math.PI*p)*(mode==='tumble'?58:46);
    if(/run|skip|gather/.test(mode))y-=Math.abs(Math.sin(p*Math.PI*7))*6;
    if(mode==='tumble')angle=360*p;
    if(mode==='sit-boat')angle=Math.sin(p*Math.PI*2+person)*2;
    if(mode==='bow')angle=Math.sin(p*Math.PI)*13;
    if(mode==='dance'){angle=Math.sin(p*Math.PI*6+person)*10;y-=Math.abs(Math.sin(p*Math.PI*6+person))*8;}
    if(mode==='button-play'){
      if(person===2)y-=Math.abs(Math.sin(p*Math.PI*3))*29;
      else angle=Math.sin(p*Math.PI*3)*(person===1?3:2);
    }
    if(mode==='change-white')turn=Math.cos(p*Math.PI*2);
    const art=b.travel && p<.84 ? b.travel : b.pose;
    return {x,y,angle,scale:mix(a.scale,b.scale,q),mirror:b.mirror,turn,
      pose:art,black:mix(a.black,b.black,q),blackRow:b.blackRow,mode,
      spark:mode==='change-white'?Math.sin(Math.PI*p):0};
  }
  root.CrewTimeline={build,sample,clamp,ease};
})(typeof window==='undefined'?globalThis:window);
