const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const source=html.split('<script>')[1].split('</script>')[0];
assert.match(html, /id="bgm" src="harvest\.mp3"/);
for(const [,file] of html.matchAll(/<(?:img|audio) [^>]*src="([^"]+)"/g)){
  assert.ok(fs.statSync(__dirname+'/'+file).size>0,file);
}
const noop=()=>{}, nodes={}, calls=[], storage=new Map();
function element(){
  return {value:'',children:[],append(...items){this.children.push(...items)},
    replaceChildren(){this.children=[]},getContext:()=>new Proxy({},{get:()=>noop}),setAttribute:noop,blur:noop,addEventListener:noop};
}
const environment={assert,calls,storage,noop,AbortController,setTimeout,clearTimeout,location:{protocol:'file:'},
  localStorage:{getItem:key=>storage.get(key),setItem:(k,v)=>storage.set(k,v)},
  document:{getElementById:id=>nodes[id]??=element(),querySelector:element,createElement:element,addEventListener:noop},
  addEventListener:noop,requestAnimationFrame:noop,window:{},
  fetch:async(url,options)=>{
    calls.push({url,options});
    const daily=url.includes('created_at=gte.');
    return {ok:true,json:async()=>[{name:daily?'今日鼠':'历史鼠',distance:daily?33:99}]};
  }};
require('node:vm').runInNewContext(source.replace('\nresize();','\n')+`
(async()=>{
  effect=burst=playMusic=makeCard=noop;
  W=416;X=208;unit=60;
  for(const height of [840,960]){
    H=height;base=H*.685;horizon=H*.215;
    for(let z=0;z<=CFG.crest;z+=.25){
      assert.ok(py(z)>py(z+.25));
      const groundY=470+(py(z)-horizon)*780/(base-horizon);
      for(let edge=0;edge<=CFG.lanes;edge++){
        const groundX=576+(edge-3)*162*(groundY-470)/780;
        assert.ok(Math.abs(px(edge,z)-(X+(groundX-576)*unit/162))<1e-6);
      }
    }
  }
  reset();mode='run';
  for(let i=0;i<750&&lines===0;i++){
    if(absorbed===3&&lane===1)move(1);
    tick(1/120);
  }
  assert.equal(lines,1);assert.equal(score,100);
  reset();mode='run';attach(car(0,0,2,1,0),-1,0);
  assert.equal(score,20);assert.equal(flying.length,1);assert.equal(wall.length,0);
  for(const [height,z,width,miss] of [[4,2,1,true],[4,3.99,2,true],[4,4.01,1,false],[4,4,2,false],[0,.02,1,false]]){
    reset();mode='run';nextCar=100;
    if(height)wall=[car(0,0,1,height,0)];
    const incoming=car(0,z,width,1,0);
    cars=[incoming];move(-1);tick(.016);
    assert.equal(!!incoming.missed,miss);
    assert.equal(absorbed,miss?0:1);
    if(miss){move(1);move(-1);tick(.016);assert.equal(absorbed,0)}
  }
  dist=123.8;score=100;lines=1;end('test');end('test');
  assert.equal(calls.length,1);
  const {options}=calls[0];
  assert.equal(options.headers.Authorization,'Bearer '+options.headers.apikey);
  assert.equal(options.method,'POST');
  assert.deepEqual(JSON.parse(options.body),{name:'无名鼠',distance:123,score:100,lines:1,version:'pig'});
  await loadBoard();
  assert.ok(calls.slice(1).every(c=>c.url.includes('version=eq.pig')));
  assert.match(calls[1].url,/order=distance.desc&limit=10$/);
  assert.match($('today').textContent,/今日鼠 33 米/);
  assert.equal($('topTen').children[0].children[1],'历史鼠');
  player.value='小鼠';player.oninput();assert.equal(storage.get('magnetMouse.name'),'小鼠');
  start();fetch=async()=>{throw Error('offline')};end('test');
  await loadBoard();assert.match($('upload').textContent,/失败/);
  start();assert.equal(mode,'run');
  for(let x=0;x<4;x++)attach(car(lane+x,0,1,1,0),x,0);
  for(let i=0;i<60;i++)tick(.01);
  assert.equal(lines,1);assert.equal(score,100);assert.equal(wall.length,0);
  assert.equal(flying.length,4);assert.ok(boost>0);
  wall=[car(0,0,1,2,0),car(0,2,1,1,0)];
  attach({...car(1,3,1,2,0),tanker:true},0,3);
  assert.equal(front(0,4),1);assert.equal(score,200);
  reset();mode='run';
  const seen=new Set();
  for(let i=0;i<3000;i++){
    age=i;dist=i*5;cars=[];spawn();
    for(const a of cars){
      assert.ok(!a.kind && a.x>=0 && a.x+a.w<=6);
      seen.add(a.tanker?'pumpkin':a.w+'x'+a.h);
    }
  }
  assert.equal([...seen].sort().join(','),'1x1,1x2,2x1,3x1,pumpkin');
})()`,environment).then(()=>console.log('Simulation passed'));
