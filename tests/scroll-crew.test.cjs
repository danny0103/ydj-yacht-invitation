const assert = require('node:assert/strict');
require('../scroll-crew.js');
const { build, sample } = globalThis.CrewTimeline;

function metrics(width, viewport) {
  const ratio=width/375;
  const box=(x,y,w,h)=>({x:x*ratio,y,w:w*ratio,h});
  return {width,viewport,top:0,size:Math.min(82,width*.18),end:4475,
    yacht:box(22.5,470,330,200),svgScale:330*ratio/560,svgInsetX:0,svgInsetY:17.5,
    heroDate:box(84,796,207,45),letterBody:box(36,1200,303,200),signature:box(36,1530,303,43),
    date:box(36,2003,303,136),calendar:box(36,2462,146,82),map:box(192,2462,147,82),
    dressTitle:box(43,2975,289,74),photo:box(55,3276,265,331),closing:box(0,3860,375,600),
    countdown:box(36,4260,303,140),liftX:24*ratio,liftY:4784,liftWidth:327*ratio};
}

for(const [width,viewport] of [[305,740],[375,844],[520,900]]) {
  const m=metrics(width,viewport);
  for(let person=0;person<3;person++) {
    const path=build(m,person);
    assert.equal(path.at(-1).t,m.end,'Every choreography must finish before scrolling runs out');
    assert.ok(path.every((node,i)=>i===0||node.t>path[i-1].t));
    assert.deepEqual(sample(path,0,person).pose,{sheet:'white',row:0},'Start seated on the boat');
    const at=(mode,fraction=.5)=>{const i=path.findIndex(node=>node.mode===mode);assert.ok(i>0);return sample(path,path[i-1].t+(path[i].t-path[i-1].t)*fraction,person);};
    const cue=at('point-invitation');
    assert.equal(cue.pose.row,person===2?2:1);
    assert.equal(cue.mirror,person===1?-1:1);
    assert.deepEqual(at('point-date').pose,{sheet:'white',row:2});
    assert.equal(at('button-play').black,1);
    assert.equal(at('button-play').blackRow,person,'Standing, sitting and jumping must use different black poses');
    assert.ok(Math.abs(at('change-white').black-.5)<1e-9);
    assert.equal(at('point-outfits').black,0);
    assert.equal(at('point-outfits').mirror,person===0?1:-1);
    const positions=Array.from({length:450},(_,i)=>Math.min(m.end,i*10));
    const forward=positions.map(y=>sample(path,y,person));
    const reverse=[...positions].reverse().map(y=>sample(path,y,person)).reverse();
    assert.deepEqual(reverse,forward,'Scroll reversal must restore positions, poses and clothes exactly');
    forward.forEach((state,i)=>{
      assert.ok([state.x,state.y,state.angle,state.scale,state.black].every(Number.isFinite));
      if(state.pose.sheet==='classic'&&state.pose.row===2)
        assert.ok(positions[i]>m.end-190,'Overhead lifting must never appear in earlier sections');
    });
    const final=sample(path,m.end,person);
    assert.deepEqual(final.pose,{sheet:'classic',row:2});
    assert.equal(final.black,0);
    assert.equal(final.y,m.liftY+75,'Hands must align with the raised button');
  }
}
console.log('Passed: 3 viewport sizes × 3 characters; scene poses, wardrobe, finale-only lifting and exact scroll reversal.');
