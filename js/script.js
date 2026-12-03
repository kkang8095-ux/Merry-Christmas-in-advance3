// 눈송이
const snow = document.getElementById('snow');
if (snow) {
  for (let i = 0; i < 40; i++) {
    const f = document.createElement('span');
    f.className = 'flake';
    f.textContent = '❄';
    f.style.left = Math.random() * 100 + '%';
    f.style.fontSize = 10 + Math.random() * 14 + 'px';
    f.style.animationDuration = 7 + Math.random() * 8 + 's';
    f.style.animationDelay = -Math.random() * 12 + 's';
    f.style.opacity = 0.5 + Math.random() * 0.5;
    snow.appendChild(f);
  }
}

// 상세페이지 갤러리: 작은 사진을 누르면 큰 사진 교체
document.querySelectorAll('.gallery').forEach(g => {
  const main = g.querySelector('.main');
  g.querySelectorAll('.thumbs button').forEach(b => b.addEventListener('click', () => {
    main.src = b.querySelector('img').src;
    g.querySelectorAll('.thumbs button').forEach(x => x.classList.remove('on'));
    b.classList.add('on');
  }));
});
// 상세페이지: 사이즈·수량 선택, 합계 계산, 예약 페이지로 주문 내용 전달
document.querySelectorAll('.info[data-price]').forEach(order => {
  const root = order.closest('.page') || document;
  const price = +order.dataset.price, name = order.dataset.name;
  let size = '', qty = 1;
  const fmt = n => n.toLocaleString('ko-KR') + '원';
  const sync = save => {
    order.querySelector('#qty').textContent = qty;
    order.querySelector('#total').textContent = fmt(price * qty);
    root.querySelectorAll('.bar-total').forEach(e => e.textContent = fmt(price * qty));
    const data = { item: name, size: size, qty: qty, total: price * qty };
    if (save) { try { sessionStorage.setItem('order', JSON.stringify(data)); } catch (e) {} }
    const qs = new URLSearchParams(data);
    root.querySelectorAll('.reserve').forEach(a => a.href = 'contact.html?' + qs);
  };
  order.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => {
    size = c.dataset.size;
    order.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === c));
    sync(true);
  }));
  order.querySelector('#minus').addEventListener('click', () => { if (qty > 1) { qty--; sync(true); } });
  order.querySelector('#plus').addEventListener('click', () => { if (qty < 20) { qty++; sync(true); } });
  sync(false);
});
// 예약 페이지: 선택한 주문 내용 보여 주기
const itemBox = document.getElementById('itemBox');
if (itemBox) {
  let d = null;
  const q = new URLSearchParams(location.search);
  if (q.get('item')) d = { item: q.get('item'), size: q.get('size'), qty: q.get('qty'), total: q.get('total') };
  else { try { d = JSON.parse(sessionStorage.getItem('order')); } catch (e) {} }
  if (d && d.item) {
    const text = '상품: ' + d.item + ' / 사이즈: ' + (d.size || '미선택') + ' / 수량: ' + d.qty + '개 / 합계: ' + Number(d.total).toLocaleString('ko-KR') + '원';
    itemBox.hidden = false;
    itemBox.classList.add('orderbox');
    const p = document.createElement('div');
    p.textContent = '🎁 ' + text;
    const s = document.createElement('div');
    s.textContent = '아래 주문서에서 같은 상품·사이즈·수량을 선택해 주세요.';
    const b = document.createElement('button');
    b.textContent = '선택 내용 복사';
    b.addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => { b.textContent = '복사했어요!'; });
    });
    itemBox.append(p, s, b);
  }
}

// 상담창 (모든 페이지)
(function () {
  const FAQ = [
    { q: '주문은 어떻게 하나요?', a: '상품 페이지에서 사이즈와 수량을 고르고 “구매 예약하기”를 눌러 주문서를 작성해 주세요. 확인 후 연락드려요.' },
    { q: '사이즈가 고민돼요', a: '각 상품 페이지의 사이즈표를 참고해 주세요. 아이의 키와 나이를 알려 주시면 카카오톡으로 안내해 드려요.' },
    { q: '배송·교환이 궁금해요', a: '구매 예약 확인 후 순차 발송하며 일정과 배송비는 확인 연락 때 안내해 드려요. 교환·반품은 상품 수령 후 7일 이내 신청할 수 있어요.' },
    { q: '직접 상담하고 싶어요', a: '아래 버튼으로 카카오톡이나 전화로 바로 연결해 드려요.' }
  ];
  const fab = document.createElement('button');
  fab.className = 'chat-fab'; fab.setAttribute('aria-label', '상담창 열기'); fab.textContent = '💬';
  const box = document.createElement('div');
  box.className = 'chat-box'; box.hidden = true;
  box.innerHTML = '<div class="chat-head"><span>🎄 미리메리 상담</span><button aria-label="닫기">✕</button></div>' +
    '<div class="chat-log"></div><div class="chat-chips"></div>' +
    '<div class="chat-links"><a href="https://open.kakao.com/o/g7EviOXi" target="_blank" rel="noopener">카카오톡 상담</a><a href="tel:01026148095">전화 상담</a></div>';
  document.body.append(fab, box);
  const log = box.querySelector('.chat-log'), chips = box.querySelector('.chat-chips');
  const add = (t, who) => { const m = document.createElement('div'); m.className = 'msg ' + who; m.textContent = t; log.appendChild(m); log.scrollTop = log.scrollHeight; };
  add('안녕하세요! 미리메리크리스마스예요 🎄 궁금한 점을 골라 주세요.', 'bot');
  FAQ.forEach(f => { const b = document.createElement('button'); b.textContent = f.q; b.addEventListener('click', () => { add(f.q, 'me'); setTimeout(() => add(f.a, 'bot'), 250); }); chips.appendChild(b); });
  const toggle = () => { box.hidden = !box.hidden; fab.textContent = box.hidden ? '💬' : '✕'; };
  fab.addEventListener('click', toggle);
  box.querySelector('.chat-head button').addEventListener('click', toggle);
})();

// 주문 확인 문의 메시지 만들기 (입력 내용은 저장·전송하지 않음)
const lkBtn = document.getElementById('lkBtn');
if (lkBtn) {
  lkBtn.addEventListener('click', () => {
    const name = document.getElementById('lkName').value.trim();
    const phone = document.getElementById('lkPhone').value.trim();
    const item = document.getElementById('lkItem').value;
    const out = document.getElementById('lkOut');
    out.hidden = false;
    if (!name || !phone) { out.textContent = '이름과 연락처를 입력해 주세요.'; return; }
    const msg = '[주문 확인 문의] 이름: ' + name + ' / 연락처: ' + phone + ' / 상품: ' + item;
    out.textContent = msg;
    document.getElementById('lkLinks').hidden = false;
    if (navigator.clipboard) navigator.clipboard.writeText(msg).then(() => { out.textContent = msg + '  (복사했어요! 카카오톡에 붙여 넣어 주세요)'; });
  });
}
// 이벤트 팝업 (메인 페이지, 오늘 하루 보지 않기)
(function () {
  if (!document.querySelector('.hero')) return;
  const today = new Date().toDateString();
  try { if (localStorage.getItem('popupHide') === today) return; } catch (e) {}
  const ov = document.createElement('div');
  ov.className = 'popup';
  ov.innerHTML = '<div class="popup-box"><button class="popup-x" aria-label="닫기">✕</button><div class="popup-emoji">🎁</div><h3>구매 예약 접수 중!</h3><p>마음에 드는 코스튬을 골라 주문서를 작성해 주세요.<br>상담은 카카오톡과 전화로 도와드려요.</p><a class="btn" href="#costumes">코스튬 보러 가기</a><button class="popup-hide">오늘 하루 보지 않기</button></div>';
  document.body.appendChild(ov);
  const close = () => ov.remove();
  ov.querySelector('.popup-x').addEventListener('click', close);
  ov.querySelector('.btn').addEventListener('click', close);
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  ov.querySelector('.popup-hide').addEventListener('click', () => { try { localStorage.setItem('popupHide', today); } catch (e) {} close(); });
})();

// ===== 쇼핑 기능: 메뉴·검색·위시리스트·최근 본 상품 =====
const L = p => p;
const PROD = { santa: ['산타 코스튬', 39500], rudolph: ['루돌프 코스튬', 35000], elf: ['엘프 코스튬', 25000], snowman: ['눈사람 코스튬', 38000], gingerbread: ['진저브레드 코스튬', 39500] };
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const won = n => n.toLocaleString('ko-KR') + '원';
function recordView(key) {
  if (!PROD[key]) return;
  store.set('recent', [key].concat(store.get('recent').filter(x => x !== key)).slice(0, 10));
}
{
  const ordEl = document.querySelector('.info[data-key]');
  if (ordEl && !document.querySelector('.page')) recordView(ordEl.dataset.key);
}
// 위시리스트
const wishCount = document.getElementById('wishCount');
function syncWish() {
  const w = store.get('wish');
  if (wishCount) { wishCount.hidden = !w.length; wishCount.textContent = w.length; }
  document.querySelectorAll('.wish').forEach(b => { const on = w.includes(b.dataset.key); b.textContent = on ? '♥' : '♡'; });
}
document.querySelectorAll('.wish').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.key, w = store.get('wish');
  store.set('wish', w.includes(k) ? w.filter(x => x !== k) : w.concat(k));
  syncWish();
}));
syncWish();
// 목록 창 (위시리스트·최근 본 상품)
const sheet = document.createElement('div');
sheet.className = 'ov center'; sheet.hidden = true;
sheet.innerHTML = '<div class="sheet"><div class="sheet-head"><b id="sheetTitle"></b><button aria-label="닫기">✕</button></div><ul id="sheetList"></ul></div>';
document.body.appendChild(sheet);
function openSheet(title, keys, empty) {
  closeDrawer();
  sheet.querySelector('#sheetTitle').textContent = title;
  const ul = sheet.querySelector('#sheetList');
  ul.textContent = '';
  const items = keys.filter(k => PROD[k]);
  if (!items.length) { const li = document.createElement('li'); li.textContent = empty; ul.appendChild(li); }
  items.forEach(k => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = L('detail-' + k + '.html');
    a.textContent = PROD[k][0] + ' · ' + won(PROD[k][1]);
    a.addEventListener('click', () => { sheet.hidden = true; });
    li.appendChild(a); ul.appendChild(li);
  });
  sheet.hidden = false;
}
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.sheet-head button')) sheet.hidden = true; });
const showWish = () => openSheet('♥ 위시리스트', store.get('wish'), '담아 둔 코스튬이 없어요. 카드의 ♡를 눌러 보세요.');
const showRecent = () => openSheet('🕘 최근 본 상품', store.get('recent'), '아직 본 상품이 없어요.');
// 검색
function applyFilter(q) {
  const s = q.trim().toLowerCase();
  let n = 0;
  document.querySelectorAll('#costumes .card').forEach(c => { const hit = !s || c.textContent.toLowerCase().includes(s); c.hidden = !hit; if (hit) n++; });
  let m = document.getElementById('searchMsg');
  if (!m) { m = document.createElement('p'); m.id = 'searchMsg'; m.className = 'note'; const sub = document.querySelector('#costumes .sub'); if (sub) sub.after(m); }
  m.textContent = s ? (n ? '“' + q.trim() + '” 검색 결과 ' + n + '개' : '“' + q.trim() + '” 검색 결과가 없어요. 다른 키워드를 입력해 보세요.') : '';
}
function search(q) {
  closeDrawer();
  if (document.querySelector('#costumes .card')) {
    applyFilter(q);
    if (document.querySelector('.page')) location.hash = 'costumes';
    else document.getElementById('costumes').scrollIntoView();
  } else location.href = 'index.html?q=' + encodeURIComponent(q.trim());
}
const q0 = new URLSearchParams(location.search).get('q');
if (q0) applyFilter(q0);
// 메뉴 서랍
const drawer = document.createElement('div');
drawer.className = 'ov'; drawer.hidden = true;
const cats = Object.keys(PROD).map(k => '<li><a href="' + L('detail-' + k + '.html') + '">' + PROD[k][0] + '</a></li>').join('');
const kws = ['산타', '루돌프', '엘프', '눈사람', '진저브레드', '크리스마스'].map(k => '<button data-kw="' + k + '">#' + k + '</button>').join('');
drawer.innerHTML = '<aside class="drawer"><div class="dhead"><span>🎄 메뉴</span><button aria-label="닫기">✕</button></div>' +
  '<div class="dsearch"><input id="dq" type="search" placeholder="상품 검색"><button id="dgo">검색</button></div>' +
  '<div class="quick"><a href="' + L('order-lookup.html') + '">📦<span>주문배송</span></a><a href="' + L('events.html') + '">🎁<span>이벤트</span></a><button id="dRecent">🕘<span>최근 본</span></button><button id="dWish">♡<span>위시리스트</span></button></div>' +
  '<h4>#추천 키워드</h4><div class="kws">' + kws + '</div>' +
  '<h4>전체 카테고리</h4><ul class="dlist"><li><a href="' + L('index.html#costumes') + '">ALL</a></li>' + cats + '<li><a href="' + L('index.html#episode') + '">EPISODE</a></li><li><a href="' + L('index.html#reviews') + '">REVIEW</a></li></ul>' +
  '<h4>게시판</h4><ul class="dlist"><li><a href="' + L('guide.html') + '">이용안내</a></li><li><a href="' + L('guide.html') + '">교환 및 반품</a></li><li><a href="https://open.kakao.com/o/g7EviOXi" target="_blank" rel="noopener">상품문의 (카카오톡)</a></li><li><a href="' + L('events.html') + '">이벤트</a></li></ul>' +
  '<h4>고객센터</h4><p><a href="tel:01026148095">010-2614-8095</a></p></aside>';
document.body.appendChild(drawer);
function openDrawer(focus) { sheet.hidden = true; drawer.hidden = false; if (focus) drawer.querySelector('#dq').focus(); }
function closeDrawer() { drawer.hidden = true; }
drawer.addEventListener('click', e => {
  if (e.target === drawer || e.target.closest('.dhead button') || e.target.closest('a')) closeDrawer();
});
drawer.querySelector('#dgo').addEventListener('click', () => search(drawer.querySelector('#dq').value));
drawer.querySelector('#dq').addEventListener('keydown', e => { if (e.key === 'Enter') search(e.target.value); });
drawer.querySelectorAll('[data-kw]').forEach(b => b.addEventListener('click', () => search(b.dataset.kw)));
drawer.querySelector('#dRecent').addEventListener('click', showRecent);
drawer.querySelector('#dWish').addEventListener('click', showWish);
const hb = id => document.getElementById(id);
if (hb('menuBtn')) hb('menuBtn').addEventListener('click', () => openDrawer(false));
if (hb('searchBtn')) hb('searchBtn').addEventListener('click', () => openDrawer(true));
if (hb('wishBtn')) hb('wishBtn').addEventListener('click', showWish);
// 하단 탭바 (모바일)
const tab = document.createElement('nav');
tab.className = 'tabbar';
tab.innerHTML = '<a href="' + L('index.html') + '">🏠<span>홈</span></a><button id="tCat">☰<span>카테고리</span></button><button id="tRecent">🕘<span>최근 본 상품</span></button><a href="' + L('order-lookup.html') + '">📦<span>주문조회</span></a>';
document.body.appendChild(tab);
tab.querySelector('#tCat').addEventListener('click', () => openDrawer(false));
tab.querySelector('#tRecent').addEventListener('click', showRecent);
function updateTab() {
  const p = document.querySelector('.page.on');
  const bar = p ? p.querySelector('.buybar') : document.querySelector('.buybar');
  tab.hidden = !!bar;
  document.body.classList.toggle('has-tab', !bar);
}
updateTab();
