/*
 * PT 노트 프로토타입 — 화면 로직 (바닐라 JS, 해시 라우팅)
 *
 * 라우트
 *   #/                       역할 선택(가짜 로그인)
 *   #/t                      트레이너 홈
 *   #/t/m/<memberId>         트레이너 — 회원 상세
 *   #/t/s/<sessionId>        트레이너 — 수업 상세 + 추가 입력
 *   #/m/<memberId>           회원 홈
 *   #/m/<memberId>/s/<sid>   회원 — 수업 기록 상세(공개분만)
 *
 * 저장: 트레이너 입력·상태 변경·숙제 체크는 localStorage(STORE_KEY)에만 남습니다.
 */
(function () {
  'use strict';

  const D = window.PT_DATA;
  const STORE_KEY = 'ptnote.prototype.v1';
  const app = document.getElementById('app');
  const who = document.getElementById('who');

  const STATUS = ['received', 'summarized', 'trainerDone', 'published'];
  const STATUS_LABEL = {
    received: '녹음 수신',
    summarized: '정리 완료',
    trainerDone: '트레이너 입력 완료',
    published: '회원 공개',
  };
  const STATUS_CHIP = {
    received: ['chip--purple', '정리 중'],
    summarized: ['chip--red', '입력 대기'],
    trainerDone: ['chip--orange', '공개 전'],
    published: ['chip--green', '회원 공개'],
  };
  const INSIGHT = {
    pattern: { icon: '🔁', label: '반복 패턴', chip: 'chip--blue' },
    caution: { icon: '⚠️', label: '주의', chip: 'chip--red' },
    plateau: { icon: '⏸️', label: '정체 구간', chip: 'chip--orange' },
    good: { icon: '🌱', label: '좋은 신호', chip: 'chip--green' },
  };

  // ── 저장소 ────────────────────────────────────────────
  function loadStore() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      return { sessions: s.sessions || {}, homework: s.homework || {} };
    } catch (e) {
      return { sessions: {}, homework: {} };
    }
  }
  let store = loadStore();
  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* 저장 불가 환경은 무시 */ }
  }

  // 화면 상태(저장 안 함)
  const ui = { editing: {} };

  // ── 데이터 접근 ───────────────────────────────────────
  const memberById = (id) => D.members.find((m) => m.id === id);
  function session(id) {
    const base = D.sessions.find((s) => s.id === id);
    if (!base) return null;
    const o = store.sessions[id];
    return o ? Object.assign({}, base, o) : base;
  }
  function sessionsOf(memberId) {
    return D.sessions
      .filter((s) => s.memberId === memberId)
      .map((s) => session(s.id))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }
  function sessionNo(s) {
    const m = memberById(s.memberId);
    const list = sessionsOf(s.memberId);
    return m.package.used - list.length + list.findIndex((x) => x.id === s.id) + 1;
  }
  const publishedOf = (memberId) => sessionsOf(memberId).filter((s) => s.status === 'published');
  const remaining = (m) => m.package.total - m.package.used;
  function nextScheduled(memberId) {
    return D.schedule
      .filter((x) => x.memberId === memberId && (x.date + 'T' + x.time) >= D.meta.now)
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0] || null;
  }
  const waitingSessions = () => D.sessions.map((s) => session(s.id)).filter((s) => s.status === 'summarized');

  // ── 형식 도우미 ───────────────────────────────────────
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  const tf = (e) => `<span class="tf" aria-hidden="true">${e}</span>`;
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  function parseDate(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function fmtDate(s, withWeekday = true) {
    const d = parseDate(s);
    return `${d.getMonth() + 1}월 ${d.getDate()}일` + (withWeekday ? ` (${WD[d.getDay()]})` : '');
  }
  const fmtShort = (s) => { const d = parseDate(s); return `${d.getMonth() + 1}/${d.getDate()}`; };
  function relDay(s) {
    const diff = Math.round((parseDate(s) - parseDate(D.meta.today)) / 86400000);
    if (diff === 0) return '오늘';
    if (diff === 1) return '내일';
    if (diff === -1) return '어제';
    return diff < 0 ? `${-diff}일 전` : `${diff}일 뒤`;
  }
  const fmtNum = (v) => (Math.round(v * 10) / 10).toLocaleString('ko-KR');
  function fmtWeight(w) { return Number(w) > 0 ? `${fmtNum(w)}kg` : '맨몸'; }
  function fmtMetric(v, unit) {
    if (unit === '초') { const m = Math.floor(v / 60); const s = Math.round(v % 60); return `${m}:${String(s).padStart(2, '0')}`; }
    return fmtNum(v);
  }
  const statusChip = (st) => `<span class="chip ${STATUS_CHIP[st][0]}">${STATUS_CHIP[st][1]}</span>`;
  const visChip = (visible) => visible
    ? `<span class="chip chip--blue">회원 공개</span>`
    : `<span class="chip chip--lock">${tf('🔒')} 트레이너만</span>`;

  // ── SVG 선 그래프 (라이브러리 없음) ───────────────────
  function lineChart(series, opt) {
    const W = 320, H = 130, P = { l: 8, r: 8, t: 14, b: 22 };
    if (!series || series.length === 0) return '<p class="muted small">기록이 없습니다.</p>';
    const vals = series.map((p) => p.value);
    let min = Math.min(...vals), max = Math.max(...vals);
    if (min === max) { min -= 1; max += 1; }
    const pad = (max - min) * 0.18; min -= pad; max += pad;
    const x = (i) => P.l + (series.length === 1 ? (W - P.l - P.r) / 2 : (i * (W - P.l - P.r)) / (series.length - 1));
    const y = (v) => P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b);
    const pts = series.map((p, i) => [x(i), y(p.value)]);
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${H - P.b} L${pts[0][0].toFixed(1)},${H - P.b} Z`;
    const gid = 'g' + Math.random().toString(36).slice(2, 8);
    const dots = pts.map((p, i) => {
      const last = i === pts.length - 1;
      return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${last ? 5 : 3}" fill="${last ? '#3182F6' : '#fff'}" stroke="#3182F6" stroke-width="2"><title>${esc(fmtShort(series[i].date))} · ${esc(fmtMetric(series[i].value, opt.unit))}${esc(opt.unit === '초' ? '' : opt.unit)}</title></circle>`;
    }).join('');
    const labels = series.map((p, i) => (i === 0 || i === series.length - 1 || series.length <= 6)
      ? `<text x="${x(i).toFixed(1)}" y="${H - 4}" font-size="11" fill="#8B95A1" text-anchor="${i === 0 ? 'start' : i === series.length - 1 ? 'end' : 'middle'}">${esc(fmtShort(p.date))}</text>` : '').join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.label)} 추이">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3182F6" stop-opacity=".18"/><stop offset="1" stop-color="#3182F6" stop-opacity="0"/></linearGradient></defs>
      <line x1="${P.l}" x2="${W - P.r}" y1="${H - P.b}" y2="${H - P.b}" stroke="#E5E8EB"/>
      <path d="${area}" fill="url(#${gid})"/>
      <path d="${line}" fill="none" stroke="#3182F6" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${dots}${labels}
    </svg>`;
  }
  function chartCard(c) {
    const s = c.series;
    const first = s[0].value, last = s[s.length - 1].value;
    const diff = last - first;
    const good = c.lowerIsBetter ? diff < 0 : diff > 0;
    const unitShown = c.unit === '초' ? '' : c.unit;
    const diffText = diff === 0 ? '변화 없음'
      : `${diff > 0 ? '▲' : '▼'} ${c.unit === '초' ? Math.abs(diff) + '초' : fmtNum(Math.abs(diff)) + c.unit}`;
    return `<div class="card chart">
      <div class="chart__top">
        <div>
          <div class="chart__label">${esc(c.label)}</div>
          <div class="chart__value num">${esc(fmtMetric(last, c.unit))}<small>${esc(unitShown)}</small></div>
        </div>
        <div class="chart__delta ${diff === 0 ? 'muted' : good ? 'delta--good' : 'delta--bad'}">${esc(diffText)}<div class="muted small" style="font-weight:500">${esc(fmtShort(s[0].date))} 대비</div></div>
      </div>
      ${lineChart(s, c)}
    </div>`;
  }

  // ── 공통 조각 ─────────────────────────────────────────
  function bullets(items, quote) {
    if (!items || !items.length) return '<p class="muted small">내용이 없습니다.</p>';
    return `<ul class="bullets">${items.map((t) => `<li${quote ? ' class="quote"' : ''}>${esc(t)}</li>`).join('')}</ul>`;
  }
  function exTable(exs) {
    if (!exs || !exs.length) return '<p class="muted small">입력된 운동이 없습니다.</p>';
    return `<table class="ex-table"><thead><tr><th>종목</th><th>세트</th><th>횟수</th><th>중량</th></tr></thead><tbody>
      ${exs.map((e) => `<tr><td>${esc(e.name)}</td><td class="num">${esc(e.sets)}</td><td class="num">${esc(e.reps)}</td><td class="num">${esc(fmtWeight(e.weight))}</td></tr>`).join('')}
    </tbody></table>`;
  }
  function stepper(st) {
    const idx = STATUS.indexOf(st);
    return `<div class="steps" aria-label="처리 상태">${STATUS.map((k, i) => {
      const cls = i < idx ? 'is-done' : i === idx ? (i === STATUS.length - 1 ? 'is-done' : 'is-current') : '';
      const mark = i < idx || (i === idx && i === STATUS.length - 1) ? '✓' : String(i + 1);
      return `<div class="step ${cls}"><div class="step__dot">${mark}</div>${esc(STATUS_LABEL[k])}</div>`;
    }).join('')}</div>`;
  }
  // ── 인사이트(사실) 계산 — 모든 횟수·수치는 data.js 수업 기록에서 바로 셉니다 ──
  const MENTION_WINDOW = 6; // "자주 언급된 내용"은 최근 정리된 수업 6회 안에서 셉니다
  const ATTEND_DAYS = 28;
  const summarizedOf = (memberId) => sessionsOf(memberId).filter((s) => s.summary);
  function exercisesOf(s) {
    if (s.trainerInput && s.trainerInput.exercises && s.trainerInput.exercises.length) return s.trainerInput.exercises;
    return (s.summary && s.summary.exercisesDetected) || [];
  }
  const exLabel = (e) => `${fmtWeight(e.weight)} ${e.sets}×${e.reps}`;
  const unitOf = (u) => (u === '초' ? '' : u);
  const weeksBetween = (a, b) => Math.max(1, Math.round((parseDate(b) - parseDate(a)) / (7 * 86400000)));

  function memberFacts(m) {
    const win = summarizedOf(m.id).slice(-MENTION_WINDOW);
    const topics = m.topics || {};
    const mentions = Object.keys(topics).map((key) => {
      const t = topics[key];
      const hits = win.map((s) => ({ s, mn: (s.mentions || []).find((x) => x.topic === key) })).filter((h) => h.mn);
      return { id: 'm:' + key, kind: 'mention', icon: t.icon, title: t.label, caution: !!t.caution, count: hits.length, of: win.length, hits, visibleToMember: false };
    }).filter((x) => x.count >= 2 || (x.caution && x.count >= 1))
      .sort((a, b) => b.count - a.count);

    const records = [];
    const seriesFact = (id, c) => {
      const s = c.series;
      if (!s || s.length < 2) return;
      const a = s[0], b = s[s.length - 1];
      records.push({ id, icon: '📏', visibleToMember: true,
        title: `${c.label} ${fmtMetric(a.value, c.unit)} → ${fmtMetric(b.value, c.unit)}${unitOf(c.unit)} (${weeksBetween(a.date, b.date)}주)`,
        detail: `${fmtShort(a.date)} ~ ${fmtShort(b.date)} · 기록 ${s.length}회` });
    };
    seriesFact('r:metric', m.metric);
    seriesFact('r:lift', m.lift);
    const ls = m.lift.series;
    let k = 1;
    while (k < ls.length && ls[ls.length - 1 - k].value === ls[ls.length - 1].value) k++;
    if (k >= 3) {
      records.push({ id: 'r:plateau', icon: '⏸️', visibleToMember: false,
        title: `${m.lift.label} ${fmtMetric(ls[ls.length - 1].value, m.lift.unit)}${unitOf(m.lift.unit)} · ${k}회 연속 같은 기록`,
        detail: `${fmtShort(ls[ls.length - k].date)} ~ ${fmtShort(ls[ls.length - 1].date)}` });
    }
    const from = new Date(parseDate(D.meta.today) - (ATTEND_DAYS - 1) * 86400000);
    const inWin = (d) => parseDate(d) >= from && d <= D.meta.today;
    const came = sessionsOf(m.id).filter((s) => inWin(s.date)).length;
    const missed = (m.noShows || []).filter(inWin);
    records.push({ id: 'r:attendance', icon: '📅', visibleToMember: true,
      title: `최근 4주 출석 ${came}/${came + missed.length}회`,
      detail: `${fmtShort(toISO(from))} ~ ${fmtShort(D.meta.today)} · ${missed.length ? '빠진 날 ' + missed.map(fmtShort).join(', ') : '빠진 수업 없음'}` });
    return { mentions, records, windowSize: win.length };
  }

  function sessionFacts(s) {
    const m = memberById(s.memberId);
    const topics = m.topics || {};
    const upto = summarizedOf(m.id).filter((x) => (x.date + x.time) <= (s.date + s.time));
    const mentions = (s.mentions || []).map((mn) => {
      const t = topics[mn.topic] || { label: mn.topic, icon: '💬' };
      const prior = upto.filter((x) => (x.mentions || []).some((y) => y.topic === mn.topic));
      return { id: 'm:' + mn.topic, kind: 'mention', icon: t.icon, title: t.label, caution: !!t.caution, quote: mn.quote,
        nth: prior.length, first: prior.length ? prior[0].date : s.date, visibleToMember: false };
    });
    const changes = [];
    const earlier = sessionsOf(m.id).filter((x) => (x.date + x.time) < (s.date + s.time)).reverse();
    exercisesOf(s).forEach((e) => {
      const prevS = earlier.find((x) => exercisesOf(x).some((y) => y.name === e.name));
      if (!prevS) {
        changes.push({ id: 'ex:' + e.name, icon: '🆕', title: `${e.name} 처음 기록 · ${exLabel(e)}`, detail: '이전 수업에 같은 종목 기록이 없습니다', visibleToMember: true });
        return;
      }
      const p = exercisesOf(prevS).find((y) => y.name === e.name);
      let icon, title;
      if (Number(p.weight) !== Number(e.weight)) {
        icon = Number(e.weight) > Number(p.weight) ? '📈' : '📉';
        title = `${e.name} ${fmtWeight(p.weight)} → ${fmtWeight(e.weight)}`;
      } else if (Number(p.sets) !== Number(e.sets) || Number(p.reps) !== Number(e.reps)) {
        icon = '🔄'; title = `${e.name} ${fmtWeight(e.weight)} · ${p.sets}×${p.reps} → ${e.sets}×${e.reps}`;
      } else {
        icon = '⏸️'; title = `${e.name} ${exLabel(e)} 그대로`;
      }
      changes.push({ id: 'ex:' + e.name, icon, title, detail: `지난 기록 ${fmtShort(prevS.date)} · ${exLabel(p)}`, visibleToMember: true });
    });
    const ser = m.metric.series;
    const mi = ser.findIndex((p) => p.date === s.date);
    if (mi > 0) {
      changes.push({ id: 'metric', icon: '📏', visibleToMember: true,
        title: `${m.metric.label} ${fmtMetric(ser[mi - 1].value, m.metric.unit)} → ${fmtMetric(ser[mi].value, m.metric.unit)}${unitOf(m.metric.unit)}`,
        detail: `지난 측정 ${fmtShort(ser[mi - 1].date)} 대비` });
    }
    if (s.trainerInput) {
      const prevT = earlier.find((x) => x.trainerInput);
      if (prevT) {
        const a = prevT.trainerInput.condition, b = s.trainerInput.condition;
        changes.push({ id: 'cond', icon: '🙂', visibleToMember: false,
          title: a === b ? `컨디션 점수 ${b}점 그대로` : `컨디션 점수 ${a} → ${b}점`,
          detail: `트레이너 입력 · 지난 수업 ${fmtShort(prevT.date)} 대비` });
      }
    }
    return { mentions, changes };
  }

  // ── 인사이트 화면 조각 ─────────────────────────────────
  let factSeq = 0;
  function indexFacts(list) { list.forEach((f) => { f.domId = 'fact' + (++factSeq); }); return list; }
  function factRow(f, showVis) {
    return `<div class="fact" id="${esc(f.domId)}">
      <div class="fact__icon">${tf(f.icon)}</div>
      <div class="fact__body"><div class="fact__title">${esc(f.title)}</div>
        <div class="fact__detail">${esc(f.detail)}</div>
        ${showVis ? `<div class="insight__meta">${visChip(f.visibleToMember)}</div>` : ''}</div></div>`;
  }
  function mentionRow(f) {
    const rep = f.hits[f.hits.length - 1];
    return `<div class="fact" id="${esc(f.domId)}">
      <div class="fact__icon">${tf(f.icon)}</div>
      <div class="fact__body">
        <div class="fact__title">${esc(f.title)} <span class="fact__count">최근 ${esc(f.of)}회 중 ${esc(f.count)}회</span></div>
        <div class="fact__quote">${esc(rep.mn.quote)} <span class="muted small">· ${esc(fmtShort(rep.s.date))}</span></div>
        <details class="evidence"><summary>근거 수업 ${esc(f.count)}회 보기</summary><ul>${f.hits.map((h) => `
          <li><a href="#/t/s/${esc(h.s.id)}"><span>${esc(fmtDate(h.s.date))} · ${esc(sessionNo(h.s))}회차</span><span class="row__chev">›</span></a><div class="fact__quote">${esc(h.mn.quote)}</div></li>`).join('')}</ul></details>
        <div class="insight__meta">${f.caution ? '<span class="chip chip--red">주의 언급</span>' : ''}${visChip(false)}</div>
      </div></div>`;
  }
  function sessionMentionRow(f) {
    return `<div class="fact" id="${esc(f.domId)}">
      <div class="fact__icon">${tf(f.icon)}</div>
      <div class="fact__body"><div class="fact__title">${esc(f.title)}</div>
        <div class="fact__quote">${esc(f.quote)}</div>
        <div class="fact__detail">${f.nth <= 1 ? '처음 나온 언급' : `${esc(f.nth)}번째 언급 · 첫 언급 ${esc(fmtShort(f.first))}`}</div>
        <div class="insight__meta">${f.caution ? '<span class="chip chip--red">주의 언급</span>' : ''}${visChip(false)}</div></div></div>`;
  }
  function factGroup(title, sub, rowsHtml) {
    return `<div class="fact-group"><div class="fact-group__head"><span>${esc(title)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</div>${rowsHtml}</div>`;
  }
  function basisLabel(f) {
    return f.kind === 'mention' && f.of ? `${f.title} · ${f.of}회 중 ${f.count}회` : f.title;
  }
  function aiItem(it, facts, showVis) {
    const k = INSIGHT[it.kind] || INSIGHT.pattern;
    const basis = (it.basis || []).map((id) => facts.find((f) => f.id === id)).filter(Boolean);
    return `<div class="ai-item" data-basis-want="${esc((it.basis || []).length)}" data-basis-got="${esc(basis.length)}">
      <div class="insight__icon">${tf(k.icon)}</div>
      <div class="fact__body">
        <div class="insight__text">${esc(it.text)}</div>
        ${basis.length ? `<div class="ai-basis"><span class="ai-basis__k">근거</span>${basis.map((f) => `<button type="button" class="basis-chip" data-action="goto-fact" data-fact="${esc(f.domId)}">${tf(f.icon)} ${esc(basisLabel(f))}</button>`).join('')}</div>` : ''}
        ${it.suggestion ? `<div class="ai-suggest">${tf('💡')}<span><b>제안</b> ${esc(it.suggestion)}</span></div>` : ''}
        <div class="insight__meta"><span class="chip ${k.chip}">${esc(k.label)}</span>${showVis ? visChip(it.visibleToMember) : ''}</div>
      </div></div>`;
  }
  function aiZone(items, facts, opt) {
    return `<section class="ai-zone section-gap" aria-label="AI 인사이트">
      <div class="ai-zone__head"><span class="ai-zone__title">${tf('🤖')} AI 인사이트</span><span class="ai-badge">AI 분석 · 참고용</span>${opt.sub ? `<small class="muted">${esc(opt.sub)}</small>` : ''}</div>
      <p class="ai-zone__note">${esc(opt.note || '위 사실을 바탕으로 AI 가 해석·제안한 내용이에요. 판단은 트레이너가 해 주세요. 의학적 진단이 아닙니다.')}</p>
      ${items.length ? items.map((it) => aiItem(it, facts, opt.showVis)).join('') : `<p class="muted small" style="margin-top:10px">${esc(opt.empty || '이번에는 AI 분석 내용이 없습니다.')}</p>`}
    </section>`;
  }

  function notFound(msg, backHref) {
    return `<div class="card empty">${tf('🔍')}<p>${esc(msg)}</p><p style="margin-top:16px"><a class="btn btn--sub btn--sm" href="${esc(backHref)}">돌아가기</a></p></div>`;
  }
  function setWho(html) { who.innerHTML = html; }
  const switchBtn = `<a class="btn btn--ghost btn--sm" href="#/">역할 바꾸기</a>`;

  // ── 화면: 역할 선택 ───────────────────────────────────
  function viewLogin() {
    setWho('');
    return `
      <div class="hero">
        <div class="hero__eyebrow">${tf('🎙️')} 수업 녹음이 기록이 되는 곳</div>
        <h1 class="hero__title">어떤 화면으로<br>둘러보시겠어요?</h1>
        <p class="hero__desc">실제 로그인 대신 역할만 골라 보는 샘플입니다. 비밀번호는 필요 없어요.</p>
      </div>
      <div class="stack">
        <a class="card card--tap role-card" href="#/t">
          <div class="role-card__icon">${tf('🧑‍🏫')}</div>
          <div><div class="role-card__title">트레이너로 보기</div>
            <div class="muted">${esc(D.trainer.name)} ${esc(D.trainer.title)} · ${esc(D.trainer.studio)}</div></div>
        </a>
      </div>
      <h2 class="sec-title section-gap">회원으로 보기 <small>회원을 골라 주세요</small></h2>
      <div class="list">
        ${D.members.map((m) => `
          <a class="row" href="#/m/${esc(m.id)}">
            <div class="row__icon">${tf(m.emoji)}</div>
            <div class="row__body"><div class="row__title">${esc(m.name)} 님</div><div class="row__sub">${esc(m.goalType)}</div></div>
            <div class="row__chev">›</div>
          </a>`).join('')}
      </div>`;
  }

  // ── 화면: 트레이너 홈 ─────────────────────────────────
  function viewTrainerHome() {
    setWho(`<span class="who-name">${tf('🧑‍🏫')} ${esc(D.trainer.name)} 트레이너</span>${switchBtn}`);
    const today = D.meta.today;
    const todayItems = [
      ...D.sessions.filter((s) => s.date === today).map((s) => ({ kind: 'session', s: session(s.id), time: s.time, memberId: s.memberId })),
      ...D.schedule.filter((x) => x.date === today).map((x) => ({ kind: 'plan', time: x.time, memberId: x.memberId })),
    ].sort((a, b) => a.time.localeCompare(b.time));
    const waiting = waitingSessions();

    const todayHtml = todayItems.length ? todayItems.map((it) => {
      const m = memberById(it.memberId);
      const right = it.kind === 'session' ? statusChip(it.s.status) : '<span class="chip">예정</span>';
      const href = it.kind === 'session' ? `#/t/s/${it.s.id}` : `#/t/m/${m.id}`;
      return `<a class="row" href="${esc(href)}">
        <div class="time">${esc(it.time)}</div>
        <div class="row__body"><div class="row__title">${esc(m.name)} 님</div><div class="row__sub">${esc(m.goalType)}</div></div>
        <div class="row__right">${right}</div></a>`;
    }).join('') : '<div class="empty">오늘 수업이 없습니다.</div>';

    const waitingHtml = waiting.length ? `
      <h2 class="sec-title section-gap">추가 입력이 필요해요 <small>녹음 정리는 끝났어요</small></h2>
      <div class="list">${waiting.map((s) => {
        const m = memberById(s.memberId);
        return `<a class="row" href="#/t/s/${esc(s.id)}">
          <div class="row__icon">${tf('✍️')}</div>
          <div class="row__body"><div class="row__title">${esc(m.name)} 님 · ${esc(sessionNo(s))}회차</div>
            <div class="row__sub">${esc(fmtDate(s.date))} ${esc(s.time)} · 세트·중량·메모 입력</div></div>
          <div class="row__chev">›</div></a>`;
      }).join('')}</div>` : '';

    const memberRows = D.members.map((m) => {
      const list = sessionsOf(m.id);
      const last = list[list.length - 1];
      const rem = remaining(m);
      return `<a class="row" href="#/t/m/${esc(m.id)}">
        <div class="row__icon">${tf(m.emoji)}</div>
        <div class="row__body">
          <div class="row__title">${esc(m.name)} <span class="chip">${esc(m.goalType)}</span>${rem <= 3 ? '<span class="chip chip--red">재등록 임박</span>' : ''}</div>
          <div class="row__sub">${esc(m.statusLine)}</div>
          <div class="row__sub small">남은 세션 <b class="num" style="color:var(--g900)">${esc(rem)}</b>회 · 최근 수업 ${last ? esc(fmtDate(last.date, false)) + ' (' + esc(relDay(last.date)) + ')' : '없음'}</div>
        </div>
        <div class="row__chev">›</div></a>`;
    }).join('');

    return `
      <div class="hero">
        <div class="hero__eyebrow">${esc(fmtDate(today))}</div>
        <h1 class="hero__title">${esc(D.trainer.name)} 트레이너님,<br>오늘도 힘내세요 ${tf('💪')}</h1>
      </div>
      <div class="stats">
        <div class="stat stat--blue"><div class="stat__label">오늘 수업</div><div class="stat__value num">${todayItems.length}<small>건</small></div></div>
        <div class="stat ${waiting.length ? 'stat--alert' : ''}"><div class="stat__label">입력 대기</div><div class="stat__value num">${waiting.length}<small>건</small></div></div>
        <div class="stat"><div class="stat__label">담당 회원</div><div class="stat__value num">${D.members.length}<small>명</small></div></div>
      </div>
      <h2 class="sec-title section-gap">오늘 수업 일정 <small>지금 ${esc(D.meta.now.slice(11))} 기준</small></h2>
      <div class="list">${todayHtml}</div>
      ${waitingHtml}
      <h2 class="sec-title section-gap">회원 목록</h2>
      <div class="list">${memberRows}</div>`;
  }

  // ── 화면: 트레이너 — 회원 상세 ────────────────────────
  function viewTrainerMember(id) {
    setWho(`<span class="who-name">${tf('🧑‍🏫')} ${esc(D.trainer.name)} 트레이너</span>${switchBtn}`);
    const m = memberById(id);
    if (!m) return notFound('회원을 찾을 수 없습니다.', '#/t');
    const list = sessionsOf(m.id).slice().reverse();
    const next = nextScheduled(m.id);
    return `
      <a class="back" href="#/t">‹ 홈</a>
      <div class="card">
        <div class="profile">
          <div class="profile__icon">${tf(m.emoji)}</div>
          <div><div class="profile__name">${esc(m.name)} 님</div><div class="muted">${esc(m.age)}세 · ${esc(m.goalType)} · ${esc(fmtDate(m.startDate, false))} 시작</div></div>
        </div>
        <div class="goal-box">${tf('🎯')} ${esc(m.goal)}</div>
        <div class="kv">
          <div><div class="kv__k">남은 세션</div><div class="kv__v num">${esc(remaining(m))}<small>/${esc(m.package.total)}</small></div></div>
          <div><div class="kv__k">진행한 수업</div><div class="kv__v num">${esc(m.package.used)}회</div></div>
          <div><div class="kv__k">다음 수업</div><div class="kv__v num" style="font-size:16px">${next ? esc(fmtShort(next.date)) + ' ' + esc(next.time) : '미정'}</div></div>
        </div>
      </div>

      <h2 class="sec-title section-gap">추이</h2>
      <div class="charts">${chartCard(m.metric)}${chartCard(m.lift)}</div>

      ${memberInsightsHtml(m)}

      <h2 class="sec-title section-gap">향후 4주 계획</h2>
      <div class="card" style="padding-top:6px;padding-bottom:6px">${m.plan4w.map((w) => `
        <div class="plan-week"><div class="plan-week__head"><span class="plan-week__name">${esc(w.week)}</span><span class="chip chip--blue">${esc(w.focus)}</span></div>${bullets(w.items)}</div>`).join('')}
      </div>

      <h2 class="sec-title section-gap">수업 기록 <small>${list.length}건</small></h2>
      <div class="list">${list.map((s) => `
        <a class="row" href="#/t/s/${esc(s.id)}">
          <div class="row__body"><div class="row__title">${esc(sessionNo(s))}회차 · ${esc(fmtDate(s.date))}</div>
            <div class="row__sub">${s.summary ? esc(s.summary.did.items.slice(0, 2).join(', ')) : '녹음 정리 중'}</div></div>
          <div class="row__right">${statusChip(s.status)}</div></a>`).join('')}
      </div>`;
  }

  function memberInsightsHtml(m) {
    const f = memberFacts(m);
    indexFacts(f.mentions); indexFacts(f.records);
    const all = f.mentions.concat(f.records);
    return `
      <h2 class="sec-title section-gap">인사이트 <small>녹음·기록에서 확인된 사실</small></h2>
      <div class="card fact-card">
        ${factGroup('자주 언급된 내용', `최근 수업 ${f.windowSize}회 녹음 기준`, f.mentions.length ? f.mentions.map(mentionRow).join('') : '<p class="muted small" style="padding:10px 0">반복해서 나온 언급이 아직 없습니다.</p>')}
        ${factGroup('기록으로 확인된 사실', '측정·운동·출석 기록', f.records.map((r) => factRow(r, true)).join(''))}
      </div>
      ${aiZone(m.aiInsights || [], all, { showVis: true, sub: `최근 ${f.windowSize}회 기준` })}`;
  }

  function sessionInsightsHtml(s, forMember) {
    const f = sessionFacts(s);
    const mentions = forMember ? [] : f.mentions;
    const changes = forMember ? f.changes.filter((x) => x.visibleToMember) : f.changes;
    indexFacts(mentions); indexFacts(changes);
    const all = mentions.concat(changes);
    const ais = (s.aiInsights || []).filter((it) => !forMember || it.visibleToMember);
    const factsHtml = `
      <h2 class="sec-title section-gap">인사이트 <small>${forMember ? '이번 수업 기록' : '이번 수업에서 확인된 사실'}</small></h2>
      <div class="card fact-card">
        ${forMember ? '' : factGroup('이번 수업에서 나온 언급', '녹음 기준', mentions.length ? mentions.map(sessionMentionRow).join('') : '<p class="muted small" style="padding:10px 0">따로 뽑을 만한 언급이 없었습니다.</p>')}
        ${factGroup('지난 수업 대비 변화', '운동·측정 기록', changes.length ? changes.map((r) => factRow(r, !forMember)).join('') : '<p class="muted small" style="padding:10px 0">비교할 기록이 없습니다.</p>')}
      </div>`;
    if (forMember) {
      return factsHtml + (ais.length ? aiZone(ais, all, { showVis: false, note: 'AI 가 수업 기록을 보고 정리한 참고 내용이에요. 궁금한 점은 트레이너에게 물어봐 주세요.' }) : '');
    }
    return factsHtml + aiZone(ais, all, { showVis: true, empty: '이번 수업에서는 AI 분석 내용이 없습니다.' });
  }

  // ── 화면: 트레이너 — 수업 상세 ────────────────────────
  function exRowHtml(e) {
    e = e || { name: '', sets: '', reps: '', weight: '' };
    return `<div class="ex-row" data-ex-row>
      <label class="field ex-name"><span>종목</span><input class="input" name="name" placeholder="예: 벤치프레스" value="${esc(e.name)}"></label>
      <label class="field"><span>세트</span><input class="input" name="sets" type="number" inputmode="numeric" min="0" value="${esc(e.sets)}"></label>
      <label class="field"><span>횟수(초)</span><input class="input" name="reps" type="number" inputmode="numeric" min="0" value="${esc(e.reps)}"></label>
      <label class="field"><span>중량 kg</span><input class="input" name="weight" type="number" inputmode="decimal" min="0" step="0.5" value="${esc(e.weight)}"></label>
      <button type="button" class="icon-btn del" data-action="del-row" aria-label="이 행 삭제">✕</button>
    </div>`;
  }
  function trainerForm(s) {
    const ti = s.trainerInput;
    const rows = (ti && ti.exercises.length ? ti.exercises : (s.summary && s.summary.exercisesDetected) || [null]);
    const cond = ti ? ti.condition : 7;
    return `<form id="trainer-form" class="card" data-session="${esc(s.id)}" autocomplete="off">
      <div class="card__head"><div class="card__title">${tf('✍️')} 트레이너 추가 입력</div>${ti ? '' : '<span class="chip chip--blue">녹음에서 찾은 종목으로 채워 둠</span>'}</div>
      <span class="form-label">오늘 한 운동</span>
      <div class="ex-rows" id="ex-rows">${rows.map(exRowHtml).join('')}</div>
      <button type="button" class="btn btn--sub btn--sm" style="margin-top:10px" data-action="add-row">＋ 운동 추가</button>
      <label class="form-label" for="cond">회원 컨디션</label>
      <div class="range-wrap"><input id="cond" name="condition" type="range" min="1" max="10" value="${esc(cond)}"><span class="range-val num" id="cond-val">${esc(cond)}</span></div>
      <p class="hint">1 = 매우 나쁨 · 10 = 최상</p>
      <label class="form-label" for="memo">트레이너 메모 ${visChip(false)}</label>
      <textarea id="memo" class="textarea" name="memo" placeholder="회원에게 보이지 않는 메모">${esc(ti ? ti.memo : '')}</textarea>
      <label class="form-label" for="msg">회원에게 한마디 ${visChip(true)}</label>
      <textarea id="msg" class="textarea" name="memberMessage" placeholder="회원 화면에 보이는 응원·당부">${esc(ti ? ti.memberMessage : '')}</textarea>
      <div class="btn-row">
        ${ti ? '<button type="button" class="btn btn--ghost" data-action="cancel-edit">취소</button>' : ''}
        <button type="submit" class="btn">저장하기</button>
      </div>
    </form>`;
  }
  function trainerInputView(s) {
    const ti = s.trainerInput;
    return `<div class="card">
      <div class="card__head"><div class="card__title">${tf('✍️')} 트레이너 입력</div><button type="button" class="btn btn--ghost btn--sm" data-action="edit" data-session="${esc(s.id)}">수정</button></div>
      ${exTable(ti.exercises)}
      <div class="block" style="margin-top:18px;padding-top:18px;border-top:1px solid #F2F4F6">
        <div class="block__head"><span class="block__title">컨디션</span></div><div class="num" style="font-size:22px">${esc(ti.condition)}<small class="muted" style="font-size:14px"> / 10</small></div></div>
      <div class="block"><div class="block__head"><span class="block__title">트레이너 메모</span>${visChip(false)}</div><p>${ti.memo ? esc(ti.memo) : '<span class="muted">없음</span>'}</p></div>
      <div class="block"><div class="block__head"><span class="block__title">회원에게 한마디</span>${visChip(true)}</div><p>${ti.memberMessage ? esc(ti.memberMessage) : '<span class="muted">없음</span>'}</p></div>
    </div>`;
  }
  function viewTrainerSession(id) {
    setWho(`<span class="who-name">${tf('🧑‍🏫')} ${esc(D.trainer.name)} 트레이너</span>${switchBtn}`);
    const s = session(id);
    if (!s) return notFound('수업 기록을 찾을 수 없습니다.', '#/t');
    const m = memberById(s.memberId);
    const head = `
      <a class="back" href="#/t/m/${esc(m.id)}">‹ ${esc(m.name)} 님</a>
      <div class="hero" style="padding-top:0">
        <div class="hero__eyebrow">${esc(m.name)} 님 · ${esc(sessionNo(s))}회차</div>
        <h1 class="hero__title">${esc(fmtDate(s.date))} ${esc(s.time)}</h1>
        <p class="hero__desc">${tf('🎙️')} 녹음 ${esc(s.recording.minutes)}분 · ${statusChip(s.status)}</p>
      </div>
      <div class="card">${stepper(s.status)}</div>`;

    if (s.status === 'received' || !s.summary) {
      return head + `<div class="card empty section-gap">${tf('⏳')}<p><b>녹음을 정리하고 있어요</b></p><p class="small" style="margin-top:6px">메일로 받은 녹음을 글로 옮기고 요약하는 중입니다. 끝나면 이 화면에 요약과 입력 칸이 나타나요.</p><p class="small muted" style="margin-top:6px">(샘플에서는 이 단계가 진행되지 않습니다)</p></div>`;
    }
    const sm = s.summary;
    const blocks = [
      ['오늘 한 일', sm.did, false],
      ['회원이 한 말 중 중요한 것', sm.memberSaid, true],
      ['코칭 포인트', sm.coaching, false],
      ['숙제', sm.homework, false],
    ];
    const editing = ui.editing[s.id] || !s.trainerInput;
    const publishBar = s.status === 'trainerDone'
      ? `<div class="card card--blue section-gap"><div class="card__title">회원에게 공개할까요?</div><p class="muted small" style="margin-top:4px">공개하면 ${esc(m.name)} 님 화면에 요약·한 운동·숙제·다음 계획·한마디가 보입니다. 🔒 표시 항목은 공개되지 않아요.</p>
          <button type="button" class="btn btn--block" style="background:#fff;color:var(--blue);margin-top:14px" data-action="publish" data-session="${esc(s.id)}">회원에게 공개하기</button></div>`
      : '';
    return head + `
      ${publishBar}
      <h2 class="sec-title section-gap">녹음 요약 <small>AI 정리</small></h2>
      <div class="card">${blocks.map(([t, b, q]) => `
        <div class="block"><div class="block__head"><span class="block__title">${esc(t)}</span>${visChip(b.visibleToMember)}</div>${bullets(b.items, q)}</div>`).join('')}
      </div>
      ${sessionInsightsHtml(s, false)}
      <h2 class="sec-title section-gap">다음 수업 계획</h2>
      <div class="card"><div class="block__head"><span class="block__title">제안</span>${visChip(s.nextPlan.visibleToMember)}</div>${bullets(s.nextPlan.items)}</div>
      <div class="section-gap">${editing ? trainerForm(s) : trainerInputView(s)}</div>`;
  }

  function readForm(form) {
    const rows = Array.from(form.querySelectorAll('[data-ex-row]')).map((r) => ({
      name: r.querySelector('[name=name]').value.trim(),
      sets: Number(r.querySelector('[name=sets]').value) || 0,
      reps: Number(r.querySelector('[name=reps]').value) || 0,
      weight: Number(r.querySelector('[name=weight]').value) || 0,
    })).filter((r) => r.name);
    return {
      exercises: rows,
      condition: Number(form.querySelector('[name=condition]').value) || 0,
      memo: form.querySelector('[name=memo]').value.trim(),
      memberMessage: form.querySelector('[name=memberMessage]').value.trim(),
    };
  }

  // 회원 홈: 공개 표시된 사실·AI 인사이트만
  function memberHomeInsights(m) {
    const f = memberFacts(m);
    const records = indexFacts(f.records.filter((r) => r.visibleToMember));
    const ais = (m.aiInsights || []).filter((it) => it.visibleToMember);
    return `<div class="card fact-card" style="margin-top:12px">${factGroup('기록으로 확인된 사실', '', records.map((r) => factRow(r, false)).join(''))}</div>
      ${ais.length ? aiZone(ais, records, { showVis: false, note: 'AI 가 기록을 보고 정리한 참고 내용이에요. 궁금한 점은 트레이너에게 물어봐 주세요.' }) : ''}`;
  }

  // ── 화면: 회원 홈 ─────────────────────────────────────
  function memberWho(m) { setWho(`<span class="who-name">${tf(m.emoji)} ${esc(m.name)} 님</span>${switchBtn}`); }
  function viewMemberHome(id) {
    const m = memberById(id);
    if (!m) { setWho(switchBtn); return notFound('회원을 찾을 수 없습니다.', '#/'); }
    memberWho(m);
    const pubs = publishedOf(m.id);
    const latest = pubs[pubs.length - 1];
    const next = nextScheduled(m.id);
    const hw = latest ? latest.summary.homework.items : [];
    const checks = (store.homework[m.id] && store.homework[m.id][latest && latest.id]) || {};
    const done = hw.filter((_, i) => checks[i]).length;
    const recent = pubs.slice(-3).reverse();

    return `
      <div class="hero">
        <div class="hero__eyebrow">${esc(fmtDate(D.meta.today))}</div>
        <h1 class="hero__title">${esc(m.name)} 님,<br>${tf('🎯')} ${esc(m.goalType)} 함께 가고 있어요</h1>
      </div>
      <div class="card card--blue">
        <div class="muted small">다음 수업</div>
        <div class="num" style="font-size:24px;margin-top:2px">${next ? `${esc(relDay(next.date))} · ${esc(fmtDate(next.date))} ${esc(next.time)}` : '예약된 수업이 없어요'}</div>
        <div class="muted small" style="margin-top:6px">${esc(D.trainer.name)} 트레이너 · 남은 세션 <b class="num" style="color:#fff">${esc(remaining(m))}</b>회 / ${esc(m.package.total)}회</div>
      </div>

      <h2 class="sec-title section-gap">이번 주 숙제 <small>${hw.length ? `${done}/${hw.length} 완료` : ''}</small></h2>
      <div class="card">
        ${hw.length ? `<div class="progress"><i style="width:${Math.round((done / hw.length) * 100)}%"></i></div>
          <div style="margin-top:8px">${hw.map((t, i) => `
            <label class="check"><input type="checkbox" data-action="hw" data-member="${esc(m.id)}" data-session="${esc(latest.id)}" data-idx="${i}" ${checks[i] ? 'checked' : ''}><span class="check__box">✓</span><span class="check__text">${esc(t)}</span></label>`).join('')}</div>`
          : '<p class="muted">아직 받은 숙제가 없어요.</p>'}
      </div>

      <h2 class="sec-title section-gap">최근 수업</h2>
      <div class="stack">${recent.length ? recent.map((s) => `
        <a class="card card--tap" href="#/m/${esc(m.id)}/s/${esc(s.id)}">
          <div class="card__head" style="margin-bottom:6px"><span class="card__title">${esc(sessionNo(s))}회차 · ${esc(fmtDate(s.date))}</span><span class="row__chev">›</span></div>
          <p class="muted">${esc(s.summary.did.items.join(' · '))}</p>
          ${s.trainerInput && s.trainerInput.memberMessage ? `<div class="message" style="margin-top:12px">${tf('💬')}<span>${esc(s.trainerInput.memberMessage)}</span></div>` : ''}
        </a>`).join('') : '<div class="card empty">아직 공개된 수업 기록이 없어요.</div>'}
      </div>

      <h2 class="sec-title section-gap">나의 변화</h2>
      <div class="charts">${chartCard(m.metric)}${chartCard(m.lift)}</div>
      ${memberHomeInsights(m)}

      ${pubs.length > 3 ? `<h2 class="sec-title section-gap">전체 수업 기록 <small>${pubs.length}건</small></h2>
      <div class="list">${pubs.slice().reverse().map((s) => `
        <a class="row" href="#/m/${esc(m.id)}/s/${esc(s.id)}"><div class="row__body"><div class="row__title">${esc(sessionNo(s))}회차</div><div class="row__sub">${esc(fmtDate(s.date))}</div></div><div class="row__chev">›</div></a>`).join('')}
      </div>` : ''}`;
  }

  // ── 화면: 회원 — 수업 기록 상세 (공개분만) ────────────
  function viewMemberSession(memberId, sid) {
    const m = memberById(memberId);
    if (!m) { setWho(switchBtn); return notFound('회원을 찾을 수 없습니다.', '#/'); }
    memberWho(m);
    const s = session(sid);
    // 다른 회원의 기록이거나 아직 공개 전이면 보여 주지 않습니다.
    if (!s || s.memberId !== m.id || s.status !== 'published') {
      return notFound('볼 수 있는 기록이 아니에요. 트레이너가 공개한 기록만 볼 수 있어요.', `#/m/${m.id}`);
    }
    const sm = s.summary;
    const visBlock = (title, b, q) => (b && b.visibleToMember
      ? `<div class="block"><div class="block__head"><span class="block__title">${esc(title)}</span></div>${bullets(b.items, q)}</div>` : '');
    const ti = s.trainerInput;
    return `
      <a class="back" href="#/m/${esc(m.id)}">‹ 홈</a>
      <div class="hero" style="padding-top:0">
        <div class="hero__eyebrow">${esc(sessionNo(s))}회차 수업</div>
        <h1 class="hero__title">${esc(fmtDate(s.date))}</h1>
      </div>
      ${ti && ti.memberMessage ? `<div class="message">${tf('💬')}<span><b>${esc(D.trainer.name)} 트레이너</b><br>${esc(ti.memberMessage)}</span></div>` : ''}
      <h2 class="sec-title section-gap">수업 요약</h2>
      <div class="card">${visBlock('오늘 한 일', sm.did)}${visBlock('코칭 포인트', sm.coaching)}${visBlock('숙제', sm.homework)}${visBlock('회원이 한 말', sm.memberSaid, true)}</div>
      ${ti ? `<h2 class="sec-title section-gap">오늘 한 운동</h2><div class="card">${exTable(ti.exercises)}</div>` : ''}
      ${sessionInsightsHtml(s, true)}
      ${s.nextPlan.visibleToMember ? `<h2 class="sec-title section-gap">다음 수업 계획</h2><div class="card">${bullets(s.nextPlan.items)}</div>` : ''}
      <div class="notice section-gap">${tf('🔒')}<span>트레이너 메모와 일부 분석은 트레이너만 볼 수 있어요. (샘플 안내: 데이터의 <code>visibleToMember: false</code> 항목은 이 화면에 그리지 않습니다)</span></div>`;
  }

  // ── 라우터 ────────────────────────────────────────────
  function route() {
    const parts = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
    let html;
    if (parts.length === 0) html = viewLogin();
    else if (parts[0] === 't' && parts.length === 1) html = viewTrainerHome();
    else if (parts[0] === 't' && parts[1] === 'm' && parts[2]) html = viewTrainerMember(parts[2]);
    else if (parts[0] === 't' && parts[1] === 's' && parts[2]) html = viewTrainerSession(parts[2]);
    else if (parts[0] === 'm' && parts[1] && parts.length === 2) html = viewMemberHome(parts[1]);
    else if (parts[0] === 'm' && parts[1] && parts[2] === 's' && parts[3]) html = viewMemberSession(parts[1], parts[3]);
    else { setWho(''); html = notFound('없는 화면입니다.', '#/'); }
    app.innerHTML = html;
  }
  function rerender(keepScroll) {
    const y = window.scrollY;
    route();
    if (keepScroll) window.scrollTo(0, y);
  }

  // ── 토스트 ────────────────────────────────────────────
  let toastTimer;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
  }

  // ── 이벤트 ────────────────────────────────────────────
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-action]');
    if (!t) return;
    const act = t.dataset.action;
    if (act === 'add-row') {
      document.getElementById('ex-rows').insertAdjacentHTML('beforeend', exRowHtml(null));
      const rows = document.querySelectorAll('[data-ex-row]');
      rows[rows.length - 1].querySelector('input').focus();
    } else if (act === 'del-row') {
      const rows = document.querySelectorAll('[data-ex-row]');
      if (rows.length <= 1) {
        rows[0].querySelectorAll('input').forEach((i) => { i.value = ''; });
      } else {
        t.closest('[data-ex-row]').remove();
      }
    } else if (act === 'edit') {
      ui.editing[t.dataset.session] = true;
      rerender(true);
    } else if (act === 'cancel-edit') {
      const form = document.getElementById('trainer-form');
      if (form) delete ui.editing[form.dataset.session];
      rerender(true);
    } else if (act === 'publish') {
      const id = t.dataset.session;
      store.sessions[id] = Object.assign({}, store.sessions[id], { status: 'published' });
      saveStore();
      toast('회원에게 공개했어요');
      rerender(true);
    } else if (act === 'goto-fact') {
      const el = document.getElementById(t.dataset.fact);
      if (!el) return;
      const det = el.querySelector('details');
      if (det) det.open = true;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('is-flash'); void el.offsetWidth; el.classList.add('is-flash');
    } else if (act === 'reset') {
      if (!window.confirm('입력·공개·숙제 체크를 모두 지우고 처음 샘플 상태로 되돌릴까요?')) return;
      try { localStorage.removeItem(STORE_KEY); } catch (err) { /* 무시 */ }
      store = loadStore();
      ui.editing = {};
      toast('샘플을 처음 상태로 되돌렸어요');
      rerender(true);
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches && t.matches('[data-action="hw"]')) {
      const { member, session: sid, idx } = t.dataset;
      store.homework[member] = store.homework[member] || {};
      store.homework[member][sid] = store.homework[member][sid] || {};
      store.homework[member][sid][idx] = t.checked;
      saveStore();
      rerender(true);
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'cond') document.getElementById('cond-val').textContent = e.target.value;
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'trainer-form') return;
    e.preventDefault();
    const form = e.target;
    const id = form.dataset.session;
    const input = readForm(form);
    if (!input.exercises.length) { toast('운동을 한 개 이상 입력해 주세요'); return; }
    const cur = session(id);
    const status = cur.status === 'published' ? 'published' : 'trainerDone';
    store.sessions[id] = Object.assign({}, store.sessions[id], { trainerInput: input, status });
    saveStore();
    delete ui.editing[id];
    toast(status === 'published' ? '수정한 내용이 회원 화면에도 반영됐어요' : '저장했어요. 이제 회원에게 공개할 수 있어요');
    rerender(true);
  });

  window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });
  route();
})();
