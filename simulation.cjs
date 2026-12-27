const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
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
  assert.deepEqual(JSON.parse(options.body),{name:'无名鼠',distance:123,score:100,lines:1,version:'v3'});
  await loadBoard();
  assert.match(calls[1].url,/order=distance.desc&limit=10$/);
  assert.match($('today').textContent,/今日鼠 33 米/);
  assert.equal($('topTen').children[0].children[1],'历史鼠');
  player.value='小鼠';player.oninput();assert.equal(storage.get('magnetMouse.name'),'小鼠');
  start();fetch=async()=>{throw Error('offline')};end('test');
  await loadBoard();assert.match($('upload').textContent,/失败/);
  start();assert.equal(mode,'run');
})()`,environment).then(()=>console.log('Simulation passed'));
