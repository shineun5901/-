(() => {
  'use strict';
  const SAVE_KEY = 'my-little-dessert-save-v1';
  const $ = (s, root = document) => root.querySelector(s);
  const app = $('#app');

  const INGREDIENTS = {
    flour:{name:'밀가루',icon:'🌾',price:12}, sugar:{name:'설탕',icon:'🧂',price:10}, butter:{name:'버터',icon:'🧈',price:18},
    egg:{name:'달걀',icon:'🥚',price:14}, milk:{name:'우유',icon:'🥛',price:16}, cream:{name:'생크림',icon:'🍦',price:22},
    strawberry:{name:'딸기',icon:'🍓',price:25}, blueberry:{name:'블루베리',icon:'🫐',price:28}, chocolate:{name:'초콜릿',icon:'🍫',price:26},
    matcha:{name:'말차',icon:'🍵',price:30}, bean:{name:'커피 원두',icon:'🫘',price:24}, cheese:{name:'크림치즈',icon:'🧀',price:32},
    lemon:{name:'레몬',icon:'🍋',price:24}, vanilla:{name:'바닐라',icon:'🌼',price:34}
  };
  const RECIPES = {
    strawberryCake:{name:'딸기 생크림 케이크',icon:'🍰',type:'dessert',category:'케이크',level:1,price:145,difficulty:1,ingredients:{flour:2,egg:2,sugar:1,cream:2,strawberry:2}},
    chocoCookie:{name:'초코칩 쿠키',icon:'🍪',type:'dessert',category:'쿠키',level:1,price:82,difficulty:1,ingredients:{flour:2,butter:1,sugar:1,chocolate:1}},
    americano:{name:'아메리카노',icon:'☕',type:'drink',category:'커피',level:1,price:65,difficulty:1,ingredients:{bean:2}},
    strawberryLatte:{name:'딸기 라떼',icon:'🥤',type:'drink',category:'논커피',level:1,price:88,difficulty:1,ingredients:{milk:2,strawberry:1,sugar:1}},
    chocoCake:{name:'초코 케이크',icon:'🎂',type:'dessert',category:'케이크',level:2,price:175,difficulty:2,ingredients:{flour:2,egg:2,butter:1,chocolate:2,cream:1}},
    butterScone:{name:'버터 스콘',icon:'🥐',type:'dessert',category:'베이커리',level:2,price:110,difficulty:2,ingredients:{flour:2,butter:2,milk:1,sugar:1}},
    cafeLatte:{name:'카페라떼',icon:'☕',type:'drink',category:'커피',level:2,price:92,difficulty:2,ingredients:{bean:2,milk:2}},
    pudding:{name:'바닐라 푸딩',icon:'🍮',type:'dessert',category:'디저트',level:3,price:120,difficulty:2,ingredients:{egg:2,milk:2,sugar:1,vanilla:1}},
    matchaCake:{name:'말차 케이크',icon:'🍵',type:'dessert',category:'케이크',level:4,price:190,difficulty:3,ingredients:{flour:2,egg:2,cream:1,matcha:2}},
    cheeseCake:{name:'치즈케이크',icon:'🍰',type:'dessert',category:'케이크',level:5,price:215,difficulty:3,ingredients:{flour:1,egg:2,cheese:2,cream:1}},
    blueberryTart:{name:'블루베리 타르트',icon:'🫐',type:'dessert',category:'베이커리',level:6,price:225,difficulty:3,ingredients:{flour:2,butter:1,cream:1,blueberry:2}},
    lemonAde:{name:'레몬 에이드',icon:'🍹',type:'drink',category:'논커피',level:3,price:95,difficulty:2,ingredients:{lemon:2,sugar:1}},
    matchaLatte:{name:'말차 라떼',icon:'🍵',type:'drink',category:'논커피',level:4,price:115,difficulty:3,ingredients:{matcha:2,milk:2}},
    tiramisu:{name:'티라미수',icon:'🍰',type:'dessert',category:'디저트',level:7,price:255,difficulty:4,ingredients:{flour:1,egg:1,cream:2,bean:1,chocolate:1}},
    macaron:{name:'딸기 마카롱',icon:'🧁',type:'dessert',category:'쿠키',level:8,price:160,difficulty:4,ingredients:{egg:2,sugar:2,cream:1,strawberry:1}}
  };
  const RESEARCH = [
    {needs:['flour','egg','chocolate'],recipe:'chocoCake'}, {needs:['flour','butter','milk'],recipe:'butterScone'},
    {needs:['bean','milk'],recipe:'cafeLatte'}, {needs:['egg','milk','vanilla'],recipe:'pudding'},
    {needs:['lemon','sugar'],recipe:'lemonAde'}, {needs:['matcha','milk'],recipe:'matchaLatte'},
    {needs:['flour','cream','matcha'],recipe:'matchaCake'}, {needs:['flour','egg','cheese'],recipe:'cheeseCake'}
  ];
  const STAFF = [
    {id:'mina',name:'미나',role:'파티시에',icon:'👩🏻‍🍳',cost:550,bonus:'디저트 품질 +5'},
    {id:'bean',name:'빈',role:'바리스타',icon:'🧑🏽‍🍳',cost:500,bonus:'음료 품질 +5'},
    {id:'momo',name:'모모',role:'홀 직원',icon:'👧🏻',cost:420,bonus:'손님 인내심 +15%'},
    {id:'lulu',name:'루루',role:'매니저',icon:'👩🏾‍💼',cost:900,bonus:'판매 골드 +10%'}
  ];
  const FURNITURE = [
    {id:'plant',name:'딸기 화분',icon:'🪴',cost:180,rep:4},{id:'lamp',name:'별빛 조명',icon:'💡',cost:240,rep:6},
    {id:'case',name:'디저트 쇼케이스',icon:'🧁',cost:360,rep:9},{id:'table',name:'크림 테이블',icon:'🪑',cost:450,rep:12}
  ];
  const CROPS = {
    strawberry:{name:'딸기',icon:'🍓',seconds:35,yield:{strawberry:4},cost:12},
    blueberry:{name:'블루베리',icon:'🫐',seconds:50,yield:{blueberry:4},cost:16},
    wheat:{name:'밀',icon:'🌾',seconds:30,yield:{flour:5},cost:10},
    chicken:{name:'달걀',icon:'🐔',seconds:45,yield:{egg:4},cost:14},
    cow:{name:'우유',icon:'🐮',seconds:60,yield:{milk:5},cost:18},
    herb:{name:'허브',icon:'🌿',seconds:55,yield:{matcha:3},cost:18}
  };
  const CUSTOMERS = [
    {name:'딸기',icon:'👧🏻',likes:['strawberryCake','strawberryLatte'],story:'귀여운 디저트를 모으는 학생'},
    {name:'준',icon:'👨🏻‍💼',likes:['americano','cafeLatte'],story:'점심마다 커피를 찾는 직장인'},
    {name:'메리',icon:'👵🏻',likes:['chocoCookie','butterScone'],story:'수수께끼의 전설적인 파티시에'},
    {name:'노아',icon:'🧑🏼‍🎨',likes:['chocoCake','matchaLatte'],story:'달콤한 색을 사랑하는 화가'},
    {name:'하니',icon:'👩🏽‍🦱',likes:['pudding','lemonAde'],story:'새 메뉴를 가장 먼저 맛보는 리뷰어'}
  ];
  const NAV = [
    ['kitchen','🍳','요리'],['recipes','📖','레시피'],['inventory','🧺','재료'],['interior','🪑','주방 꾸미기'],['events','🏆','대회'],['collection','⭐','요리 도감']
  ];
  const RECIPE_CATEGORIES=['전체','케이크','쿠키','빵','마카롱','타르트','도넛','푸딩','아이스크림','파스타','피자','햄버거','샌드위치','초밥','팬케이크','와플','음료','커피','계절 한정'];
  const STRAWBERRY_STEPS=[
    {mode:'egg',name:'달걀 깨기',icon:'🥚',title:'달걀을 그릇 가장자리에 부딪히세요',body:'달걀을 직접 잡아 그릇 테두리로 빠르지 않게 가져가세요.',tip:'정확한 테두리 · 적당한 충격'},
    {mode:'measure',name:'밀가루 계량',icon:'🌾',title:'밀가루 봉지를 흔들어 100g을 맞추세요',body:'봉지를 잡아 그릇 위에서 움직이면 밀가루가 실제로 쌓입니다.',tip:'목표 100g · 넘치기 전에 멈추기'},
    {mode:'batter',name:'반죽 섞기',icon:'🥣',title:'거품기로 반죽을 원형으로 섞으세요',body:'거품기를 잡고 그릇 안에서 일정한 원을 여러 번 그리세요.',tip:'정확한 원 · 일정한 속도'},
    {mode:'pour',name:'틀에 붓기',icon:'🫗',title:'볼을 기울여 케이크 틀에 부으세요',body:'볼을 틀 중앙으로 가져가 천천히 움직이면 반죽이 옮겨집니다.',tip:'중앙에 82% 이상 붓기'},
    {mode:'oven',name:'오븐 굽기',icon:'🔥',title:'팬을 오븐 안으로 밀고 온도를 맞추세요',body:'팬을 깊숙이 넣되 좌우 위치로 180°C를 맞추고 잠시 유지하세요.',tip:'180°C · 알맞은 굽기 시간'},
    {mode:'cool',name:'시트 식히기',icon:'❄️',title:'부채를 움직여 시트를 식히세요',body:'부채를 잡고 케이크 위에서 좌우로 충분히 움직이세요.',tip:'고른 바람 · 80% 이상 냉각'},
    {mode:'whisk',name:'생크림 휘핑',icon:'🥛',title:'생크림을 직접 휘핑하세요',body:'거품기를 잡고 일정한 원을 그리세요. 너무 오래 휘핑하면 감점됩니다.',tip:'원형 정확도 · 과휘핑 주의'},
    {mode:'spread',name:'크림 바르기',icon:'🍰',title:'주걱으로 케이크 전체를 덮으세요',body:'주걱을 케이크 표면 구석구석 움직여 흰 크림을 고르게 바르세요.',tip:'표면 커버리지 75% 이상'},
    {mode:'piping',name:'크림 장식',icon:'🧁',title:'짤주머니로 크림 링을 만드세요',body:'케이크 가장자리를 따라 천천히 움직여 크림을 짜세요.',tip:'균형 있게 8개 이상'},
    {mode:'topping',name:'딸기 올리기',icon:'🍓',title:'딸기를 케이크 위에 직접 놓으세요',body:'딸기를 잡은 채 케이크 위 여러 위치로 움직여 균형 있게 배치하세요.',tip:'6개 이상 · 좌우 균형'}
  ];
  const GRADE_MULT = {S:1.5,A:1.3,B:1.15,C:1,D:.85,F:.6};

  let state = null;
  let screen = NAV.some(([id])=>id===location.hash.slice(1)) ? location.hash.slice(1) : 'kitchen';
  let cooking = null;
  let researchSelection = [];
  let tickHandle = null;
  let selectedPlacement = null;
  let recipeCategory = '전체';

  function freshState(profile) {
    return {
      version:1, created:Date.now(), lastSave:Date.now(), player:{name:profile.name,cafe:profile.cafe,avatar:profile.avatar,level:1,xp:0},
      gold:650,gems:12,rep:10,sales:0,day:1,minute:480,
      inventory:{flour:12,sugar:10,butter:8,egg:12,milk:10,cream:7,strawberry:8,blueberry:2,chocolate:7,matcha:2,bean:10,cheese:2,lemon:3,vanilla:1},
      unlocked:['strawberryCake','chocoCookie','americano','strawberryLatte'], stock:{}, best:{}, customers:[], visits:{},
      staff:[], furniture:[], placements:[], decor:{wall:'pink',floor:'honey'}, plots:[null,null,null], completedOrders:0, cooked:0, discovered:4,
      quests:[{id:'cook3',name:'달콤한 첫걸음',text:'메뉴 3개 만들기',type:'cooked',goal:3,reward:120,claimed:false},{id:'serve3',name:'웃음 가득 카페',text:'손님 3명 응대',type:'completedOrders',goal:3,reward:160,claimed:false}],
      tutorial:0, eventClaimed:false, cookbook:{}, cookingStars:0, settings:{sound:true}
    };
  }
  function load() {
    try { state = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (_) { state = null; }
    if (state) migrate();
    renderWelcome();
  }
  function migrate() {
    state.stock ||= {}; state.best ||= {}; state.customers ||= []; state.visits ||= {}; state.plots ||= [null,null,null];
    state.staff ||= []; state.furniture ||= []; state.quests ||= []; state.minute ??= 480; state.day ??= 1;
    state.decor ||= {wall:'pink',floor:'honey'};
    state.cookbook ||= {}; state.cookingStars ||= 0;
    if (!state.placements) state.placements = state.furniture.map((id,i)=>({id,x:-5+i*3.2,z:5-(i%2)*2,r:0}));
  }
  function save(show = false) {
    if (!state) return;
    state.lastSave = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    if (show) toast('진행 상황을 저장했어요! 💾');
  }
  function enterGame() {
    renderShell(); startClock();
    if (state.tutorial < 4) setTimeout(renderTutorial, 250);
  }
  function renderWelcome() {
    app.className='app title-app';
    app.innerHTML=`<main class="cooking-title"><div id="title-kitchen-3d" class="title-kitchen-3d"><div class="webgl-loading">파스텔 주방을 준비하고 있어요…</div></div><section class="title-card"><span class="eyebrow">🍓 HANDS-ON 3D COOKING</span><h1 class="logo">My Little<br>Cooking<small>내 손으로 만드는 3D 요리</small></h1><p>잡고, 섞고, 굽고, 꾸미는 모든 순간을 직접 플레이하세요.</p><div class="title-actions">${state?'<button class="btn" data-action="continue-game">이어하기 ✨</button>':''}<button class="btn ${state?'ghost':''}" data-action="new-game">새 게임</button></div><small class="tap-hint">마우스와 터치 모두 지원 · 진행 상황 자동 저장</small></section></main>`;
    requestAnimationFrame(()=>window.Dessert3D?.initTitleKitchen?.($('#title-kitchen-3d')));
  }
  function renderSetup() {
    window.Dessert3D?.destroy();
    app.innerHTML=`<main class="welcome"><section class="setup-card">
      <span class="eyebrow">STEP 1 · 나만의 셰프</span><h1>반가워요, 셰프님! 🐰</h1><p>새로운 요리책에 기록할 이름을 정해 주세요.</p>
      <form id="setup-form"><div class="field"><label for="playerName">셰프 이름</label><input id="playerName" maxlength="10" value="베리" required></div>
      <div class="field"><label>아바타 선택</label><div class="avatars">${['👩🏻‍🍳','🧑🏻‍🍳','👩🏽‍🍳','🧑🏼‍🍳'].map((x,i)=>`<button type="button" class="avatar-option ${i===0?'selected':''}" data-avatar="${x}">${x}</button>`).join('')}</div></div>
      <div class="field"><label for="cafeName">주방 이름</label><input id="cafeName" maxlength="16" value="몽글몽글 키친" required></div>
      <button class="btn" type="submit">내 주방 열기 🔑</button></form></section><section class="hero-bakery"><div class="shop-scene"><span class="mascot m1">🐰</span><div class="shop"><div class="awning"></div><div class="shop-sign">Cooking Studio</div><div class="window"><span>🍓</span><span>🥣</span></div><div class="door"></div></div></div></section></main>`;
  }
  function renderShell() {
    app.innerHTML=`<header class="topbar">${topbar()}</header><div class="game-layout"><nav class="nav" aria-label="게임 메뉴">${navHtml()}</nav><main id="content" class="content"></main><aside class="sidebar">${sidebarHtml()}</aside></div>`;
    renderScreen();
  }
  function topbar() {
    const p=state.player, max=xpMax();
    const records=Object.keys(state.cookbook||{}).length,best=state.best.strawberryCake||'-';
    return `<div class="brand"><span class="brand-mark">🍓</span><div class="brand-name">My Little Cooking<small>${esc(p.cafe)}</small></div></div>
      <div class="player"><div class="player-avatar">${p.avatar}</div><div><strong>${esc(p.name)} 셰프</strong><span class="level">LV.${p.level} · ${p.xp}/${max} XP</span><div class="xp"><i style="width:${Math.min(100,p.xp/max*100)}%"></i></div></div></div>
      <div class="stats"><div class="stat gold">🪙 골드<b>${fmt(state.gold)}</b></div><div class="stat">⭐ 쿠킹 스타<b>${state.cookingStars}</b></div><div class="stat rep">📖 완성 요리<b>${records}</b></div><div class="stat">🏅 케이크 최고<b>${best}</b></div></div>
      <div class="day-pill">연습 ${state.cooked}회<br><span>자동 저장</span></div>`;
  }
  function navHtml(){return NAV.map(([id,icon,label])=>`<button data-screen="${id}" class="${screen===id?'active':''}"><span>${icon}</span>${label}</button>`).join('')}
  function sidebarHtml(){
    const record=state.cookbook?.strawberryCake;
    return `<section class="side-section"><h3>오늘의 도전 <span class="tag">10 STEPS</span></h3><div class="challenge-card"><b>🍰 딸기 생크림 케이크</b><p>모든 도구를 직접 움직여 완성하세요.</p><div class="bar"><i style="width:${record?100:10}%"></i></div>${record?`<small>최고 ${record.bestGrade} · ${record.bestScore}점</small>`:'<small>첫 완성을 기다리고 있어요</small>'}</div></section>
      <section class="side-section"><h3>쿠킹 미션</h3>${questHtml()}</section>
      <section class="side-section"><div class="notice">💾 10초마다 자동 저장돼요.<br>조리 결과와 최고 기록도 보존됩니다.</div></section>
      <button class="btn ghost small" data-action="save">지금 저장</button>`;
  }
  function renderScreen(){
    const content=$('#content'); if(!content)return;
    window.Dessert3D?.destroy();
    const renderer={kitchen:renderCookingHub,recipes:renderRecipes,inventory:renderInventory,interior:renderInterior3D,events:renderEvents,collection:renderCollection}[screen]||renderCookingHub;
    renderer(); updateChrome();
  }
  function updateChrome(){
    const t=$('.topbar'); if(t)t.innerHTML=topbar(); const n=$('.nav'); if(n)n.innerHTML=navHtml(); const s=$('.sidebar');if(s)s.innerHTML=sidebarHtml();
  }
  function head(title,sub,action=''){return `<div class="page-head"><div><h1>${title}</h1><p>${sub}</p></div>${action}</div>`}
  function renderCafe(){
    $('#content').innerHTML=`${head(`${state.player.cafe}에 어서 오세요!`,`현재 손님 ${state.customers.length}명 · 완성 메뉴 ${stockCount()}개`)}
    <section class="cafe-stage"><div class="counter"></div><div class="tables">${'<div class="table"><span></span><span></span></div>'.repeat(3)}</div>${state.customers.map((c,i)=>customerHtml(c,i)).join('')}</section>
    <div class="cafe-actions"><button class="btn" data-action="invite" ${state.customers.length>=3?'disabled':''}>손님 맞이하기 🔔</button><button class="btn secondary" data-screen="kitchen">주방으로 가기</button><button class="btn cream" data-action="next-day">영업 마감</button></div>`;
  }
  function customerHtml(c,i){const r=RECIPES[c.recipe];return `<div class="customer c${i}"><div class="bubble"><b>${r.icon} ${r.name}</b><br>${state.stock[c.recipe]?.length?'<span class="tag mint">서빙 가능!</span>':'기다리는 중…'}</div><div class="face">${c.icon}</div><div class="patience"><i style="width:${c.patience}%;background:${c.patience<30?'#e75968':''}"></i></div></div>`}
  function orderListHtml(){
    if(!state.customers.length)return '<div class="empty"><span class="icon">🛎️</span>아직 주문이 없어요.</div>';
    return state.customers.map(c=>{const r=RECIPES[c.recipe], ready=state.stock[c.recipe]?.length;return `<article class="order"><div class="order-top"><strong>${c.icon} ${r.icon} ${r.name}</strong><span>${Math.ceil(c.patience)}%</span></div><p>${c.name} · 기본 ${r.price}G</p><div class="bar"><i style="width:${c.patience}%"></i></div><div style="margin-top:8px">${ready?`<button class="btn small" data-action="serve" data-id="${c.id}">서빙하기</button>`:`<button class="btn small secondary" data-action="cook" data-recipe="${c.recipe}">지금 만들기</button>`}</div></article>`}).join('');
  }
  function questHtml(){return state.quests.map(q=>{const v=Math.min(state[q.type]||0,q.goal);return `<div class="quest"><strong>${q.name}</strong><p>${q.text} · ${v}/${q.goal}</p><div class="bar"><i style="width:${v/q.goal*100}%"></i></div>${v>=q.goal&&!q.claimed?`<button class="btn small" style="margin-top:6px" data-action="claim-quest" data-id="${q.id}">${q.reward}G 받기</button>`:''}</div>`}).join('')}

  function renderCookingHub(){
    const categoryRecipes=Object.entries(RECIPES).filter(([,r])=>recipeCategory==='전체'||r.category===recipeCategory||(recipeCategory==='음료'&&r.type==='drink'));
    $('#content').innerHTML=`${head('오늘은 무엇을 만들까요?','3D 도구를 직접 잡아 움직여야 요리가 완성돼요.')}
      <section class="cooking-hero"><div id="food-preview" class="food-preview"><div class="webgl-loading">케이크를 준비하고 있어요…</div></div><div class="cooking-hero-copy"><span class="tag">대표 레시피 · 10단계</span><h2>딸기 생크림 케이크</h2><p>달걀 깨기부터 딸기 배치까지, 모든 과정을 직접 조작하는 완전한 3D 레시피입니다.</p><div class="hero-meta"><span>난이도 ★★</span><span>예상 6분</span><span>${ingredientText(RECIPES.strawberryCake.ingredients)}</span></div><button class="btn" data-action="cook" data-recipe="strawberryCake" ${canCraft(RECIPES.strawberryCake)?'':'disabled'}>${canCraft(RECIPES.strawberryCake)?'직접 만들기':'재료가 부족해요'}</button></div></section>
      <div class="category-rail" aria-label="요리 카테고리">${RECIPE_CATEGORIES.map(c=>`<button data-action="select-category" data-id="${c}" class="${recipeCategory===c?'active':''}">${c}</button>`).join('')}</div>
      ${categoryRecipes.length?`<div class="grid three recipe-grid">${categoryRecipes.map(([id,r])=>recipeCard(id,r)).join('')}</div>`:`<section class="card empty-category"><div class="item-icon">🔒</div><h2>${recipeCategory} 레시피</h2><p>요리 레벨과 대회 보상으로 해금되는 다음 확장 콘텐츠예요.</p></section>`}`;
    requestAnimationFrame(()=>window.Dessert3D?.initFoodPreview?.($('#food-preview'),'strawberryCake'));
  }

  function renderMenu(type){
    const title=type==='drink'?'음료 바':'포근한 주방', sub=type==='drink'?'직접 추출하고 라떼 아트를 완성해요.':'계량부터 장식까지, 정성을 담아 구워요.';
    const items=Object.entries(RECIPES).filter(([,r])=>r.type===type);
    $('#content').innerHTML=`${head(title,sub)}<div class="grid three">${items.map(([id,r])=>recipeCard(id,r)).join('')}</div>`;
  }
  function recipeCard(id,r){
    const unlocked=state.unlocked.includes(id), can=canCraft(r), best=state.best[id];
    return `<article class="card recipe-card ${unlocked?'':'locked'}"><div class="item-icon">${unlocked?r.icon:'🔒'}</div><h3>${unlocked?r.name:'아직 발견하지 못한 메뉴'}</h3><p>${r.category} · 난이도 ${'★'.repeat(r.difficulty)}</p><div class="meta"><span class="tag yellow">${r.price}G</span>${best?`<span class="tag lav">최고 ${best}</span>`:''}<span class="tag mint">재고 ${state.stock[id]?.length||0}</span></div>${unlocked?`<p>${ingredientText(r.ingredients)}</p><button class="btn" data-action="cook" data-recipe="${id}" ${can?'':'disabled'}>${can?'직접 만들기':'재료 부족'}</button>`:`<button class="btn ghost" data-screen="recipes">연구실에서 발견</button>`}</article>`;
  }
  function renderRecipes(){
    const known=state.unlocked.length;
    $('#content').innerHTML=`${head('비밀 레시피 연구소',`${known}/${Object.keys(RECIPES).length}개의 레시피를 발견했어요.`)}<div class="grid two"><section class="card research-pot"><div><div class="pot">🔮</div><h2>재료 2~3개를 조합해 보세요</h2><div class="ingredient-picks">${Object.entries(INGREDIENTS).map(([id,x])=>`<button class="pick ${researchSelection.includes(id)?'selected':''}" data-action="pick-research" data-id="${id}">${x.icon}<br><small>${x.name}</small></button>`).join('')}</div><p>${researchSelection.length}/3 선택 · 연구비 80G</p><button class="btn" data-action="research" ${researchSelection.length<2||state.gold<80?'disabled':''}>레시피 연구하기</button></div></section><section class="card"><h2>레시피 북</h2><div class="grid">${Object.entries(RECIPES).map(([id,r])=>{const u=state.unlocked.includes(id);return `<div class="item-card ${u?'':'locked'}"><div class="item-icon">${u?r.icon:'❔'}</div><div><h3>${u?r.name:'???'}</h3><p>${u?`${ingredientText(r.ingredients)} · ${r.price}G`:`LV.${r.level} 또는 재료 연구로 발견`}</p></div>${u&&state.best[id]?`<span class="tag">${state.best[id]}</span>`:''}</div>`}).join('')}</div></section></div>`;
  }
  function renderInventory(){
    $('#content').innerHTML=`${head('재료 창고','부족한 재료를 구매하거나 농장에서 직접 길러요.',`<button class="btn secondary" data-screen="farm">농장 가기</button>`)}<section class="card"><div class="grid two">${Object.entries(INGREDIENTS).map(([id,x])=>`<div class="inventory-row"><span class="item-icon" style="width:43px;height:43px;font-size:24px">${x.icon}</span><div><strong>${x.name}</strong><div class="fresh">신선도 최상</div></div><span class="qty">${state.inventory[id]||0}개</span><button class="btn small cream" data-action="buy-ingredient" data-id="${id}">+3 · ${x.price*3}G</button></div>`).join('')}</div></section>`;
  }
  function renderFarm(){
    $('#content').innerHTML=`${head('카페 뒤 작은 농장','실제 시간이 흐르면 신선한 재료를 수확할 수 있어요.')}<div class="farm-grid">${state.plots.map((p,i)=>plotHtml(p,i)).join('')}</div><section class="card" style="margin-top:18px"><h2>심을 작물 선택</h2><div class="grid three">${Object.entries(CROPS).map(([id,c])=>`<div class="item-card"><div class="item-icon">${c.icon}</div><div><h3>${c.name}</h3><p>${c.seconds}초 · ${Object.values(c.yield)[0]}개 수확</p></div><button class="btn small" data-action="plant" data-id="${id}">${c.cost}G</button></div>`).join('')}</div><p class="notice">빈 밭이 없으면 먼저 작물을 수확해 주세요. 농장 타이머는 다른 메뉴에 있어도 계속 흘러갑니다.</p></section>`;
  }
  function plotHtml(p,i){
    if(!p)return `<div class="plot empty-plot"><div class="crop">🟫</div><b>${i+1}번 밭</b><small>비어 있어요</small></div>`;
    const c=CROPS[p.crop],left=Math.max(0,Math.ceil((p.readyAt-Date.now())/1000)),ready=left<=0;
    return `<div class="plot ${ready?'ready':''}"><div class="crop">${c.icon}</div><b>${c.name}</b><small>${ready?'수확 준비 완료!':`${left}초 남음`}</small>${ready?`<button class="btn small" data-action="harvest" data-index="${i}">수확하기</button>`:''}</div>`;
  }
  function renderStaff(){
    $('#content').innerHTML=`${head('직원 라운지','함께 일할 친구를 채용하고 교육해요.')}<div class="grid two">${STAFF.map(s=>{const owned=state.staff.find(x=>x.id===s.id);return `<article class="card staff-card"><span class="portrait">${s.icon}</span><span class="tag mint">${s.role}</span><h2>${s.name}</h2><p>${s.bonus}</p><div class="stars">${owned?'★'.repeat(owned.level)+'☆'.repeat(5-owned.level):'☆☆☆☆☆'}</div>${owned?`<button class="btn secondary" data-action="train" data-id="${s.id}" ${owned.level>=5?'disabled':''}>교육하기 · ${owned.level*160}G</button>`:`<button class="btn" data-action="hire" data-id="${s.id}">채용 · ${s.cost}G</button>`}</article>`}).join('')}</div>`;
  }
  function renderInterior(){
    $('#content').innerHTML=`${head('인테리어 공방','구매한 가구는 카페 공간에 바로 배치돼요.')}<section class="room-preview">${state.furniture.map(f=>{const x=FURNITURE.find(a=>a.id===f);return `<span class="placed ${f}">${x.icon}</span>`}).join('')}</section><div class="grid two" style="margin-top:18px">${FURNITURE.map(f=>{const owned=state.furniture.includes(f.id);return `<div class="item-card"><div class="item-icon">${f.icon}</div><div><h3>${f.name}</h3><p>평판 +${f.rep} · ${owned?'배치됨':'구매 가능'}</p></div><button class="btn small ${owned?'ghost':''}" data-action="buy-furniture" data-id="${f.id}" ${owned?'disabled':''}>${owned?'보유 중':`${f.cost}G`}</button></div>`}).join('')}</div>`;
  }
  function renderCafe3D(){
    $('#content').innerHTML=`${head(`${state.player.cafe} 3D 카페`,`드래그로 회전하고 휠 또는 두 손가락으로 확대해 보세요.`)}
      <section class="cafe-3d-stage"><div id="cafe-3d" class="three-viewport"><div class="webgl-loading">3D 카페를 준비하고 있어요…</div></div>
        <div class="three-hud"><span class="live-dot"></span><b>LIVE 3D</b><span>손님 ${state.customers.length}명 · 완성 메뉴 ${stockCount()}개</span></div>
        <div class="camera-tools"><button class="tool-btn" data-action="camera-zoom-in" aria-label="확대">＋</button><button class="tool-btn" data-action="camera-reset">⌂</button><button class="tool-btn" data-action="camera-zoom-out" aria-label="축소">−</button></div>
        <div class="gesture-tip">☝ 드래그 회전 · 🖱 휠 확대 · 두 손가락 핀치</div>
      </section>
      <div class="cafe-actions"><button class="btn" data-action="invite" ${state.customers.length>=3?'disabled':''}>손님 맞이하기 🔔</button><button class="btn secondary" data-screen="kitchen">3D 주방으로</button><button class="btn cream" data-action="next-day">영업 마감</button></div>`;
    requestAnimationFrame(()=>window.Dessert3D?.initCafe($('#cafe-3d'),state));
  }
  function refreshCafe3D(){
    updateChrome();window.Dessert3D?.syncCustomers(state.customers);const button=$('[data-action="invite"]');if(button)button.disabled=state.customers.length>=3;
  }
  function inviteCustomer3D(){
    if(state.customers.length>=3)return toast('빈자리가 없어요!');
    const person=CUSTOMERS[Math.floor(Math.random()*CUSTOMERS.length)],choices=state.unlocked.filter(id=>person.likes.includes(id));
    const recipe=(choices.length?choices:state.unlocked)[Math.floor(Math.random()*(choices.length||state.unlocked.length))];
    state.customers.push({id:uid(),name:person.name,icon:person.icon,recipe,patience:100,created:Date.now()});state.visits[person.name]=(state.visits[person.name]||0)+1;save();toast(`${person.name}님이 3D 카페에 들어왔어요!`);refreshCafe3D();
  }
  function serveCustomer3D(id){
    const i=state.customers.findIndex(c=>c.id===id);if(i<0)return;const c=state.customers[i],stock=state.stock[c.recipe];if(!stock?.length)return toast('먼저 메뉴를 만들어 주세요.');
    const grade=stock.shift(),recipe=RECIPES[c.recipe],manager=state.staff.find(s=>s.id==='lulu'),tip=c.patience>70?25:c.patience>40?10:0,pay=Math.round(recipe.price*GRADE_MULT[grade]*(manager?1.1:1))+tip;
    state.gold+=pay;state.sales+=pay;state.rep+=grade==='S'?4:grade==='A'?3:1;state.completedOrders++;state.customers.splice(i,1);gainXp(20+recipe.difficulty*8);save();toast(`${grade}등급 서빙! ${c.name}님이 카페를 나갑니다.`);refreshCafe3D();
  }
  function renderInterior3D(){
    selectedPlacement=null;
    $('#content').innerHTML=`${head('3D 인테리어 편집','가구를 직접 선택하고 바닥 위로 드래그해 배치하세요.')}
      <section class="interior-editor"><div id="interior-3d" class="three-viewport"><div class="webgl-loading">3D 편집 공간을 준비하고 있어요…</div></div>
        <div class="editor-tools"><span id="selection-label">가구를 눌러 선택하세요</span><button class="tool-btn" data-action="rotate-left" title="왼쪽 회전">↶</button><button class="tool-btn" data-action="rotate-right" title="오른쪽 회전">↷</button><button class="tool-btn danger-tool" data-action="unplace-furniture" title="보관함으로">⌫</button><button class="tool-btn" data-action="camera-reset">⌂</button></div>
      </section>
      <section class="decor-picker card"><b>벽지</b>${[['pink','딸기우유'],['cream','바닐라'],['lavender','라벤더']].map(([id,name])=>`<button class="swatch wall-${id} ${state.decor.wall===id?'selected':''}" data-action="set-wall" data-id="${id}">${name}</button>`).join('')}<b>바닥</b>${[['honey','허니우드'],['mint','민트'],['cream','크림']].map(([id,name])=>`<button class="swatch floor-${id} ${state.decor.floor===id?'selected':''}" data-action="set-floor" data-id="${id}">${name}</button>`).join('')}</section>
      <div class="grid two" style="margin-top:18px">${FURNITURE.map(f=>{const owned=state.furniture.includes(f.id),placed=state.placements.some(p=>p.id===f.id);return `<div class="item-card"><div class="item-icon">${f.icon}</div><div><h3>${f.name}</h3><p>평판 +${f.rep} · ${placed?'3D 공간에 배치됨':owned?'보관함':'구매 가능'}</p></div>${!owned?`<button class="btn small" data-action="buy-furniture" data-id="${f.id}">${f.cost}G</button>`:`<button class="btn small ${placed?'ghost':''}" data-action="place-furniture" data-id="${f.id}" ${placed?'disabled':''}>${placed?'배치 중':'다시 배치'}</button>`}</div>`}).join('')}</div>`;
    requestAnimationFrame(()=>window.Dessert3D?.initInterior($('#interior-3d'),state,{onChange:updatePlacement,onSelect:i=>{selectedPlacement=i;const label=$('#selection-label');if(label)label.textContent=`${FURNITURE.find(f=>f.id===state.placements[i]?.id)?.name||'가구'} 선택됨 · 드래그로 이동`}}));
  }
  function updatePlacement(change){
    if(!change||!state.placements[change.index])return;Object.assign(state.placements[change.index],{x:change.x,z:change.z,r:change.r});save();
  }
  function buyFurniture3D(id){
    const f=FURNITURE.find(x=>x.id===id);if(!f||state.furniture.includes(id))return;if(state.gold<f.cost)return toast('골드가 부족해요.');
    state.gold-=f.cost;state.rep+=f.rep;state.furniture.push(id);state.placements.push({id,x:0,z:4,r:0});save();toast(`${f.name}을 구매해 3D 카페에 배치했어요!`);renderScreen();
  }
  function placeFurniture(id){if(!state.furniture.includes(id)||state.placements.some(p=>p.id===id))return;state.placements.push({id,x:0,z:4,r:0});save();renderScreen()}
  function rotatePlacement(amount){const change=window.Dessert3D?.rotateSelected(amount);if(!change)return toast('먼저 3D 공간에서 가구를 선택해 주세요.');updatePlacement(change)}
  function unplaceFurniture(){const index=window.Dessert3D?.removeSelected();if(index===null||index===undefined)return toast('보관할 가구를 먼저 선택해 주세요.');state.placements.splice(index,1);selectedPlacement=null;save();toast('가구를 보관함으로 옮겼어요.');renderScreen()}
  function setDecor(kind,id){state.decor[kind]=id;save();renderScreen()}
  function renderEvents(){
    $('#content').innerHTML=`${head('시즌 광장','기간 한정 이야기와 도전이 열리는 곳이에요.')}<div class="grid two"><article class="card" style="background:#fff0f4"><div class="item-icon">🌸</div><span class="tag">SEASON</span><h2>봄 벚꽃 디저트 축제</h2><p>딸기 메뉴를 만들며 봄의 손님을 맞이하세요. 첫 방문 선물로 연구 재료를 드려요.</p><button class="btn" data-action="event-gift" ${state.eventClaimed?'disabled':''}>${state.eventClaimed?'선물 받음':'축제 선물 받기'}</button></article><article class="card"><div class="item-icon">🏅</div><span class="tag yellow">CONTEST</span><h2>동네 베이킹 대회</h2><p>A등급 이상의 디저트를 만든 기록이 있으면 출품할 수 있어요.</p><button class="btn secondary" data-action="contest" ${hasContestDish()?'':'disabled'}>내 최고 디저트 출품</button></article></div>`;
  }
  function renderCollection(){
    const grades=Object.values(state.best), discovered=state.unlocked.length;
    $('#content').innerHTML=`${head('나만의 요리 도감','완성 기록과 최고 점수를 한눈에 확인하고 다시 도전하세요.')}<div class="grid three"><div class="card"><div class="item-icon">📖</div><h2>${discovered}/${Object.keys(RECIPES).length}</h2><p>해금한 레시피</p></div><div class="card"><div class="item-icon">⭐</div><h2>${state.cookingStars}</h2><p>모은 쿠킹 스타</p></div><div class="card"><div class="item-icon">🏅</div><h2>${grades.filter(g=>['S','A'].includes(g)).length}개</h2><p>A등급 이상 요리</p></div></div><h2>레시피 기록</h2><div class="grid two">${Object.entries(RECIPES).map(([id,r])=>{const record=state.cookbook?.[id],u=state.unlocked.includes(id);return `<article class="item-card ${u?'':'locked'}"><div class="item-icon">${u?r.icon:'🔒'}</div><div><h3>${u?r.name:'아직 잠긴 레시피'}</h3><p>${record?`완성 ${record.count}회 · 최고 ${record.bestScore}점 · ${record.bestGrade}등급`:u?'아직 완성 기록이 없어요.':'플레이하며 해금할 수 있어요.'}</p></div>${u?`<button class="btn small" data-action="cook" data-recipe="${id}" ${canCraft(r)?'':'disabled'}>다시 만들기</button>`:''}</article>`}).join('')}</div>`;
  }

  function inviteCustomer(){
    if(state.customers.length>=3)return toast('빈자리가 없어요!');
    const person=CUSTOMERS[Math.floor(Math.random()*CUSTOMERS.length)];
    const choices=state.unlocked.filter(id=>person.likes.includes(id));
    const recipe=(choices.length?choices:state.unlocked)[Math.floor(Math.random()*(choices.length||state.unlocked.length))];
    state.customers.push({id:uid(),name:person.name,icon:person.icon,recipe,patience:100,created:Date.now()});
    state.visits[person.name]=(state.visits[person.name]||0)+1; save(); toast(`${person.name}님이 ${RECIPES[recipe].name}을 주문했어요!`); renderScreen();
  }
  function serve(id){
    const i=state.customers.findIndex(c=>c.id===id); if(i<0)return;
    const c=state.customers[i], stock=state.stock[c.recipe]; if(!stock?.length)return toast('먼저 메뉴를 만들어 주세요.');
    const grade=stock.shift(), recipe=RECIPES[c.recipe], manager=state.staff.find(s=>s.id==='lulu');
    const tip=c.patience>70?25:c.patience>40?10:0; const pay=Math.round(recipe.price*GRADE_MULT[grade]*(manager?1.1:1))+tip;
    state.gold+=pay;state.sales+=pay;state.rep+=grade==='S'?4:grade==='A'?3:1;state.completedOrders++;state.customers.splice(i,1);gainXp(20+recipe.difficulty*8);save();
    toast(`${grade}등급 서빙 성공! ${pay}G${tip?` (팁 ${tip}G)`:''}`); renderScreen();
  }
  function canCraft(r){return Object.entries(r.ingredients).every(([k,v])=>(state.inventory[k]||0)>=v)}
  function startCooking(id){
    const r=RECIPES[id]; if(!r||!state.unlocked.includes(id))return;
    if(!canCraft(r))return toast('재료가 부족해요. 창고를 확인해 주세요!');
    Object.entries(r.ingredients).forEach(([k,v])=>state.inventory[k]-=v);
    cooking={id,step:0,scores:[],stageResults:[],meter:0,meterDir:1,clicks:0,decorations:0,timer:null,started:Date.now()}; save(); renderCooking();
  }
  function cookingSteps(r){return cooking.id==='strawberryCake'?STRAWBERRY_STEPS.map(x=>x.name):r.type==='drink'?['원두·재료 계량','추출 & 혼합','스티밍 타이밍','라떼 아트']:['밀대로 반죽 밀기','생크림 직접 휘핑','짤주머니 크림 장식']}
  function renderCooking(){
    const r=RECIPES[cooking.id],steps=cookingSteps(r);
    document.body.insertAdjacentHTML('beforeend',`<div class="modal" id="cook-modal"><section class="modal-panel"><button class="modal-close" data-action="cancel-cook" aria-label="닫기">×</button><header class="cook-head"><div class="dish">${r.icon}</div><h1>${r.name}</h1><p>${steps[cooking.step]||'완성 평가'}</p><div class="steps">${steps.map((_,i)=>`<i class="${i<cooking.step?'done':i===cooking.step?'current':''}"></i>`).join('')}</div></header><div class="play-area" id="play-area"></div></section></div>`);
    renderCookStep();
  }
  function renderCookStep(){
    const area=$('#play-area'),r=RECIPES[cooking.id]; if(!area)return;
    window.Dessert3D?.destroyKitchen();
    if(r.type==='dessert'){renderDirectCookStep(area,r);return}
    if(cooking.step===0){area.innerHTML=`<div><h2>딱 맞는 순간에 멈춰요!</h2><p>초록색 영역에 바늘이 왔을 때 버튼을 눌러 주세요.</p><div class="meter"><i class="needle" id="needle"></i></div><br><button class="btn" data-action="stop-meter">여기! ✨</button></div>`; animateMeter();}
    else if(cooking.step===1){const target=14+r.difficulty*3;area.innerHTML=`<div><h2>${r.type==='drink'?'향이 살아나도록 섞어요':'보울을 톡톡 눌러 반죽해요'}</h2><p>너무 적게도, 너무 많이도 말고 ${target}번!</p><div class="mix-bowl" data-action="mix">${r.type==='drink'?'🫗':'🥣'}</div><div class="mix-progress"><i id="mix-fill" style="width:0%"></i></div><p id="mix-count">0 / ${target}</p></div>`;}
    else if(cooking.step===2){cooking.timer={value:0,dir:1,target:68-r.difficulty*2};area.innerHTML=`<div><h2>${r.type==='drink'?'완벽한 추출 타이밍!':'노릇하게 익는 순간!'}</h2><div class="oven">${r.type==='drink'?'☕':'🔥'}</div><div class="oven-timer" id="oven-value">0%</div><p>목표 ${cooking.timer.target}% 근처에서 꺼내 주세요.</p><button class="btn" data-action="stop-oven">${r.type==='drink'?'추출 멈추기':'오븐에서 꺼내기'}</button></div>`;animateOven();}
    else if(cooking.step===3){area.innerHTML=`<div><h2>${r.type==='drink'?'컵 위에 라떼 아트를 그려요':'원하는 곳에 토핑을 올려요'}</h2><p>빈 곳을 6번 이상 눌러 자유롭게 장식하세요.</p><div class="decorate-board" id="decorate"><div class="cake-base"></div></div><p><span id="deco-count">0</span>개 장식</p><button class="btn" data-action="finish-deco">완성하기 ✨</button></div>`;}
    else finishCooking();
    if(cooking.step<=3){
      const viewport=document.createElement('div');viewport.id='cook-3d';viewport.className='cook-3d-viewport';area.prepend(viewport);
      requestAnimationFrame(()=>window.Dessert3D?.initKitchen(viewport,r.type,cooking.step,cooking.id));
    }
  }
  function renderDirectCookStep(area,r){
    const standard=[
      {mode:'rolling',icon:'🪵',title:'밀대를 직접 잡고 앞뒤로 움직이세요',body:'3D 밀대를 눌러 잡은 채 세로 방향으로 왕복하세요. 일정한 압력과 속도가 중요해요.',tip:'목표: 5회 이상 고른 왕복 · 적당한 두께'},
      {mode:'whisk',icon:'🥣',title:'거품기를 잡고 원을 그리세요',body:'3D 거품기를 눌러 잡은 채 그릇 안에서 일정한 원을 그리세요. 너무 빠르거나 오래 저으면 품질이 떨어져요.',tip:'목표: 정확한 원 3.3회 이상 · 일정한 속도'},
      {mode:'piping',icon:'🍰',title:'짤주머니로 크림 링을 만드세요',body:'3D 짤주머니를 잡고 케이크 가장자리를 따라 천천히 움직이세요. 누르고 있는 동안 실제 크림이 짜집니다.',tip:'목표: 케이크 안쪽에 균형 있게 8개 이상'}
    ];
    const copy=cooking.id==='strawberryCake'?STRAWBERRY_STEPS[cooking.step]:standard[cooking.step],mode=copy?.mode;
    if(!mode){finishCooking();return}
    area.classList.add('direct-cook-area');
    area.innerHTML=`<div class="direct-3d-wrap"><div id="direct-cook-3d" class="direct-cook-viewport"><div class="webgl-loading">3D 도구를 준비하고 있어요…</div></div><div class="grab-badge" id="grab-badge">${copy.icon} 도구를 직접 눌러 잡으세요</div></div>
      <aside class="direct-cook-hud"><span class="tag">DIRECT 3D</span><h2>${copy.title}</h2><p>${copy.body}</p><div class="motion-progress"><i id="motion-progress"></i></div><div class="motion-stats" id="motion-stats"><span><b>0%</b> 진행도</span><span><b>0</b> 정확도</span><span><b>0</b> 품질</span></div><p class="motion-tip">${copy.tip}</p><button class="btn" id="direct-finish" data-action="complete-direct" disabled>이 동작 마치기</button></aside>`;
    requestAnimationFrame(()=>window.Dessert3D?.initDirectCook($('#direct-cook-3d'),mode,cooking.id,{onUpdate:result=>updateDirectHud(mode,result),onGrab:held=>{const badge=$('#grab-badge');if(badge)badge.textContent=held?'잡았어요! 움직여 보세요 ✨':`${copy.icon} 다시 잡아 계속하세요`}}));
  }
  function updateDirectHud(mode,result){
    if(!result)return;const fill=$('#motion-progress'),stats=$('#motion-stats'),button=$('#direct-finish'),badge=$('#grab-badge');if(fill)fill.style.width=`${Math.min(100,result.progress||0)}%`;
    const labels={egg:['진행도','조준','충격'],measure:['계량','양(g)','정확도'],batter:['혼합','회전','원형 정확도'],whisk:['휘핑','회전','원형 정확도'],pour:['옮긴 양','중앙','흘림 방지'],oven:['굽기','온도(°C)','타이밍'],cool:['냉각','바람','품질'],spread:['커버리지','고름','품질'],piping:['커버리지','크림','균형'],topping:['배치','딸기','균형'],rolling:['진행도','왕복','압력']};
    const raw={egg:[`${result.progress||0}%`,result.aim||0,result.force||0],measure:[`${result.progress||0}%`,result.amount||0,result.accuracy||0],batter:[`${result.progress||0}%`,`${result.rotations||0}회`,result.accuracy||0],whisk:[`${result.progress||0}%`,`${result.rotations||0}회`,result.accuracy||0],pour:[`${result.progress||0}%`,result.center||0,result.spill||0],oven:[`${result.progress||0}%`,result.temperature||0,result.timing||0],cool:[`${result.progress||0}%`,result.airflow||0,result.score||0],spread:[`${result.progress||0}%`,result.evenness||0,result.score||0],piping:[`${result.progress||0}%`,`${result.dollops||0}개`,result.balance||0],topping:[`${result.progress||0}%`,`${result.count||0}개`,result.balance||0],rolling:[`${result.progress||0}%`,`${result.strokes||0}회`,result.pressure||0]};
    const values=(raw[mode]||[result.progress||0,result.score||0,result.score||0]).map((v,i)=>`${v}|${(labels[mode]||['진행도','정확도','품질'])[i]}`);
    if(stats)stats.innerHTML=values.map(v=>{const [n,label]=v.split('|');return `<span><b>${n}</b>${label}</span>`}).join('');if(button)button.disabled=!result.ready;
    if(badge&&result.overworked)badge.textContent='⚠ 너무 오래 휘핑하고 있어요! 지금 멈추세요';else if(badge&&result.ready)badge.textContent='✨ 좋은 상태예요. 지금 마치면 높은 점수!';
  }
  function completeDirectStep(){const result=window.Dessert3D?.getDirectCookResult();if(!result?.ready)return toast('직접 조작해 목표 진행도를 먼저 채워 주세요.');const score=Math.round(result.score||65);cooking.scores.push(score);cooking.stageResults.push({name:cookingSteps(RECIPES[cooking.id])[cooking.step],score});cooking.step++;toast(`${score}점! 실제 움직임이 기록됐어요.`);renderCookStep()}
  function animateMeter(){
    const needle=$('#needle'); if(!needle||!cooking||cooking.step!==0)return;
    cooking.meter+=cooking.meterDir*1.7;if(cooking.meter>=98||cooking.meter<=0)cooking.meterDir*=-1;needle.style.left=`${cooking.meter}%`;requestAnimationFrame(animateMeter);
  }
  function stopMeter(){const dist=Math.abs(50-cooking.meter),score=Math.max(0,100-dist*2.4);cooking.scores.push(score);nextCookStep(`${Math.round(score)}점!`)}
  function mix(){
    if(!cooking||cooking.step!==1)return;const r=RECIPES[cooking.id],target=14+r.difficulty*3;cooking.clicks++;
    window.Dessert3D?.pulseKitchen('mix',cooking.clicks/target);
    $('#mix-fill').style.width=`${Math.min(100,cooking.clicks/target*100)}%`;$('#mix-count').textContent=`${cooking.clicks} / ${target}`;
    if(cooking.clicks===target){cooking.scores.push(100);setTimeout(()=>nextCookStep('완벽하게 섞였어요!'),250)}
    else if(cooking.clicks>target+4){cooking.scores.push(55);nextCookStep('조금 많이 섞었지만 괜찮아요!')}
  }
  function animateOven(){
    const el=$('#oven-value');if(!el||!cooking||cooking.step!==2)return;cooking.timer.value+=cooking.timer.dir*1.15;if(cooking.timer.value>=100||cooking.timer.value<=0)cooking.timer.dir*=-1;el.textContent=`${Math.round(cooking.timer.value)}%`;window.Dessert3D?.pulseKitchen('heat',cooking.timer.value);requestAnimationFrame(animateOven);
  }
  function stopOven(){const d=Math.abs(cooking.timer.value-cooking.timer.target),score=Math.max(20,100-d*2.7);cooking.scores.push(score);nextCookStep(`${Math.round(score)}점 타이밍!`)}
  function decorate(e){
    if(!cooking||cooking.step!==3)return;const board=$('#decorate'),rect=board.getBoundingClientRect(),dot=document.createElement('span');dot.className='deco-dot';dot.textContent=RECIPES[cooking.id].type==='drink'?'🤍':['🍓','✨','🫐','🌸'][cooking.decorations%4];dot.style.left=`${e.clientX-rect.left}px`;dot.style.top=`${e.clientY-rect.top}px`;board.append(dot);cooking.decorations++;window.Dessert3D?.pulseKitchen('top',cooking.decorations,(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);$('#deco-count').textContent=cooking.decorations;
  }
  function finishDeco(){const s=Math.min(100,cooking.decorations*14);cooking.scores.push(s);cooking.step++;renderCookStep()}
  function nextCookStep(msg){toast(msg);cooking.step++;setTimeout(renderCookStep,180)}
  function finishCooking(){
    window.Dessert3D?.destroyKitchen();
    $('#play-area')?.classList.remove('direct-cook-area');
    const r=RECIPES[cooking.id],staffBonus=(r.type==='drink'&&state.staff.some(s=>s.id==='bean')?5:r.type==='dessert'&&state.staff.some(s=>s.id==='mina')?5:0);
    const avg=Math.min(100,cooking.scores.reduce((a,b)=>a+b,0)/Math.max(1,cooking.scores.length)+staffBonus);const grade=avg>=94?'S':avg>=85?'A':avg>=72?'B':avg>=60?'C':avg>=45?'D':'F';
    const score=Math.round(avg),elapsed=Math.max(1,Math.round((Date.now()-cooking.started)/1000));
    (state.stock[cooking.id]||=[]).push(grade);state.cooked++;state.best[cooking.id]=betterGrade(state.best[cooking.id],grade);state.cookingStars+=grade==='S'?3:grade==='A'?2:1;
    const old=state.cookbook[cooking.id]||{count:0,bestScore:0,bestGrade:'F',bestTime:9999};state.cookbook[cooking.id]={count:old.count+1,bestScore:Math.max(old.bestScore,score),bestGrade:betterGrade(old.bestGrade,grade),bestTime:Math.min(old.bestTime,elapsed),lastStages:cooking.stageResults};
    gainXp(Math.round(18+r.difficulty*10+avg/10));save();
    $('#play-area').innerHTML=`<div class="result-layout"><div id="result-food-3d" class="result-food-3d"><div class="webgl-loading">완성 요리를 촬영하고 있어요…</div></div><div class="result-copy"><div class="result-grade">${grade}</div><h2>${r.icon} ${r.name} 완성!</h2><div class="score-row"><div class="score-box">종합 점수<br><b>${score}점</b></div><div class="score-box">제작 시간<br><b>${elapsed}초</b></div><div class="score-box">쿠킹 스타<br><b>+${grade==='S'?3:grade==='A'?2:1}⭐</b></div></div><div class="stage-summary">${cooking.stageResults.map(s=>`<span>${s.name}<b>${s.score}</b></span>`).join('')}</div><p>${grade==='S'?'눈부신 마스터피스예요!':grade==='A'?'손끝 감각이 정말 좋아요!':'반복할수록 더 멋지게 만들 수 있어요.'}</p><button class="btn" data-action="close-cook">요리 선택으로 돌아가기</button></div></div>`;
    requestAnimationFrame(()=>window.Dessert3D?.initFoodPreview?.($('#result-food-3d'),cooking.id,true));
  }
  function cancelCook(){if(!confirm('조리를 그만둘까요? 사용한 재료는 돌아오지 않아요.'))return;closeCook()}
  function closeCook(){window.Dessert3D?.destroyKitchen();const m=$('#cook-modal');if(m)m.remove();cooking=null;renderScreen()}

  function buyIngredient(id){const x=INGREDIENTS[id],cost=x.price*3;if(state.gold<cost)return toast('골드가 부족해요.');state.gold-=cost;state.inventory[id]=(state.inventory[id]||0)+3;save();toast(`${x.name} 3개를 구매했어요.`);renderScreen()}
  function plant(id){const i=state.plots.findIndex(x=>!x);const c=CROPS[id];if(i<0)return toast('빈 밭이 없어요.');if(state.gold<c.cost)return toast('골드가 부족해요.');state.gold-=c.cost;state.plots[i]={crop:id,readyAt:Date.now()+c.seconds*1000};save();toast(`${c.name} 재배를 시작했어요!`);renderScreen()}
  function harvest(i){const p=state.plots[i];if(!p||p.readyAt>Date.now())return;const c=CROPS[p.crop];Object.entries(c.yield).forEach(([k,v])=>state.inventory[k]=(state.inventory[k]||0)+v);state.plots[i]=null;gainXp(12);save();toast(`${c.name}을 신선하게 수확했어요!`);renderScreen()}
  function hire(id){const s=STAFF.find(x=>x.id===id);if(state.gold<s.cost)return toast('채용 골드가 부족해요.');state.gold-=s.cost;state.staff.push({id,level:1});save();toast(`${s.name}님이 함께 일하게 되었어요!`);renderScreen()}
  function train(id){const s=state.staff.find(x=>x.id===id),cost=s.level*160;if(state.gold<cost)return toast('교육비가 부족해요.');state.gold-=cost;s.level++;save();toast('교육을 마쳐 능력치가 올랐어요!');renderScreen()}
  function buyFurniture(id){const f=FURNITURE.find(x=>x.id===id);if(state.gold<f.cost)return toast('골드가 부족해요.');state.gold-=f.cost;state.rep+=f.rep;state.furniture.push(id);save();toast(`${f.name}을 배치했어요! 평판 +${f.rep}`);renderScreen()}
  function pickResearch(id){researchSelection.includes(id)?researchSelection=researchSelection.filter(x=>x!==id):researchSelection.length<3&&researchSelection.push(id);renderScreen()}
  function doResearch(){
    if(state.gold<80||researchSelection.length<2)return;state.gold-=80;const sorted=[...researchSelection].sort().join('|');const found=RESEARCH.find(x=>x.needs.slice().sort().every(k=>researchSelection.includes(k))&&!state.unlocked.includes(x.recipe));
    if(found){state.unlocked.push(found.recipe);state.discovered++;state.rep+=3;toast(`✨ 새로운 레시피: ${RECIPES[found.recipe].name}!`)}else{const gifts=researchSelection;gifts.forEach(k=>state.inventory[k]=(state.inventory[k]||0)+1);toast('익숙한 맛이에요. 사용한 재료의 영감을 1개씩 돌려받았어요.');}
    researchSelection=[];save();renderScreen();
  }
  function claimQuest(id){const q=state.quests.find(x=>x.id===id);if(!q||q.claimed||(state[q.type]||0)<q.goal)return;q.claimed=true;state.gold+=q.reward;state.gems+=2;save();toast(`퀘스트 완료! ${q.reward}G + 2💎`);renderScreen()}
  function nextDay(){
    if(!confirm('오늘 영업을 마감하고 다음 날로 넘어갈까요? 남은 손님은 돌아갑니다.'))return;state.day++;state.minute=480;state.sales=0;state.customers=[];state.quests.forEach(q=>{if(q.claimed){q.claimed=false;q.goal+=2;q.reward+=40}});state.rep=Math.max(0,state.rep);save();toast(`DAY ${state.day}, 새로운 아침이에요!`);renderScreen();
  }
  function eventGift(){if(state.eventClaimed)return;state.eventClaimed=true;state.inventory.strawberry+=5;state.inventory.cream+=3;state.gems+=3;save();toast('축제 선물: 딸기 5, 생크림 3, 슈가젬 3!');renderScreen()}
  function contest(){if(!hasContestDish())return;const best=Object.entries(state.best).find(([,g])=>['S','A'].includes(g));const prize=best[1]==='S'?400:240;state.gold+=prize;state.rep+=12;save();toast(`베이킹 대회 수상! 상금 ${prize}G, 평판 +12`);renderScreen()}

  function startClock(){
    clearInterval(tickHandle);tickHandle=setInterval(()=>{
      if(!state)return;state.minute+=2;if(state.minute>=1320){state.day++;state.minute=480;state.sales=0}
      state.customers.forEach(c=>c.patience-=state.staff.some(s=>s.id==='momo') ? .14 : .18);
      const left=state.customers.filter(c=>c.patience<=0);if(left.length){state.customers=state.customers.filter(c=>c.patience>0);state.rep=Math.max(0,state.rep-left.length*2);toast('기다리던 손님이 떠났어요. 평판 -2')}
      const clock=$('#clock');if(clock)clock.textContent=timeText();
      if(screen==='cafe'&&!cooking){updateChrome();window.Dessert3D?.syncCustomers(state.customers)}else if(screen==='farm'&&!cooking)renderScreen();else updateChrome();
      if(state.minute%20===0)save();
    },2000);
  }
  function renderTutorial(){
    const steps=[['할머니 셰프 메리','어서 오렴! 이곳에서는 버튼이 아니라 네 손의 움직임으로 요리한단다.','조작 배우기'],['도구를 직접 잡아 봐','3D 도구를 누른 채 움직여. 마우스와 손가락 모두 같은 방식으로 작동해.','알겠어요'],['첫 레시피는 케이크','딸기 생크림 케이크는 열 단계가 이어져. 목표 동작을 해야 다음 단계가 열린단다.','레시피 보기'],['너만의 요리책','완성 점수와 등급은 자동 저장돼. 같은 요리를 반복하며 S등급에 도전하렴!','요리 시작!']];
    if(state.tutorial>=steps.length)return;const s=steps[state.tutorial];document.body.insertAdjacentHTML('beforeend',`<div class="tutorial" id="tutorial"><div class="tutorial-box"><div class="tutorial-npc">👵🏻</div><div><h2>${s[0]}</h2><p>${s[1]}</p></div><button class="btn" data-action="tutorial-next">${s[2]}</button></div></div>`);
  }
  function tutorialNext(){const t=$('#tutorial');if(t)t.remove();state.tutorial++;save();screen='kitchen';renderScreen();if(state.tutorial<4)setTimeout(renderTutorial,150)}
  function resetGame(){if(!confirm('정말 모든 진행을 지우고 새 게임을 시작할까요?'))return;localStorage.removeItem(SAVE_KEY);location.reload()}

  document.addEventListener('click', e=>{
    const avatar=e.target.closest('[data-avatar]');if(avatar){document.querySelectorAll('[data-avatar]').forEach(x=>x.classList.remove('selected'));avatar.classList.add('selected');return}
    const screenBtn=e.target.closest('[data-screen]');if(screenBtn&&state){screen=screenBtn.dataset.screen;location.hash=screen;renderScreen();return}
    const el=e.target.closest('[data-action]');if(!el)return;const a=el.dataset.action;
    const actions={
      'new-game':renderSetup,'continue-game':()=>{screen='kitchen';location.hash='kitchen';enterGame()},'invite':inviteCustomer3D,'serve':()=>serveCustomer3D(el.dataset.id),'cook':()=>startCooking(el.dataset.recipe),'save':()=>save(true),'next-day':nextDay,
      'buy-ingredient':()=>buyIngredient(el.dataset.id),'plant':()=>plant(el.dataset.id),'harvest':()=>harvest(+el.dataset.index),'hire':()=>hire(el.dataset.id),'train':()=>train(el.dataset.id),
      'buy-furniture':()=>buyFurniture3D(el.dataset.id),'place-furniture':()=>placeFurniture(el.dataset.id),'rotate-left':()=>rotatePlacement(-Math.PI/4),'rotate-right':()=>rotatePlacement(Math.PI/4),'unplace-furniture':unplaceFurniture,
      'camera-reset':()=>window.Dessert3D?.resetCamera(),'camera-zoom-in':()=>window.Dessert3D?.zoom(-3),'camera-zoom-out':()=>window.Dessert3D?.zoom(3),'set-wall':()=>setDecor('wall',el.dataset.id),'set-floor':()=>setDecor('floor',el.dataset.id),
      'pick-research':()=>pickResearch(el.dataset.id),'research':doResearch,'claim-quest':()=>claimQuest(el.dataset.id),
      'stop-meter':stopMeter,'mix':mix,'stop-oven':stopOven,'finish-deco':finishDeco,'complete-direct':completeDirectStep,'cancel-cook':cancelCook,'close-cook':closeCook,'tutorial-next':tutorialNext,
      'event-gift':eventGift,'contest':contest,'select-category':()=>{recipeCategory=el.dataset.id;renderScreen()},'reset':resetGame
    };actions[a]?.();
  });
  document.addEventListener('click',e=>{if(e.target.closest('#decorate'))decorate(e)});
  document.addEventListener('submit',e=>{
    if(e.target.id!=='setup-form')return;e.preventDefault();screen='kitchen';location.hash='kitchen';const avatar=$('[data-avatar].selected').dataset.avatar;state=freshState({name:$('#playerName').value.trim()||'베리',cafe:$('#cafeName').value.trim()||'몽글몽글 키친',avatar});save();enterGame();
  });
  window.addEventListener('beforeunload',()=>save());

  function gainXp(n){state.player.xp+=n;while(state.player.xp>=xpMax()){state.player.xp-=xpMax();state.player.level++;state.gold+=120;state.gems++;unlockByLevel();toast(`레벨 ${state.player.level}! 보너스 120G + 1💎`)}}
  function unlockByLevel(){Object.entries(RECIPES).filter(([id,r])=>r.level<=state.player.level&&!state.unlocked.includes(id)).forEach(([id,r])=>{state.unlocked.push(id);state.discovered++;toast(`새 레시피 해금: ${r.name}`)})}
  function xpMax(){return 100+(state?.player.level||1)*45}
  function stockCount(){return Object.values(state.stock).reduce((n,a)=>n+a.length,0)}
  function ingredientText(obj){return Object.entries(obj).map(([k,v])=>`${INGREDIENTS[k].icon}${v}`).join(' ')}
  function betterGrade(a,b){const o=['F','D','C','B','A','S'];return !a||o.indexOf(b)>o.indexOf(a)?b:a}
  function hasContestDish(){return Object.values(state.best).some(g=>['S','A'].includes(g))}
  function timeText(){const h=Math.floor(state.minute/60),m=state.minute%60;return `${h<12?'오전':'오후'} ${String(h%12||12).padStart(2,'0')}:${String(m).padStart(2,'0')}`}
  function fmt(n){return Math.round(n).toLocaleString('ko-KR')}
  function uid(){return `${Date.now()}-${Math.random().toString(16).slice(2)}`}
  function esc(s){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
  function toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;$('#toast-layer').append(t);setTimeout(()=>t.remove(),2800)}
  load();
})();
