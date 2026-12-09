/*
 * PT_NOTE 프로토타입 — 가상(샘플) 데이터
 * 모든 인물·수업·수치는 지어낸 것입니다. 실제 회원 정보를 이 파일에 넣지 마세요.
 *
 * 공개 범위 규칙
 *  - 요약의 각 블록과 AI 인사이트 항목(aiInsights)은 visibleToMember 필드를 가집니다.
 *  - 인사이트(사실)는 저장하지 않고 화면이 계산합니다: 자주 언급된 내용 = 수업별 mentions 를 셈,
 *    기록으로 확인된 사실 = metric·lift 시리즈·수업 날짜·noShows 에서 계산.
 *  - AI 기능용(모두 트레이너 화면 전용): 회원 goalTarget·briefing·style·retentionTip,
 *    수업 promises[]·coach{talkPct,praise}·asked[], 아래 faq 사전. topics 의 lifestyle/caution/burden/positive/worry 표시와
 *    mentions 의 body·level 은 생활 요인 표·통증 이력·이탈 신호·브리핑이 셉니다.
 *    false 인 항목은 트레이너 화면에서만 보입니다.
 *  - 수업 전체는 status === 'published'(회원 공개) 일 때만 회원 화면에 나타납니다.
 *  - trainerInput.memo 는 트레이너 전용, trainerInput.memberMessage 는 회원에게 보이는 한마디입니다.
 *
 * 처리 상태(status): received(녹음 수신) → summarized(정리 완료) → trainerDone(트레이너 입력 완료) → published(회원 공개)
 */
(function () {
  // 블록 도우미: 공개 여부를 명시적으로 붙입니다.
  const pub = (items) => ({ visibleToMember: true, items });
  const priv = (items) => ({ visibleToMember: false, items });
  // 녹음 속 언급: topic 은 회원의 topics 키, quote 는 그 수업 memberSaid(또는 coaching)의 한 줄을 그대로 씁니다.
  //  extra: { body: '부위', level: 0~3 } — 통증·불편 언급 이력용(0 괜찮다고 함 · 1 약하게 · 2 불편 언급 · 3 강하게)
  const men = (topic, quote, extra) => Object.assign({ topic, quote }, extra || {});
  // 약속·후속 조치: who = trainer | member, quote = 녹음 속 말(트레이너) 또는 회원 발언·숙제 한 줄, status 기본 open(대기)
  const pr = (id, who, text, quote, due, status = 'open') => ({ id, who, text, quote, due, status });
  // 회원 질문(자주 나오는 질문 모음용): key 는 faq 사전 키, quote 는 그 수업 memberSaid 한 줄
  const ask = (key, quote) => ({ key, quote });
  // AI 인사이트: kind = pattern(반복 패턴) | caution(주의) | plateau(정체) | good(좋은 신호)
  //  basis = 근거로 삼은 사실 id 목록 (화면이 사실 구역에서 찾아 연결)
  //    회원 단위: 'm:<topic>'(자주 언급된 내용) · 'r:metric' · 'r:lift' · 'r:plateau' · 'r:attendance'
  //    수업 단위: 'm:<topic>'(이번 수업 언급) · 'ex:<종목>'(지난 기록 대비) · 'metric'(측정 변화) · 'cond'(컨디션 점수)
  //  기본은 트레이너만(visibleToMember: false)
  const ai = (kind, text, basis, suggestion, visibleToMember = false) => ({ kind, text, basis, suggestion, visibleToMember });
  const ex = (name, sets, reps, weight) => ({ name, sets, reps, weight });

  const trainer = {
    id: 't1',
    name: '노끼',
    title: '트레이너',
    studio: '핏온 PT 스튜디오(가상)',
  };

  const members = [
    {
      id: 'm1',
      name: '김민지',
      emoji: '🏃‍♀️',
      age: 32,
      goalType: '체중 감량',
      goal: '내년 3월까지 체중 68kg → 61kg, 계단 오를 때 숨 덜 차기',
      startDate: '2026-10-29',
      package: { total: 20, used: 8 },
      statusLine: '식단 기록 꾸준함, 체중 순조롭게 감소 중',
      metric: {
        label: '체중', unit: 'kg', lowerIsBetter: true,
        series: [
          { date: '2026-10-29', value: 68.2 }, { date: '2026-11-05', value: 67.6 },
          { date: '2026-11-12', value: 67.1 }, { date: '2026-11-19', value: 66.9 },
          { date: '2026-11-26', value: 66.2 }, { date: '2026-12-03', value: 65.8 },
        ],
      },
      lift: {
        label: '고블릿 스쿼트', unit: 'kg', lowerIsBetter: false,
        series: [
          { date: '2026-10-29', value: 8 }, { date: '2026-11-10', value: 10 },
          { date: '2026-11-19', value: 12 }, { date: '2026-12-01', value: 14 },
          { date: '2026-12-04', value: 14 },
        ],
      },
      noShows: [],
      goalTarget: { value: 61, deadline: '2027-03-31' },
      briefing: {
        ask: [
          { text: '연말 모임 날짜를 정리하셨는지 여쭤보세요.', basis: 's107' },
          { text: '오른쪽 무릎이 이번 주에도 모이는 느낌이 있었는지 확인해 보세요.', basis: 's108' },
        ],
      },
      style: {
        type: '칭찬형',
        summary: '작은 변화를 스스로 먼저 말하는 편으로 보입니다. 칭찬과 변화 확인에 반응이 좋을 가능성이 있습니다.',
        evidence: [{ sessionId: 's105', quote: '"요즘 계단 올라갈 때 덜 힘들어요"' }, { sessionId: 's106', quote: '"체중이 1kg 줄었어요!"' }],
        tips: ['잘된 점을 먼저 짚고, 교정은 한 가지만 덧붙여 보세요.', '체중 말고도 계단·옷 핏 같은 생활 변화를 함께 물어봐 주세요.', '무릎 교정은 "지난번보다 좋아졌어요"처럼 이전과 비교해 말해 보세요.'],
      },
      topics: {
        meal: { label: '외식·모임 이야기', icon: '🍽️', lifestyle: '외식·모임', worry: true },
        knee: { label: '오른쪽 무릎 언급', icon: '🦵', caution: true },
        body: { label: '몸이 좋아졌다는 말', icon: '🌱', positive: true },
      },
      aiInsights: [
        ai('pattern', '외식·모임 이야기가 주로 주말을 보낸 뒤 첫 수업(화요일)에서 나옵니다. 주말 식사가 감량 흐름의 변수가 될 가능성이 있어 보입니다.', ['m:meal', 'r:metric'], '금요일 수업 끝에 주말 식사 계획을 함께 정해 보시길 권합니다.'),
        ai('caution', '고블릿 스쿼트를 14kg 으로 올린 뒤 오른쪽 무릎이 다시 모인다는 언급이 나왔습니다. 무릎 정렬이 중량 증가 속도를 아직 따라가지 못하는 것으로 보입니다.', ['m:knee', 'r:lift'], '14kg 에서 밴드 스쿼트로 정렬을 다시 잡은 뒤 중량을 올리시길 권합니다. 불편이 통증으로 바뀌면 운동을 멈추고 전문가 상담을 권해 주세요.'),
        ai('good', '체중이 꾸준히 줄면서 몸이 좋아졌다는 말도 함께 나와, 지금 운동·식단 흐름이 잘 맞는 것으로 보입니다.', ['r:metric', 'm:body'], '연말에는 횟수보다 꾸준함에 집중해 지금 흐름을 이어 가 보시면 좋겠습니다.', true),
      ],
      plan4w: [
        { week: '1주차 (12/7~)', focus: '하체 자세 안정', items: ['밴드 스쿼트로 무릎 정렬 연습', '고블릿 스쿼트 14kg 3×12 유지', '인터벌 걷기 20분'] },
        { week: '2주차 (12/14~)', focus: '근지구력', items: ['서킷 4종 3라운드', '고블릿 스쿼트 16kg 시도', '연말 모임 식사 계획 세우기'] },
        { week: '3주차 (12/21~)', focus: '유지 주간', items: ['연말 일정 고려해 주 1회도 괜찮게 구성', '홈트 루틴 20분 제공'] },
        { week: '4주차 (12/28~)', focus: '재측정', items: ['인바디 재측정', '1월 목표 체중 다시 정하기'] },
      ],
    },
    {
      id: 'm2',
      name: '박준호',
      emoji: '🏋️‍♂️',
      age: 28,
      goalType: '근비대',
      goal: '골격근량 36kg → 38kg, 벤치프레스 80kg 1회',
      startDate: '2026-08-20',
      package: { total: 30, used: 28 },
      statusLine: '남은 세션 2회 — 재등록 상담 필요',
      metric: {
        label: '골격근량', unit: 'kg', lowerIsBetter: false,
        series: [
          { date: '2026-10-28', value: 36.4 }, { date: '2026-11-11', value: 36.7 },
          { date: '2026-11-25', value: 37.0 }, { date: '2026-12-09', value: 37.1 },
        ],
      },
      lift: {
        label: '벤치프레스', unit: 'kg', lowerIsBetter: false,
        series: [
          { date: '2026-10-28', value: 67.5 }, { date: '2026-11-04', value: 70 },
          { date: '2026-11-11', value: 70 }, { date: '2026-11-18', value: 72.5 },
          { date: '2026-11-25', value: 72.5 }, { date: '2026-12-02', value: 72.5 },
        ],
      },
      noShows: [],
      goalTarget: { value: 38, deadline: null },
      briefing: {
        ask: [
          { text: '재등록 이야기를 이번 주에 하기로 했습니다. 하체 위주 계획에 관심이 있는지 여쭤보세요.', basis: 's206' },
          { text: '이번 주에도 수면이 6시간 이상 유지됐는지 확인해 보세요.', basis: 's207' },
        ],
      },
      style: {
        type: '수치형',
        summary: '숫자로 자기 상태를 말하는 편으로 보입니다. 기록·수치로 설명할 때 이해가 빠를 가능성이 있습니다.',
        evidence: [{ sessionId: 's201', quote: '"단백질 하루 120g 맞추고 있어요"' }, { sessionId: 's204', quote: '"72.5 마지막 두 개가 진짜 힘들었어요"' }],
        tips: ['"오늘 목표는 75kg 3회"처럼 숫자로 목표를 말해 보세요.', '정체 구간은 지난 기록표를 같이 보며 설명해 보세요.', '수면도 "몇 시간 주무셨어요?"처럼 숫자로 물어보세요.'],
      },
      topics: {
        sleep: { label: '수면 부족 언급', icon: '😴', lifestyle: '수면' },
        overtime: { label: '야근 언급', icon: '🌙', lifestyle: '야근' },
        shoulder: { label: '왼쪽 어깨 뻐근함 언급', icon: '🩹', caution: true },
        bench: { label: '벤치프레스가 힘들다·안 는다는 말', icon: '🏋️', worry: true },
        rereg: { label: '재등록 이야기', icon: '📝', positive: true },
        squatback: { label: '스쿼트 중 허리 말림 언급', icon: '⚠️', caution: true },
        sleepok: { label: '잠을 충분히 잤다는 말', icon: '🛌', lifestyle: '수면', positive: true },
        bodyok: { label: '불편이 줄었다는 말', icon: '🙆', positive: true },
      },
      aiInsights: [
        ai('plateau', '수면 부족을 말한 수업(11/11·11/25·12/2)에서는 벤치프레스 중량이 오르지 않았고, 중량이 오른 수업(11/4·11/18)에서는 수면 이야기가 없었습니다. 수면 부족이 정체와 관련 있을 가능성이 있습니다.', ['m:sleep', 'r:plateau'], '강도를 올릴 수업 전날 수면 시간을 먼저 확인하고, 6시간 미만이면 볼륨 위주로 바꿔 보시길 권합니다.'),
        ai('caution', '왼쪽 어깨 앞쪽 뻐근함 언급이 있었습니다. 프레스 볼륨이 많은 주에 다시 나오는지 지켜볼 필요가 있어 보입니다.', ['m:shoulder'], '페이스풀·외회전을 계속 넣고, 뻐근함이 통증으로 바뀌면 중량을 낮추고 전문가 상담을 권해 주세요.'),
        ai('pattern', '회원이 먼저 재등록 이야기를 꺼냈고 최근 출석도 빠짐이 없어, 재등록 의사가 높은 것으로 보입니다.', ['m:rereg', 'r:attendance'], '재등록 상담 때 하체 비중을 늘린 다음 4주 계획을 함께 보여 드리길 권합니다.'),
        ai('good', '골격근량이 꾸준히 늘고 있어 지금의 단백질·훈련량이 맞는 방향으로 보입니다.', ['r:metric'], '수면을 6시간 이상으로 유지하면 다음 측정에서도 좋은 흐름을 기대해 볼 수 있습니다.', true),
      ],
      plan4w: [
        { week: '1주차 (12/7~)', focus: '정체 돌파', items: ['벤치 67.5kg 5×5 볼륨 주간', '덤벨 벤치로 좌우 균형 보완'] },
        { week: '2주차 (12/14~)', focus: '어깨 관리', items: ['페이스풀·외회전 매 수업 포함', '인클라인 비중 줄이기'] },
        { week: '3주차 (12/21~)', focus: '강도 주간', items: ['벤치 75kg 3회 시도', '데드리프트 120kg 3×5'] },
        { week: '4주차 (12/28~)', focus: '측정', items: ['벤치 1RM 테스트(보조 필수)', '인바디 재측정·재등록 상담'] },
      ],
    },
    {
      id: 'm3',
      name: '이서연',
      emoji: '🧘‍♀️',
      age: 45,
      goalType: '재활 · 허리 통증 관리',
      goal: '오래 앉아 있을 때 허리 뻐근함 줄이기, 아이 안아 올릴 때 편하게',
      startDate: '2026-11-02',
      package: { total: 12, used: 6 },
      statusLine: '불편감 점수 6 → 3, 힙힌지 패턴 익히는 중',
      metric: {
        label: '허리 불편감(회원 자가 점수 0~10)', unit: '점', lowerIsBetter: true,
        series: [
          { date: '2026-11-02', value: 6 }, { date: '2026-11-09', value: 5 },
          { date: '2026-11-16', value: 5 }, { date: '2026-11-23', value: 4 },
          { date: '2026-11-30', value: 4 }, { date: '2026-12-09', value: 3 },
        ],
      },
      lift: {
        label: '케틀벨 데드리프트', unit: 'kg', lowerIsBetter: false,
        series: [
          { date: '2026-11-09', value: 8 }, { date: '2026-11-16', value: 8 },
          { date: '2026-11-23', value: 12 }, { date: '2026-11-30', value: 12 },
          { date: '2026-12-09', value: 16 },
        ],
      },
      noShows: ['2026-12-07'],
      goalTarget: { value: 2, deadline: null },
      briefing: {
        ask: [
          { text: '다음 달 회사 마감 주에 수업 시간을 옮길 수 있는지 여쭤보세요.', basis: 's306' },
          { text: '다리 뒤쪽 저린 느낌이 다시 있었는지 확인해 보세요.', basis: 's303' },
        ],
      },
      style: {
        type: '설명형',
        summary: '원리를 이해하면 스스로 감각을 설명하는 편으로 보입니다. 동작의 이유를 설명할 때 반응이 좋을 가능성이 있습니다.',
        evidence: [{ sessionId: 's304', quote: '"엉덩이로 민다는 게 뭔지 알 것 같아요"' }, { sessionId: 's306', quote: '"16kg 들어도 허리가 편했어요"' }],
        tips: ['새 동작은 "왜 이렇게 하는지"를 한 문장으로 먼저 말해 보세요.', '불편감 점수는 매번 같은 방식(0~10점)으로 물어보세요.', '아이 안기 같은 일상 동작과 운동을 연결해 설명해 보세요.'],
      },
      retentionTip: '시간 부담 언급과 빠진 수업이 겹쳐, 일정 때문에 수업을 이어 가기 어려워질 가능성이 있습니다. 마감 주에는 수업 시간을 옮기거나 짧은 홈트로 대신하는 방안을 먼저 제안해 보시길 권합니다.',
      topics: {
        sitting: { label: '오래 앉아 있었다는 말', icon: '🪑', lifestyle: '오래 앉음' },
        back: { label: '허리 뻐근함 언급', icon: '🧍', caution: true },
        burden: { label: '시간 부담 언급', icon: '⏳', burden: true },
        child: { label: '아이 안아 올리기 이야기', icon: '👶' },
        hinge: { label: '엉덩이로 민다·허리가 편했다는 말', icon: '🍑', positive: true },
        bodyok: { label: '불편이 줄었다는 말', icon: '🙆', positive: true },
        numb: { label: '다리 뒤쪽 저릿함 언급', icon: '⚠️', caution: true },
      },
      aiInsights: [
        ai('pattern', '오래 앉아 있었다는 말이 나온 주(11/16 장거리 운전, 11/30 회사 마감)에는 불편감 점수가 지난 측정보다 내려가지 않았습니다. 앉아 있는 시간이 불편감에 영향을 줄 가능성이 있습니다.', ['m:sitting', 'r:metric'], '회사 마감 주(매월 말)에는 강도를 낮추고 이완·스트레칭 비중을 늘려 보시길 권합니다.'),
        ai('caution', '다리 뒤쪽 저릿함 언급이 한 번 있었습니다. 장거리 운전 뒤의 일시적인 느낌이었을 가능성도 있지만, AI 는 원인을 판단할 수 없습니다.', ['m:numb'], '다시 언급되면 운동을 멈추고 의료진 상담을 권해 주세요.'),
        ai('good', '불편감 점수가 줄어드는 동안 케틀벨 데드리프트 중량은 늘어, 허리에 부담 없이 엉덩이를 쓰는 동작을 익혀 가고 있는 것으로 보입니다.', ['r:metric', 'r:lift', 'm:hinge'], '박스 들기 같은 일상 동작 연습으로 이어 가 보시면 좋겠습니다.', true),
      ],
      plan4w: [
        { week: '1주차 (12/7~)', focus: '코어 안정', items: ['데드버그·버드독 시간 늘리기', '케틀벨 데드리프트 16kg 3×10'] },
        { week: '2주차 (12/14~)', focus: '일상 동작 연습', items: ['바닥에서 물건 들기 연습(박스)', '스플릿 스쿼트 맨몸'] },
        { week: '3주차 (12/21~)', focus: '마감 주간 대비', items: ['강도 낮추고 이완 중심', '앉아서 하는 스트레칭 3종 숙제'] },
        { week: '4주차 (12/28~)', focus: '점검', items: ['불편감 점수 추이 함께 보기', '다음 목표 정하기'] },
      ],
    },
    {
      id: 'm4',
      name: '최다은',
      emoji: '📸',
      age: 29,
      goalType: '바디프로필',
      goal: '2027년 2월 20일 촬영 — 체지방률 25% → 19%',
      startDate: '2026-10-30',
      package: { total: 24, used: 8 },
      statusLine: '촬영 D-73, 체지방률 22.8%',
      metric: {
        label: '체지방률', unit: '%', lowerIsBetter: true,
        series: [
          { date: '2026-10-30', value: 25.1 }, { date: '2026-11-11', value: 24.3 },
          { date: '2026-11-21', value: 23.6 }, { date: '2026-12-03', value: 22.8 },
        ],
      },
      lift: {
        label: '힙쓰러스트', unit: 'kg', lowerIsBetter: false,
        series: [
          { date: '2026-10-30', value: 40 }, { date: '2026-11-06', value: 50 },
          { date: '2026-11-17', value: 60 }, { date: '2026-11-27', value: 65 },
          { date: '2026-12-03', value: 70 },
        ],
      },
      noShows: [],
      goalTarget: { value: 19, deadline: '2027-02-20' },
      briefing: {
        ask: [
          { text: '연말 모임 날짜 공유가 아직입니다. 오늘 받아 두세요.', basis: 's407' },
          { text: '오늘 아침을 먹고 왔는지 수업 시작 전에 확인해 보세요.', basis: 's405' },
        ],
      },
      style: {
        type: '안심형',
        summary: '규칙에서 벗어났을 때 괜찮은지 먼저 확인하는 편으로 보입니다. 기준을 분명히 알려 줄 때 안심할 가능성이 있습니다.',
        evidence: [{ sessionId: 's404', quote: '"주말에 치팅데이를 했는데 괜찮을까요?"' }, { sessionId: 's402', quote: '"탄수화물을 확 줄였더니 어제 좀 어지러웠어요"' }],
        tips: ['"이 정도는 괜찮아요"처럼 허용 범위를 분명히 알려 주세요.', '식단은 금지보다 대안을 먼저 말해 보세요.', '촬영까지 남은 일정을 보여 주며 지금 위치를 확인시켜 주세요.'],
      },
      topics: {
        diet: { label: '식단·모임 이야기', icon: '🥗', lifestyle: '식단', worry: true },
        dizzy: { label: '어지러움·힘 빠짐 언급', icon: '😵', caution: true },
        breakfast: { label: '수업 전 식사 이야기', icon: '🍌', lifestyle: '식사' },
        shoot: { label: '촬영·몸 라인 이야기', icon: '📸', positive: true },
      },
      aiInsights: [
        ai('caution', '탄수화물을 크게 줄이거나 아침을 거른 날 어지러움·힘 빠짐 언급이 나왔고, 아침을 먹고 온 날은 힘이 난다고 했습니다. 수업 전 식사가 컨디션에 영향을 줄 가능성이 큽니다.', ['m:dizzy', 'm:breakfast'], '수업 2시간 전 식사 시간을 함께 정해 두시길 권합니다. 어지러움이 반복되면 운동을 멈추고 상담을 권해 주세요.'),
        ai('pattern', '체지방률이 내려가는 동안 힙쓰러스트 중량은 계속 늘어, 지금 감량 속도에서도 근력은 유지되고 있는 것으로 보입니다.', ['r:metric', 'r:lift'], '근력 기록이 떨어지기 시작하면 식단 강도를 조절하는 기준으로 삼아 보시길 권합니다.'),
        ai('pattern', '식단·모임 이야기가 자주 나오고 연말 모임도 많아, 12월 식단이 흔들릴 가능성이 있습니다.', ['m:diet'], '모임 날짜를 받아 모임 전후 식사 원칙 3가지를 미리 정해 보시길 권합니다.'),
        ai('good', '힙쓰러스트 중량이 꾸준히 늘어 하체 근력이 잘 붙고 있는 것으로 보입니다.', ['r:lift'], '다음 4주는 등 라인 운동 비중을 늘려 균형을 맞춰 보시면 좋겠습니다.', true),
      ],
      plan4w: [
        { week: '1주차 (12/7~)', focus: '등 라인', items: ['랫풀다운·시티드 로우 볼륨 늘리기', '어시스트 풀업 밴드 단계 낮추기'] },
        { week: '2주차 (12/14~)', focus: '하체 유지', items: ['힙쓰러스트 70kg 4×10 유지', '불가리안 스플릿 스쿼트'] },
        { week: '3주차 (12/21~)', focus: '포징 연습 시작', items: ['수업 마지막 10분 포징', '연말 식단 원칙 3가지 정하기'] },
        { week: '4주차 (12/28~)', focus: '중간 점검', items: ['체지방률 측정', '촬영 의상·일정 확인'] },
      ],
    },
    {
      id: 'm5',
      name: '정현우',
      emoji: '🚣‍♂️',
      age: 52,
      goalType: '체력 증진',
      goal: '등산 때 덜 지치기 — 로잉 500m 2분 30초 안에',
      startDate: '2026-11-13',
      package: { total: 10, used: 4 },
      statusLine: '로잉 500m 2:58 → 2:47, 출석 꾸준함',
      metric: {
        label: '로잉 500m 기록', unit: '초', lowerIsBetter: true,
        series: [
          { date: '2026-11-13', value: 178 }, { date: '2026-11-20', value: 174 },
          { date: '2026-11-28', value: 170 }, { date: '2026-12-05', value: 167 },
        ],
      },
      lift: {
        label: '레그프레스', unit: 'kg', lowerIsBetter: false,
        series: [
          { date: '2026-11-13', value: 60 }, { date: '2026-11-20', value: 70 },
          { date: '2026-11-28', value: 80 }, { date: '2026-12-05', value: 90 },
        ],
      },
      noShows: [],
      goalTarget: { value: 150, deadline: null },
      briefing: {
        ask: [
          { text: '등산 코스 경사를 여쭤보고 스텝업 높이를 정해 보세요.', basis: 's504' },
          { text: '인터벌 뒤 어지러움이 다시 있었는지 확인해 보세요.', basis: 's503' },
        ],
      },
      style: {
        type: '목표 연결형',
        summary: '운동을 등산이라는 생활 목표와 연결해 말하는 편으로 보입니다. 기록을 등산과 이어서 설명할 때 동기가 높아질 가능성이 있습니다.',
        evidence: [{ sessionId: 's501', quote: '"다음 달에 친구들이랑 등산 가요"' }, { sessionId: 's504', quote: '"지난 주말에 계단 많은 길을 쉬지 않고 올랐어요"' }],
        tips: ['기록이 줄면 "등산 때 이만큼 덜 지칠 거예요"처럼 연결해 말해 보세요.', '워밍업 시간은 회원이 먼저 정해 보게 해 보세요.', '등산 코스 경사를 물어 운동 강도 설명에 써 보세요.'],
      },
      topics: {
        warmup: { label: '초반 컨디션·워밍업 이야기', icon: '🐢' },
        hike: { label: '계단·등산 이야기', icon: '⛰️', positive: true },
        dizzy: { label: '어지러움 언급', icon: '😵', caution: true },
      },
      aiInsights: [
        ai('pattern', '수업 초반에는 몸이 무겁다가 워밍업 뒤 나아진다는 말이 반복돼, 몸이 풀리는 데 시간이 더 필요한 편으로 보입니다.', ['m:warmup'], '워밍업을 12분 정도로 늘려 보시길 권합니다.'),
        ai('caution', '고강도 인터벌 직후 어지러움 언급이 한 번 있었습니다. 강도나 휴식 시간이 맞지 않았을 가능성이 있습니다.', ['m:dizzy'], '인터벌 사이 휴식을 넉넉히 두고, 반복되면 운동을 멈추고 상담을 권해 주세요.'),
        ai('good', '로잉 기록이 빨라지고 계단을 쉬지 않고 올랐다는 말도 나와, 체력 향상이 생활에서도 느껴지는 것으로 보입니다.', ['r:metric', 'm:hike'], '등산 전까지 스텝업 볼륨을 늘려 보시면 좋겠습니다.', true),
      ],
      plan4w: [
        { week: '1주차 (12/7~)', focus: '유산소 기반', items: ['로잉 500m × 4 (휴식 2분)', '레그프레스 90kg 3×12'] },
        { week: '2주차 (12/14~)', focus: '등산 근지구력', items: ['스텝업 박스 40cm', '케틀벨 스윙 12kg'] },
        { week: '3주차 (12/21~)', focus: '인터벌', items: ['바이크 30초/90초 인터벌 6회', '휴식 충분히'] },
        { week: '4주차 (12/28~)', focus: '기록 측정', items: ['로잉 500m 기록 측정', '1월 등산 계획 함께 보기'] },
      ],
    },
  ];

  // 수업 기록. 날짜 오름차순이 아니어도 됩니다(화면에서 정렬).
  const sessions = [
    // ── 김민지 (m1) 체중 감량 ──────────────────────────────
    {
      id: 's101', memberId: 'm1', date: '2026-10-29', time: '19:00', status: 'published',
      recording: { minutes: 52 },
      coach: { talkPct: 72, praise: 3 },
      summary: {
        did: pub(['인바디 측정과 목표 설정', '맨몸 스쿼트·푸시업 무릎 대고 기본 자세', '트레드밀 경사 걷기 15분']),
        memberSaid: priv(['"예전에 무릎이 아파서 운동을 그만둔 적이 있어요"', '"저녁 약속이 일주일에 두세 번 있어요"']),
        coaching: pub(['스쿼트할 때 무릎은 두 번째 발가락 방향으로', '숨을 참지 말고 내려갈 때 들이마시기']),
        homework: pub(['하루 7,000보 걷기', '식단 사진 3일 기록해서 보내기']),
      },
      mentions: [men('meal', '"저녁 약속이 일주일에 두세 번 있어요"'), men('knee', '"예전에 무릎이 아파서 운동을 그만둔 적이 있어요"', { body: '오른쪽 무릎', level: 1 })],
      aiInsights: [
        ai('caution', '과거 무릎 이력이 있어 하체 운동에서 무릎 정렬이 관건이 될 가능성이 있습니다.', ['m:knee'], '하체 운동 때 무릎 방향을 계속 관찰해 주세요.'),
      ],
      nextPlan: pub(['고블릿 스쿼트 8kg 입문', '랫풀다운 자세 익히기']),
      trainerInput: {
        exercises: [ex('맨몸 스쿼트', 3, 15, 0), ex('무릎 푸시업', 3, 8, 0), ex('트레드밀 경사 걷기', 1, 15, 0)],
        condition: 7, memo: '무릎 이력 있음. 처음이라 긴장 많이 함.', memberMessage: '첫 수업 고생 많으셨어요! 걷기 숙제부터 가볍게 시작해 봐요.',
      },
    },
    {
      id: 's102', memberId: 'm1', date: '2026-11-03', time: '19:00', status: 'published',
      recording: { minutes: 50 },
      coach: { talkPct: 68, praise: 4 },
      asked: [ask('protein', '"단백질 셰이크 꼭 먹어야 해요?"')],
      summary: {
        did: pub(['고블릿 스쿼트 8kg', '랫풀다운 25kg', '플랭크 30초 × 3']),
        memberSaid: priv(['"주말에 친구들이랑 고기를 많이 먹었어요"', '"걷기는 매일 했어요"', '"단백질 셰이크 꼭 먹어야 해요?"']),
        coaching: pub(['랫풀다운은 팔이 아니라 팔꿈치를 옆구리로 내린다는 느낌', '플랭크 때 엉덩이가 처지지 않게 배에 힘']),
        homework: pub(['하루 7,000보 유지', '저녁 탄수화물 반 공기로']),
      },
      mentions: [men('meal', '"주말에 친구들이랑 고기를 많이 먹었어요"')],
      aiInsights: [],
      nextPlan: pub(['서킷 형태로 심박 올리기', '고블릿 스쿼트 10kg 시도']),
      trainerInput: {
        exercises: [ex('고블릿 스쿼트', 3, 12, 8), ex('랫풀다운', 3, 12, 25), ex('플랭크', 3, 30, 0)],
        condition: 7, memo: '식단 기록 성실.', memberMessage: '걷기 숙제 잘하셨어요 👍',
      },
    },
    {
      id: 's103', memberId: 'm1', date: '2026-11-10', time: '19:00', status: 'published',
      recording: { minutes: 55 },
      coach: { talkPct: 66, praise: 5 },
      asked: [ask('cardio', '"걷기는 아침에 하는 게 나아요?"')],
      summary: {
        did: pub(['고블릿 스쿼트 10kg', '덤벨 로우 6kg', '서킷 3종 × 3라운드(케틀벨 스윙·박스 스텝업·마운틴 클라이머)']),
        memberSaid: priv(['"주말에 또 외식했어요…"', '"서킷 하니까 땀이 진짜 많이 나요"', '"걷기는 아침에 하는 게 나아요?"']),
        coaching: pub(['케틀벨 스윙은 팔로 들지 말고 엉덩이로 튕기기', '스텝업은 올라간 다리 뒤꿈치로 밀기']),
        homework: pub(['주 2회 30분 인터벌 걷기', '물 하루 1.5L']),
      },
      mentions: [men('meal', '"주말에 또 외식했어요…"')],
      aiInsights: [
        ai('pattern', '두 수업 연속 주말 외식 이야기가 나와, 주말 식사가 습관으로 굳어지는 중일 가능성이 있습니다.', ['m:meal'], '주말 식사 중 한 끼만 단백질 위주로 바꿔 보시길 권합니다.'),
      ],
      nextPlan: pub(['런지 자세 익히기', '서킷 라운드 늘리기']),
      trainerInput: {
        exercises: [ex('고블릿 스쿼트', 3, 12, 10), ex('덤벨 로우', 3, 12, 6), ex('케틀벨 스윙', 3, 15, 8), ex('박스 스텝업', 3, 10, 0)],
        condition: 8, memo: '', memberMessage: '서킷 체력이 확실히 좋아지고 있어요.',
      },
    },
    {
      id: 's104', memberId: 'm1', date: '2026-11-14', time: '19:00', status: 'published',
      recording: { minutes: 48 },
      coach: { talkPct: 70, praise: 2 },
      asked: [ask('soreness', '"다리가 아직 뻐근한데 운동해도 돼요?"')],
      summary: {
        did: pub(['리버스 런지 맨몸', '고블릿 스쿼트 10kg', '시티드 로우 20kg']),
        memberSaid: priv(['"런지할 때 오른쪽 무릎이 좀 불안해요"', '"다리가 아직 뻐근한데 운동해도 돼요?"']),
        coaching: pub(['런지 때 오른쪽 무릎이 안으로 모이지 않게 — 거울 보며 천천히', '시티드 로우는 어깨를 귀에서 멀리']),
        homework: pub(['밴드 사이드 스텝 2세트 × 15', '주말 식사 중 한 끼는 단백질 위주로']),
      },
      mentions: [men('knee', '"런지할 때 오른쪽 무릎이 좀 불안해요"', { body: '오른쪽 무릎', level: 2 })],
      aiInsights: [
        ai('caution', '런지에서 오른쪽 무릎이 안쪽으로 모이는 경향이 보입니다.', ['m:knee'], '하중을 늘리기 전에 밴드로 무릎 정렬을 먼저 연습하시길 권합니다.'),
      ],
      nextPlan: pub(['밴드로 무릎 정렬 연습', '고블릿 스쿼트 12kg']),
      trainerInput: {
        exercises: [ex('리버스 런지', 3, 10, 0), ex('고블릿 스쿼트', 3, 12, 10), ex('시티드 로우', 3, 12, 20)],
        condition: 6, memo: '오른쪽 무릎 계속 관찰. 런지 무게 아직 X.', memberMessage: '무릎 방향만 신경 쓰면 금방 좋아져요.',
      },
    },
    {
      id: 's105', memberId: 'm1', date: '2026-11-19', time: '19:00', status: 'published',
      recording: { minutes: 53 },
      coach: { talkPct: 62, praise: 6 },
      summary: {
        did: pub(['미니밴드 스쿼트', '고블릿 스쿼트 12kg', '랫풀다운 30kg', '로잉머신 10분']),
        memberSaid: priv(['"밴드 하니까 무릎이 덜 흔들려요"', '"요즘 계단 올라갈 때 덜 힘들어요"']),
        coaching: pub(['밴드를 바깥으로 밀어내는 힘을 유지한 채 앉기', '로잉은 다리 → 몸통 → 팔 순서']),
        homework: pub(['밴드 사이드 스텝 매일', '하루 8,000보']),
      },
      mentions: [men('knee', '"밴드 하니까 무릎이 덜 흔들려요"', { body: '오른쪽 무릎', level: 1 }), men('body', '"요즘 계단 올라갈 때 덜 힘들어요"')],
      aiInsights: [
        ai('good', '계단이 덜 힘들다는 말은 목표(계단 오를 때 숨 덜 차기)에 가까워지고 있다는 신호로 보입니다.', ['m:body', 'ex:고블릿 스쿼트'], '서킷 비중을 유지해 심폐 체력을 계속 쌓아 보시면 좋겠습니다.', true),
      ],
      nextPlan: pub(['서킷 4종으로 늘리기', '플랭크 45초']),
      trainerInput: {
        exercises: [ex('미니밴드 스쿼트', 2, 15, 0), ex('고블릿 스쿼트', 3, 12, 12), ex('랫풀다운', 3, 12, 30), ex('로잉머신', 1, 10, 0)],
        condition: 8, memo: '', memberMessage: '계단 이야기 정말 반가웠어요!',
      },
    },
    {
      id: 's106', memberId: 'm1', date: '2026-11-24', time: '19:00', status: 'published',
      recording: { minutes: 51 },
      coach: { talkPct: 63, praise: 5 },
      asked: [ask('eatout', '"회식 때는 뭘 먹는 게 그나마 나아요?"')],
      summary: {
        did: pub(['서킷 4종 × 3라운드', '고블릿 스쿼트 12kg', '플랭크 45초 × 3']),
        memberSaid: priv(['"주말에 회식이 두 번이나 있었어요"', '"체중이 1kg 줄었어요!"', '"회식 때는 뭘 먹는 게 그나마 나아요?"']),
        coaching: pub(['라운드 사이 휴식 1분 지키기', '마운틴 클라이머 때 엉덩이 높이 일정하게']),
        homework: pub(['회식 때 첫 접시는 채소·단백질부터', '인터벌 걷기 주 2회']),
      },
      mentions: [men('meal', '"주말에 회식이 두 번이나 있었어요"'), men('body', '"체중이 1kg 줄었어요!"')],
      aiInsights: [
        ai('pattern', '회식이 있던 주에도 체중이 줄었다는 말이 함께 나와, 지금 식사 조절 방법이 어느 정도 통하고 있는 것으로 보입니다.', ['m:meal', 'm:body'], '회식 때 첫 접시는 채소·단백질부터 고르는 원칙을 계속 유지하시길 권합니다.'),
      ],
      nextPlan: pub(['고블릿 스쿼트 14kg', '힙힌지 동작 배우기']),
      trainerInput: {
        exercises: [ex('케틀벨 스윙', 3, 15, 8), ex('박스 스텝업', 3, 12, 0), ex('마운틴 클라이머', 3, 20, 0), ex('고블릿 스쿼트', 3, 12, 12)],
        condition: 7, memo: '', memberMessage: '1kg 감량 축하드려요 🎉',
      },
    },
    {
      id: 's107', memberId: 'm1', date: '2026-12-01', time: '19:00', status: 'published',
      recording: { minutes: 54 },
      coach: { talkPct: 60, praise: 6 },
      promises: [
        pr('p1', 'trainer', '연말 일정 받으면 12월 계획 다시 짜 드리기', '"연말 일정 알려 주시면 12월 계획 다시 짜 드릴게요"', '2026-12-11'),
        pr('p2', 'member', '연말 모임 날짜 정리해서 알려 주기', '연말 모임 날짜 정리해서 알려 주기', '2026-12-04'),
      ],
      summary: {
        did: pub(['고블릿 스쿼트 14kg', '케틀벨 루마니안 데드리프트 12kg', '랫풀다운 30kg']),
        memberSaid: priv(['"14kg 생각보다 할 만해요"', '"연말 모임이 걱정이에요"']),
        coaching: pub(['루마니안 데드리프트는 엉덩이를 뒤로 보내고 등은 일자로', '내려갈 때 3초 천천히']),
        homework: pub(['힙힌지 연습(벽에 엉덩이 닿기) 하루 20회', '연말 모임 날짜 정리해서 알려 주기']),
      },
      mentions: [men('meal', '"연말 모임이 걱정이에요"'), men('body', '"14kg 생각보다 할 만해요"')],
      aiInsights: [
        ai('good', '14kg 을 할 만하다고 느낀 만큼 하체 근력이 붙고 있는 것으로 보입니다.', ['ex:고블릿 스쿼트', 'm:body'], '다음 수업에서는 무릎 정렬을 먼저 확인한 뒤 중량을 정해 보시면 좋겠습니다.', true),
      ],
      nextPlan: pub(['무릎 정렬 재점검', '서킷 강도 유지']),
      trainerInput: {
        exercises: [ex('고블릿 스쿼트', 3, 12, 14), ex('케틀벨 루마니안 데드리프트', 3, 10, 12), ex('랫풀다운', 3, 12, 30)],
        condition: 8, memo: '연말 일정 받으면 12월 계획 조정.', memberMessage: '힙힌지 숙제만 꾸준히 해 주세요!',
      },
    },
    {
      id: 's108', memberId: 'm1', date: '2026-12-04', time: '19:00', status: 'published',
      recording: { minutes: 50 },
      coach: { talkPct: 61, praise: 4 },
      promises: [
        pr('p3', 'member', '주말 식사 계획 미리 정하기', '주말 식사 계획 미리 정하기', '2026-12-06', 'done'),
        pr('p4', 'trainer', '집에서 할 20분 루틴 보내 드리기', '"집에서 할 20분 루틴 만들어서 보내 드릴게요"', '2026-12-12'),
      ],
      summary: {
        did: pub(['미니밴드 스쿼트 + 고블릿 스쿼트 14kg', '덤벨 벤치프레스 6kg', '인터벌 걷기 15분']),
        memberSaid: priv(['"오른쪽 무릎이 다시 살짝 모이는 느낌이에요"', '"이번 주 식단 기록 다 했어요"']),
        coaching: pub(['무게를 올리기 전에 밴드로 감각 먼저', '벤치프레스는 날개뼈를 모으고 시작']),
        homework: pub(['밴드 사이드 스텝 매일 2세트', '하루 8,000보', '주말 식사 계획 미리 정하기']),
      },
      mentions: [men('knee', '"오른쪽 무릎이 다시 살짝 모이는 느낌이에요"', { body: '오른쪽 무릎', level: 2 })],
      aiInsights: [
        ai('caution', '14kg 으로 올린 직후 무릎이 모인다는 말이 다시 나와, 지금 중량이 정렬을 유지하기에 다소 높을 가능성이 있습니다.', ['m:knee', 'ex:고블릿 스쿼트'], '다음 주까지 14kg 을 유지하고 밴드 스쿼트를 먼저 하시길 권합니다.'),
      ],
      nextPlan: pub(['밴드 스쿼트 → 고블릿 14kg 유지', '서킷 4종']),
      trainerInput: {
        exercises: [ex('미니밴드 스쿼트', 2, 15, 0), ex('고블릿 스쿼트', 3, 12, 14), ex('덤벨 벤치프레스', 3, 12, 6), ex('인터벌 걷기', 1, 15, 0)],
        condition: 7, memo: '무릎 때문에 다음 주까지 중량 유지.', memberMessage: '식단 기록 완벽했어요. 이번 주도 화이팅!',
      },
    },

    // ── 박준호 (m2) 근비대 ──────────────────────────────
    {
      id: 's201', memberId: 'm2', date: '2026-10-28', time: '07:00', status: 'published',
      recording: { minutes: 58 },
      coach: { talkPct: 70, praise: 2 },
      summary: {
        did: pub(['벤치프레스 67.5kg 5×5', '덤벨 플라이 12kg', '케이블 푸시다운']),
        memberSaid: priv(['"단백질 하루 120g 맞추고 있어요"']),
        coaching: pub(['벤치 내릴 때 명치 쪽으로, 팔꿈치 각도 45도', '발로 바닥을 밀어 몸 전체를 고정']),
        homework: pub(['단백질 하루 130g', '수면 7시간 목표']),
      },
      mentions: [],
      aiInsights: [
        ai('good', '첫 기록인 벤치프레스 67.5kg 5×5 를 자세 무너짐 없이 마쳐, 중량을 올릴 여유가 있어 보입니다.', ['ex:벤치프레스'], '다음 수업에서 70kg 을 시도해 보시면 좋겠습니다.', true),
      ],
      nextPlan: pub(['벤치 70kg 시도', '하체 볼륨']),
      trainerInput: {
        exercises: [ex('벤치프레스', 5, 5, 67.5), ex('덤벨 플라이', 3, 12, 12), ex('케이블 푸시다운', 3, 15, 20)],
        condition: 8, memo: '', memberMessage: '다음 주 70kg 가 봅시다.',
      },
    },
    {
      id: 's202', memberId: 'm2', date: '2026-11-04', time: '07:00', status: 'published',
      recording: { minutes: 57 },
      coach: { talkPct: 71, praise: 2 },
      summary: {
        did: pub(['백스쿼트 100kg 5×5', '벤치프레스 70kg 5×5', '레그 컬']),
        memberSaid: priv(['"스쿼트 마지막 세트에 허리가 좀 말렸던 것 같아요"']),
        coaching: pub(['스쿼트 바닥에서 숨을 꽉 채우고 버티기(브레이싱)', '벤치 70kg 바 경로 안정적']),
        homework: pub(['고관절 스트레칭 매일 5분']),
      },
      mentions: [men('squatback', '"스쿼트 마지막 세트에 허리가 좀 말렸던 것 같아요"', { body: '허리', level: 1 })],
      aiInsights: [
        ai('caution', '마지막 세트에서 허리가 말렸다는 말로 보아 백스쿼트 100kg 5×5 가 아직 다소 버거울 가능성이 있습니다.', ['m:squatback', 'ex:백스쿼트'], '다음 스쿼트는 95kg 으로 낮춰 브레이싱을 먼저 익히시길 권합니다.'),
      ],
      nextPlan: pub(['벤치 70kg 유지하며 반복 수 늘리기', '데드리프트']),
      trainerInput: {
        exercises: [ex('백스쿼트', 5, 5, 100), ex('벤치프레스', 5, 5, 70), ex('레그 컬', 3, 12, 35)],
        condition: 8, memo: '스쿼트 마지막 세트 허리 말림 — 다음엔 95kg.', memberMessage: '벤치 70kg 축하해요 💪',
      },
    },
    {
      id: 's203', memberId: 'm2', date: '2026-11-11', time: '07:00', status: 'published',
      recording: { minutes: 55 },
      coach: { talkPct: 69, praise: 1 },
      summary: {
        did: pub(['데드리프트 110kg 3×5', '벤치프레스 70kg 4×6', '풀업 맨몸 4×6']),
        memberSaid: priv(['"어제 야근해서 5시간 잤어요"', '"왼쪽 어깨 앞쪽이 좀 뻐근해요"']),
        coaching: pub(['데드리프트 시작할 때 바를 정강이에 붙이기', '풀업은 반동 없이 가슴을 바에 가까이']),
        homework: pub(['페이스풀 밴드 15회 × 3 매일', '수면 7시간']),
      },
      mentions: [men('sleep', '"어제 야근해서 5시간 잤어요"'), men('overtime', '"어제 야근해서 5시간 잤어요"'), men('shoulder', '"왼쪽 어깨 앞쪽이 좀 뻐근해요"', { body: '왼쪽 어깨', level: 2 })],
      aiInsights: [
        ai('caution', '수면 부족과 어깨 뻐근함이 같은 날 나와, 회복이 덜 된 상태였을 가능성이 있습니다.', ['m:sleep', 'm:shoulder'], '어깨 상태를 보며 다음 벤치 중량을 정하고, 페이스풀을 매일 해 보시길 권합니다.'),
      ],
      nextPlan: pub(['어깨 상태 보며 벤치 중량 결정', '등 운동 볼륨']),
      trainerInput: {
        exercises: [ex('데드리프트', 3, 5, 110), ex('벤치프레스', 4, 6, 70), ex('풀업', 4, 6, 0)],
        condition: 6, memo: '어깨 체크. 수면 이야기 계속 나옴.', memberMessage: '오늘은 잠 좀 꼭 챙기세요!',
      },
    },
    {
      id: 's204', memberId: 'm2', date: '2026-11-18', time: '07:00', status: 'published',
      recording: { minutes: 59 },
      coach: { talkPct: 67, praise: 3 },
      summary: {
        did: pub(['벤치프레스 72.5kg 5×5', '인클라인 덤벨 프레스 24kg', '사이드 레터럴 레이즈']),
        memberSaid: priv(['"어깨는 괜찮아졌어요"', '"72.5 마지막 두 개가 진짜 힘들었어요"']),
        coaching: pub(['마지막 반복에서 바가 왼쪽으로 기움 — 왼손 그립 위치 확인', '인클라인은 어깨를 내리고 시작']),
        homework: pub(['페이스풀 매일', '단백질 130g 유지']),
      },
      mentions: [men('bench', '"72.5 마지막 두 개가 진짜 힘들었어요"'), men('bodyok', '"어깨는 괜찮아졌어요"', { body: '왼쪽 어깨', level: 0 })],
      aiInsights: [
        ai('pattern', '72.5kg 마지막 반복이 힘들다는 말과 바가 왼쪽으로 기우는 관찰이 함께 나와, 좌우 힘 차이가 있을 가능성이 있습니다.', ['m:bench', 'ex:벤치프레스'], '덤벨 벤치로 좌우 균형을 따로 보완해 보시길 권합니다.'),
      ],
      nextPlan: pub(['벤치 72.5kg 유지', '좌우 균형 보조 운동']),
      trainerInput: {
        exercises: [ex('벤치프레스', 5, 5, 72.5), ex('인클라인 덤벨 프레스', 3, 10, 24), ex('사이드 레터럴 레이즈', 3, 15, 7)],
        condition: 8, memo: '', memberMessage: '72.5kg 진입! 좌우 균형만 잡으면 됩니다.',
      },
    },
    {
      id: 's205', memberId: 'm2', date: '2026-11-25', time: '07:00', status: 'published',
      recording: { minutes: 56 },
      coach: { talkPct: 66, praise: 2 },
      asked: [ask('sleep', '"잠 못 잔 날도 무겁게 해도 돼요?"')],
      summary: {
        did: pub(['백스쿼트 105kg 5×5', '벤치프레스 72.5kg 4×5', '바벨 로우 60kg']),
        memberSaid: priv(['"요즘 계속 5시간 자요"', '"벤치가 안 늘어서 답답해요"', '"잠 못 잔 날도 무겁게 해도 돼요?"']),
        coaching: pub(['스쿼트 105kg 깊이 좋음', '바벨 로우는 상체 각도를 고정하고 당기기']),
        homework: pub(['자기 전 휴대폰 30분 줄이기', '페이스풀 매일']),
      },
      mentions: [men('sleep', '"요즘 계속 5시간 자요"'), men('bench', '"벤치가 안 늘어서 답답해요"')],
      aiInsights: [
        ai('plateau', '수면 부족 언급과 함께 벤치프레스 세트 수가 줄어, 회복 부족이 정체에 영향을 주고 있을 가능성이 있습니다.', ['m:sleep', 'ex:벤치프레스'], '자기 전 휴대폰 사용을 줄이도록 권하고, 다음 수업은 볼륨을 조절해 보시면 좋겠습니다.'),
      ],
      nextPlan: pub(['덤벨 벤치로 좌우 균형', '벤치 볼륨 조절']),
      trainerInput: {
        exercises: [ex('백스쿼트', 5, 5, 105), ex('벤치프레스', 4, 5, 72.5), ex('바벨 로우', 4, 8, 60)],
        condition: 6, memo: '수면 문제 반복 — 정체 원인 중 하나로 보임.', memberMessage: '정체는 지나가는 구간이에요. 잠부터 챙겨요.',
      },
    },
    {
      id: 's206', memberId: 'm2', date: '2026-12-02', time: '07:00', status: 'published',
      recording: { minutes: 58 },
      coach: { talkPct: 63, praise: 3 },
      promises: [
        pr('p5', 'member', '재등록 이야기하기', '"재등록은 다음 주에 이야기해요"', '2026-12-09'),
        pr('p6', 'member', '수면 기록 일주일 하기', '수면 기록 앱으로 일주일 기록', '2026-12-09', 'done'),
      ],
      summary: {
        did: pub(['벤치프레스 72.5kg 5×5', '덤벨 벤치 28kg', '딥스 맨몸']),
        memberSaid: priv(['"이번 주도 5시간 반 정도밖에 못 잤어요"', '"어깨 앞쪽이 또 조금 뻐근해요"', '"재등록은 다음 주에 이야기해요"']),
        coaching: pub(['딥스는 어깨가 불편하면 깊이를 줄이기', '덤벨 벤치에서 왼팔이 늦게 올라오는지 확인']),
        homework: pub(['페이스풀·외회전 매일', '수면 기록 앱으로 일주일 기록']),
      },
      mentions: [men('sleep', '"이번 주도 5시간 반 정도밖에 못 잤어요"'), men('shoulder', '"어깨 앞쪽이 또 조금 뻐근해요"', { body: '왼쪽 어깨', level: 2 }), men('rereg', '"재등록은 다음 주에 이야기해요"')],
      aiInsights: [
        ai('caution', '어깨 뻐근함이 다시 나왔고 수면 부족도 이어지고 있어 회복이 충분하지 않을 가능성이 있습니다.', ['m:shoulder', 'm:sleep'], '다음 수업은 67.5kg 볼륨 주간으로 낮추고, 뻐근함이 통증으로 바뀌면 전문가 상담을 권해 주세요.'),
      ],
      nextPlan: pub(['볼륨 주간(67.5kg 5×5)', '어깨 보강 운동']),
      trainerInput: {
        exercises: [ex('벤치프레스', 5, 5, 72.5), ex('덤벨 벤치프레스', 3, 10, 28), ex('딥스', 3, 8, 0)],
        condition: 7, memo: '재등록 상담 다음 주. 30회 패키지 제안 예정.', memberMessage: '수면 기록 꼭 보여 주세요!',
      },
    },
    {
      id: 's207', memberId: 'm2', date: '2026-12-09', time: '07:00', status: 'summarized',
      recording: { minutes: 57 },
      coach: { talkPct: 58, praise: 4 },
      promises: [
        pr('p7', 'trainer', '하체 위주 4주 계획표 드리기', '"재등록하시면 하체 위주로 4주 계획표 뽑아 드릴게요"', '2026-12-11'),
      ],
      summary: {
        did: pub(['인바디 측정(골격근량 37.1kg)', '벤치프레스 67.5kg 5×5 볼륨', '페이스풀·외회전 밴드']),
        memberSaid: priv(['"이번 주는 6시간 넘게 잤어요"', '"어깨는 오늘 괜찮아요"', '"재등록하면 하체도 더 하고 싶어요"']),
        coaching: pub(['볼륨 주간이라 무게보다 속도와 바 경로에 집중', '외회전은 팔꿈치를 옆구리에 붙이고']),
        homework: pub(['수면 6시간 이상 유지', '페이스풀 매일']),
        exercisesDetected: [ex('벤치프레스', 5, 5, 67.5), ex('페이스풀', 3, 15, 15), ex('밴드 외회전', 3, 15, 0)],
      },
      mentions: [men('sleepok', '"이번 주는 6시간 넘게 잤어요"'), men('bodyok', '"어깨는 오늘 괜찮아요"', { body: '왼쪽 어깨', level: 0 }), men('rereg', '"재등록하면 하체도 더 하고 싶어요"')],
      aiInsights: [
        ai('good', '잠을 6시간 넘게 잤다는 말이 처음 나와, 다음 강도 주간을 시도해 볼 여건이 갖춰지고 있는 것으로 보입니다.', ['m:sleepok', 'ex:벤치프레스'], '다음 수업에서 어깨 상태를 확인한 뒤 75kg 3회를 시도해 보시길 권합니다.'),
        ai('pattern', '재등록하면 하체를 더 하고 싶다고 해, 다음 패키지는 하체 비중을 늘린 구성이 맞을 것으로 보입니다.', ['m:rereg'], '재등록 상담 때 하체 중심 4주 계획을 함께 보여 드리길 권합니다.'),
      ],
      nextPlan: pub(['어깨 상태 좋으면 벤치 75kg 3회 시도', '하체 볼륨 늘리기']),
      trainerInput: null,
    },

    // ── 이서연 (m3) 재활/허리 통증 ──────────────────────────────
    {
      id: 's301', memberId: 'm3', date: '2026-11-02', time: '10:30', status: 'published',
      recording: { minutes: 50 },
      coach: { talkPct: 74, praise: 2 },
      summary: {
        did: pub(['생활 습관 상담', '호흡 연습(누워서 복식호흡)', '골반 기울이기·고양이-소 자세']),
        memberSaid: priv(['"하루 9시간 넘게 앉아 있어요"', '"아이를 안아 올릴 때 허리가 뻐근해요"', '"불편감은 10점 중 6점 정도예요"']),
        coaching: pub(['숨을 내쉴 때 배가 등 쪽으로 납작해지는 느낌', '움직일 때 통증이 커지면 바로 멈추기']),
        homework: pub(['1시간마다 일어나서 2분 걷기', '복식호흡 하루 5분']),
      },
      mentions: [men('sitting', '"하루 9시간 넘게 앉아 있어요"'), men('back', '"아이를 안아 올릴 때 허리가 뻐근해요"', { body: '허리', level: 2 }), men('child', '"아이를 안아 올릴 때 허리가 뻐근해요"')],
      aiInsights: [
        ai('caution', '하루 대부분을 앉아서 보내는 생활이 허리 뻐근함과 관련 있을 가능성이 있습니다.', ['m:sitting'], '운동 강도보다 1시간마다 일어나 걷는 습관을 먼저 잡아 보시길 권합니다.'),
      ],
      nextPlan: pub(['데드버그 입문', '힙힌지 맨몸 연습']),
      trainerInput: {
        exercises: [ex('복식호흡', 3, 10, 0), ex('고양이-소 자세', 2, 10, 0), ex('골반 기울이기', 2, 12, 0)],
        condition: 6, memo: '첫 상담. 무리하지 않기.', memberMessage: '알람 맞춰 두고 1시간마다 꼭 일어나 보세요.',
      },
    },
    {
      id: 's302', memberId: 'm3', date: '2026-11-09', time: '10:30', status: 'published',
      recording: { minutes: 52 },
      coach: { talkPct: 69, praise: 4 },
      summary: {
        did: pub(['데드버그 3×8', '맨몸 힙힌지(막대 대고)', '케틀벨 데드리프트 8kg']),
        memberSaid: priv(['"일어나서 걷는 거 하루 다섯 번은 했어요"', '"불편감 5점이에요"']),
        coaching: pub(['막대가 머리·등·엉덩이에 닿은 채로 숙이기', '데드버그는 허리가 바닥에서 뜨지 않게']),
        homework: pub(['데드버그 매일 2세트', '1시간마다 일어나기 유지']),
      },
      mentions: [],
      aiInsights: [
        ai('good', '숙제를 잘 지키는 동안 불편감 점수가 내려가, 생활 습관 조정이 도움이 되고 있는 것으로 보입니다.', ['metric'], '지금 숙제 구성을 그대로 유지해 보시면 좋겠습니다.', true),
      ],
      nextPlan: pub(['버드독 추가', '힙힌지 반복']),
      trainerInput: {
        exercises: [ex('데드버그', 3, 8, 0), ex('막대 힙힌지', 3, 10, 0), ex('케틀벨 데드리프트', 3, 10, 8)],
        condition: 7, memo: '', memberMessage: '숙제 정말 잘하고 계세요!',
      },
    },
    {
      id: 's303', memberId: 'm3', date: '2026-11-16', time: '10:30', status: 'published',
      recording: { minutes: 49 },
      coach: { talkPct: 68, praise: 2 },
      summary: {
        did: pub(['버드독 3×8', '글루트 브릿지 3×12', '케틀벨 데드리프트 8kg']),
        memberSaid: priv(['"주말에 오래 운전하고 나서 다리 뒤쪽이 저릿했어요"', '"지금은 괜찮아요"']),
        coaching: pub(['브릿지 때 허리가 아니라 엉덩이로 들어 올리기', '저릿함이 다시 느껴지면 운동을 멈추고 알려 주기']),
        homework: pub(['글루트 브릿지 매일 2세트', '장거리 운전 시 1시간마다 쉬기']),
      },
      mentions: [men('sitting', '"주말에 오래 운전하고 나서 다리 뒤쪽이 저릿했어요"'), men('numb', '"주말에 오래 운전하고 나서 다리 뒤쪽이 저릿했어요"', { body: '다리 뒤쪽', level: 2 })],
      aiInsights: [
        ai('caution', '장거리 운전 뒤 저릿함이 있었다는 말이라 오래 앉은 자세와 관련 있을 가능성이 있으나, AI 는 원인을 판단하지 않습니다.', ['m:numb', 'm:sitting'], '다음 수업 시작 전 다시 확인하고, 반복되면 운동을 멈추고 의료진 상담을 권해 주세요.'),
      ],
      nextPlan: pub(['상태 확인 후 강도 결정', '코어 안정 운동 중심']),
      trainerInput: {
        exercises: [ex('버드독', 3, 8, 0), ex('글루트 브릿지', 3, 12, 0), ex('케틀벨 데드리프트', 2, 10, 8)],
        condition: 5, memo: '저릿함 언급. 다음 수업 시작 전 꼭 다시 확인.', memberMessage: '불편한 느낌이 다시 들면 꼭 말씀해 주세요.',
      },
    },
    {
      id: 's304', memberId: 'm3', date: '2026-11-23', time: '10:30', status: 'published',
      recording: { minutes: 51 },
      coach: { talkPct: 63, praise: 5 },
      summary: {
        did: pub(['케틀벨 데드리프트 12kg', '사이드 플랭크 무릎 대고 20초', '버드독']),
        memberSaid: priv(['"이번 주는 저린 느낌 없었어요"', '"엉덩이로 민다는 게 뭔지 알 것 같아요"', '"불편감 4점"']),
        coaching: pub(['데드리프트 올라올 때 엉덩이를 앞으로 밀며 마무리', '사이드 플랭크는 몸통을 일자로']),
        homework: pub(['데드버그·브릿지 번갈아 매일', '아이 안을 때 무릎 굽혀 엉덩이로 일어나기']),
      },
      mentions: [men('hinge', '"엉덩이로 민다는 게 뭔지 알 것 같아요"'), men('bodyok', '"이번 주는 저린 느낌 없었어요"', { body: '다리 뒤쪽', level: 0 })],
      aiInsights: [
        ai('good', '엉덩이로 미는 감각을 스스로 설명하기 시작해 힙힌지 패턴이 자리 잡는 중으로 보입니다.', ['m:hinge', 'ex:케틀벨 데드리프트'], '중량은 유지하고 박스 들기 같은 일상 동작으로 연결해 보시면 좋겠습니다.', true),
      ],
      nextPlan: pub(['일상 동작 연습(박스 들기)', '중량 유지']),
      trainerInput: {
        exercises: [ex('케틀벨 데드리프트', 3, 10, 12), ex('사이드 플랭크(무릎)', 3, 20, 0), ex('버드독', 3, 8, 0)],
        condition: 7, memo: '', memberMessage: '엉덩이로 민다는 감각, 바로 그거예요!',
      },
    },
    {
      id: 's305', memberId: 'm3', date: '2026-11-30', time: '10:30', status: 'published',
      recording: { minutes: 48 },
      coach: { talkPct: 62, praise: 3 },
      promises: [
        pr('p8', 'trainer', '앉아서 하는 스트레칭 3종 영상 보내 드리기', '"앉아서 하는 스트레칭 세 가지 영상으로 보내 드릴게요"', '2026-12-02', 'done'),
      ],
      summary: {
        did: pub(['박스 들어 옮기기 연습 5kg', '케틀벨 데드리프트 12kg', '폼롤러 이완']),
        memberSaid: priv(['"이번 주 회사 마감이라 계속 앉아 있었어요"', '"불편감 4점, 지난주보다 조금 뻐근해요"', '"마감 때는 수업 시간 내기가 빠듯해요"']),
        coaching: pub(['물건은 몸에 붙여서 들기', '마감 주에는 숙제를 반으로 줄여도 괜찮아요']),
        homework: pub(['앉아서 하는 스트레칭 3종', '1시간마다 일어나기']),
      },
      mentions: [men('sitting', '"이번 주 회사 마감이라 계속 앉아 있었어요"'), men('back', '"불편감 4점, 지난주보다 조금 뻐근해요"', { body: '허리', level: 2 }), men('burden', '"마감 때는 수업 시간 내기가 빠듯해요"')],
      aiInsights: [
        ai('pattern', '회사 마감으로 오래 앉아 있었다는 말과 함께 불편감 점수가 내려가지 않아, 업무 일정이 영향을 줄 가능성이 있습니다.', ['m:sitting', 'metric'], '다음 달 마감 주에는 미리 강도를 낮추고 이완 비중을 늘려 보시길 권합니다.'),
      ],
      nextPlan: pub(['케틀벨 16kg 시도', '스플릿 스쿼트 맨몸']),
      trainerInput: {
        exercises: [ex('박스 들기', 3, 8, 5), ex('케틀벨 데드리프트', 3, 10, 12), ex('폼롤러 이완', 1, 10, 0)],
        condition: 6, memo: '마감 주간 패턴 기록.', memberMessage: '바쁜 주에도 와 주셔서 감사해요.',
      },
    },
    {
      id: 's306', memberId: 'm3', date: '2026-12-09', time: '10:30', status: 'summarized',
      recording: { minutes: 53 },
      coach: { talkPct: 57, praise: 5 },
      promises: [
        pr('p9', 'trainer', '마감 주에 옮길 수 있는 수업 시간 알려 드리기', '"마감 주에는 수업 시간 옮길 수 있게 가능한 시간 알려 드릴게요"', '2026-12-12'),
      ],
      summary: {
        did: pub(['케틀벨 데드리프트 16kg 3×10', '맨몸 스플릿 스쿼트', '데드버그 + 버드독']),
        memberSaid: priv(['"16kg 들어도 허리가 편했어요"', '"불편감 3점이에요"', '"아이 안는 게 훨씬 편해졌어요"', '"다음 달도 마감 주에는 시간 맞추기 어려울 것 같아요"']),
        coaching: pub(['16kg 에서도 등이 일자로 잘 유지됨', '스플릿 스쿼트는 앞발 뒤꿈치로 밀기']),
        homework: pub(['스플릿 스쿼트 맨몸 2×8', '앉아서 하는 스트레칭 3종']),
        exercisesDetected: [ex('케틀벨 데드리프트', 3, 10, 16), ex('스플릿 스쿼트', 2, 8, 0), ex('데드버그', 2, 8, 0)],
      },
      mentions: [men('hinge', '"16kg 들어도 허리가 편했어요"'), men('bodyok', '"16kg 들어도 허리가 편했어요"', { body: '허리', level: 0 }), men('child', '"아이 안는 게 훨씬 편해졌어요"'), men('burden', '"다음 달도 마감 주에는 시간 맞추기 어려울 것 같아요"')],
      aiInsights: [
        ai('good', '중량을 올렸는데도 허리가 편했고 아이 안는 것도 편해졌다고 해, 운동 효과가 일상 동작으로 이어지고 있는 것으로 보입니다.', ['metric', 'ex:케틀벨 데드리프트', 'm:child'], '다음에는 박스 들기 무게를 조금씩 늘려 보시길 권합니다.', true),
      ],
      nextPlan: pub(['일상 동작(박스 들기) 무게 늘리기', '코어 안정 유지']),
      trainerInput: null,
    },

    // ── 최다은 (m4) 바디프로필 ──────────────────────────────
    {
      id: 's401', memberId: 'm4', date: '2026-10-30', time: '12:00', status: 'published',
      recording: { minutes: 55 },
      coach: { talkPct: 71, praise: 3 },
      asked: [ask('protein', '"단백질은 하루에 얼마나 먹어야 해요?"')],
      summary: {
        did: pub(['인바디 측정(체지방률 25.1%)', '힙쓰러스트 40kg', '랫풀다운 30kg']),
        memberSaid: priv(['"2월 20일 촬영 예약했어요"', '"식단은 처음 해 봐요"', '"단백질은 하루에 얼마나 먹어야 해요?"']),
        coaching: pub(['힙쓰러스트 위에서 턱을 당기고 갈비뼈를 내리기', '식단은 한 번에 바꾸지 말고 단계적으로']),
        homework: pub(['단백질 체중 1kg 당 1.6g', '식단 앱 기록 시작']),
      },
      mentions: [men('shoot', '"2월 20일 촬영 예약했어요"')],
      aiInsights: [
        ai('pattern', '촬영 날짜가 확정돼 동기가 높은 시기로 보입니다.', ['m:shoot'], '식단은 한 번에 바꾸기보다 단계적으로 시작하시길 권합니다.'),
      ],
      nextPlan: pub(['하체·둔근 볼륨', '등 운동 자세']),
      trainerInput: {
        exercises: [ex('힙쓰러스트', 4, 12, 40), ex('랫풀다운', 3, 12, 30), ex('케이블 킥백', 3, 15, 10)],
        condition: 8, memo: '', memberMessage: '16주 함께 잘 가 봐요!',
      },
    },
    {
      id: 's402', memberId: 'm4', date: '2026-11-06', time: '12:00', status: 'published',
      recording: { minutes: 53 },
      coach: { talkPct: 69, praise: 2 },
      summary: {
        did: pub(['힙쓰러스트 50kg', '루마니안 데드리프트 30kg', '어시스트 풀업(밴드 굵은 것)']),
        memberSaid: priv(['"탄수화물을 확 줄였더니 어제 좀 어지러웠어요"']),
        coaching: pub(['루마니안 데드리프트 때 무릎을 살짝만 굽히기', '수업 2시간 전에 탄수화물 조금은 꼭 먹기']),
        homework: pub(['수업 전 식사 시간 지키기', '하루 물 2L']),
      },
      mentions: [men('dizzy', '"탄수화물을 확 줄였더니 어제 좀 어지러웠어요"', { body: '어지러움·기운 없음', level: 2 })],
      aiInsights: [
        ai('caution', '탄수화물을 갑자기 줄인 것이 어지러움과 관련 있을 가능성이 있습니다.', ['m:dizzy'], '수업 2시간 전 탄수화물을 조금 먹도록 안내하고, 반복되면 운동을 멈추고 상담을 권해 주세요.'),
      ],
      nextPlan: pub(['힙쓰러스트 중량 늘리기', '어깨 라인 운동 추가']),
      trainerInput: {
        exercises: [ex('힙쓰러스트', 4, 12, 50), ex('루마니안 데드리프트', 3, 10, 30), ex('어시스트 풀업', 3, 6, 0)],
        condition: 6, memo: '식단 급하게 하지 않도록 계속 말하기.', memberMessage: '굶는 식단은 금지예요!',
      },
    },
    {
      id: 's403', memberId: 'm4', date: '2026-11-11', time: '12:00', status: 'published',
      recording: { minutes: 54 },
      coach: { talkPct: 66, praise: 4 },
      asked: [ask('soreness', '"엉덩이 근육통이 이틀 가는데 괜찮나요?"')],
      summary: {
        did: pub(['인바디(체지방률 24.3%)', '불가리안 스플릿 스쿼트 6kg', '숄더 프레스 덤벨 5kg']),
        memberSaid: priv(['"식단 앱 매일 쓰고 있어요"', '"엉덩이 근육통이 이틀 가는데 괜찮나요?"']),
        coaching: pub(['스플릿 스쿼트 때 상체를 살짝 숙이면 엉덩이에 더 자극', '숄더 프레스는 허리를 꺾지 않게']),
        homework: pub(['주 3회 공복 유산소 30분 대신 식후 걷기 30분']),
      },
      mentions: [men('diet', '"식단 앱 매일 쓰고 있어요"')],
      aiInsights: [
        ai('good', '식단 앱 기록을 꾸준히 하는 동안 체지방률이 내려가, 기록 습관이 효과를 내는 것으로 보입니다.', ['metric', 'm:diet'], '공복 유산소보다 식후 걷기로 부담을 줄여 보시길 권합니다.', true),
      ],
      nextPlan: pub(['상체 등 라인', '힙쓰러스트 60kg']),
      trainerInput: {
        exercises: [ex('불가리안 스플릿 스쿼트', 3, 10, 6), ex('덤벨 숄더 프레스', 3, 12, 5), ex('사이드 레터럴 레이즈', 3, 15, 3)],
        condition: 8, memo: '', memberMessage: '숫자로 변화가 보이네요!',
      },
    },
    {
      id: 's404', memberId: 'm4', date: '2026-11-17', time: '12:00', status: 'published',
      recording: { minutes: 56 },
      coach: { talkPct: 65, praise: 3 },
      asked: [ask('eatout', '"주말에 치팅데이를 했는데 괜찮을까요?"')],
      summary: {
        did: pub(['힙쓰러스트 60kg', '시티드 로우 25kg', '어시스트 풀업']),
        memberSaid: priv(['"주말에 치팅데이를 했는데 괜찮을까요?"']),
        coaching: pub(['치팅은 한 끼로만, 다음 날 평소대로', '시티드 로우는 가슴을 열고 당기기']),
        homework: pub(['주 1회 한 끼 자유식 원칙']),
      },
      mentions: [men('diet', '"주말에 치팅데이를 했는데 괜찮을까요?"')],
      aiInsights: [
        ai('pattern', '치팅데이를 걱정하는 모습으로 보아 식단 규칙을 엄격하게 받아들이고 있을 가능성이 있습니다.', ['m:diet'], '주 1회 한 끼 자유식 원칙을 정해 부담을 덜어 주시길 권합니다.'),
      ],
      nextPlan: pub(['하체 고중량', '등 볼륨']),
      trainerInput: {
        exercises: [ex('힙쓰러스트', 4, 10, 60), ex('시티드 로우', 3, 12, 25), ex('어시스트 풀업', 3, 6, 0)],
        condition: 7, memo: '', memberMessage: '한 끼 자유식 원칙 기억해 주세요 🙂',
      },
    },
    {
      id: 's405', memberId: 'm4', date: '2026-11-21', time: '12:00', status: 'published',
      recording: { minutes: 50 },
      coach: { talkPct: 64, praise: 2 },
      promises: [
        pr('p10', 'trainer', '다음 수업 때 식단 다시 상담하기', '"다음 수업 때 식단 다시 같이 봐요"', '2026-11-27', 'done'),
      ],
      summary: {
        did: pub(['인바디(체지방률 23.6%)', '레그프레스 80kg', '케이블 킥백']),
        memberSaid: priv(['"오늘도 아침을 거의 안 먹고 왔어요"', '"힘이 좀 없어요"']),
        coaching: pub(['힘이 없는 날은 세트 수를 줄이고 자세에 집중', '아침에 바나나 하나라도']),
        homework: pub(['수업 날 아침 꼭 먹기']),
      },
      mentions: [men('breakfast', '"오늘도 아침을 거의 안 먹고 왔어요"'), men('dizzy', '"힘이 좀 없어요"', { body: '어지러움·기운 없음', level: 1 })],
      aiInsights: [
        ai('caution', '아침을 거르고 온 날 힘이 없다는 말과 함께 컨디션 점수가 내려가, 감량 속도가 다소 빠를 가능성이 있습니다.', ['m:breakfast', 'm:dizzy', 'cond'], '다음 수업에서 식단 강도를 다시 상담해 보시길 권합니다.'),
      ],
      nextPlan: pub(['식단 강도 점검', '힙쓰러스트 65kg']),
      trainerInput: {
        exercises: [ex('레그프레스', 4, 12, 80), ex('케이블 킥백', 3, 15, 12)],
        condition: 5, memo: '감량 속도 빠름. 다음 수업에서 식단 다시 상담.', memberMessage: '수업 날 아침은 꼭 드시고 오세요!',
      },
    },
    {
      id: 's406', memberId: 'm4', date: '2026-11-27', time: '12:00', status: 'published',
      recording: { minutes: 55 },
      coach: { talkPct: 60, praise: 5 },
      summary: {
        did: pub(['힙쓰러스트 65kg', '랫풀다운 35kg', '어시스트 풀업(밴드 중간)']),
        memberSaid: priv(['"아침 먹고 왔더니 힘이 나요"', '"등이 좀 생겼으면 좋겠어요"']),
        coaching: pub(['랫풀다운 때 가슴을 바 쪽으로 들어 올리기', '풀업 밴드를 한 단계 낮춘 것 잘 버팀']),
        homework: pub(['밴드 풀어파트 매일 3×15']),
      },
      mentions: [men('breakfast', '"아침 먹고 왔더니 힘이 나요"'), men('shoot', '"등이 좀 생겼으면 좋겠어요"')],
      aiInsights: [
        ai('good', '아침을 먹고 온 날 힘이 난다고 해, 수업 전 식사가 수행에 도움이 되는 것으로 보입니다.', ['m:breakfast', 'cond'], '수업 날 아침 식사를 고정 습관으로 만들어 보시면 좋겠습니다.', true),
      ],
      nextPlan: pub(['등 라인 볼륨 늘리기', '포징 준비']),
      trainerInput: {
        exercises: [ex('힙쓰러스트', 4, 10, 65), ex('랫풀다운', 4, 10, 35), ex('어시스트 풀업', 3, 6, 0)],
        condition: 8, memo: '', memberMessage: '오늘 컨디션 최고였어요!',
      },
    },
    {
      id: 's407', memberId: 'm4', date: '2026-12-03', time: '12:00', status: 'published',
      recording: { minutes: 57 },
      coach: { talkPct: 59, praise: 4 },
      promises: [
        pr('p11', 'member', '연말 모임 날짜 공유하기', '연말 모임 날짜 공유', '2026-12-06'),
        pr('p12', 'trainer', '모임 있는 주 식단표 따로 보내 드리기', '"모임 있는 주는 식단표 따로 정리해서 보내 드릴게요"', '2026-12-10'),
      ],
      asked: [ask('eatout', '"연말 모임에서는 뭘 먹어야 할까요?"')],
      summary: {
        did: pub(['인바디(체지방률 22.8%)', '힙쓰러스트 70kg', '덤벨 로우 10kg']),
        memberSaid: priv(['"연말 모임이 5개나 있어요"', '"촬영 의상 고르기 시작했어요"', '"연말 모임에서는 뭘 먹어야 할까요?"']),
        coaching: pub(['힙쓰러스트 70kg 에서도 골반 각도 유지 좋음', '덤벨 로우는 팔꿈치를 엉덩이 쪽으로']),
        homework: pub(['연말 모임 날짜 공유', '밴드 풀어파트 매일']),
      },
      mentions: [men('diet', '"연말 모임이 5개나 있어요"'), men('shoot', '"촬영 의상 고르기 시작했어요"')],
      aiInsights: [
        ai('good', '체지방률이 내려가는 중에도 힙쓰러스트 중량이 늘어, 근력을 지키며 감량하고 있는 것으로 보입니다.', ['metric', 'ex:힙쓰러스트'], '지금 하체 구성을 유지하고 등 라인 운동을 늘려 보시면 좋겠습니다.', true),
        ai('pattern', '연말 모임이 5개 있어 12월 식단 계획이 필요할 것으로 보입니다.', ['m:diet'], '모임 날짜를 받아 모임 전후 식사를 함께 정해 보시길 권합니다.'),
      ],
      nextPlan: pub(['등 라인 집중', '연말 식단 전략']),
      trainerInput: {
        exercises: [ex('힙쓰러스트', 4, 10, 70), ex('덤벨 로우', 3, 12, 10), ex('밴드 풀어파트', 3, 15, 0)],
        condition: 8, memo: '연말 모임 일정 받으면 식단 조정.', memberMessage: 'D-79! 잘 가고 있어요.',
      },
    },
    {
      id: 's408', memberId: 'm4', date: '2026-12-09', time: '12:00', status: 'received',
      recording: { minutes: 54 },
      summary: null,
      mentions: [],
      aiInsights: [],
      nextPlan: pub([]),
      trainerInput: null,
    },

    // ── 정현우 (m5) 체력 증진 ──────────────────────────────
    {
      id: 's501', memberId: 'm5', date: '2026-11-13', time: '20:30', status: 'published',
      recording: { minutes: 52 },
      coach: { talkPct: 73, praise: 2 },
      asked: [ask('cardio', '"유산소는 근력 운동 전에 해요, 후에 해요?"')],
      summary: {
        did: pub(['체력 측정(로잉 500m 2분 58초)', '레그프레스 60kg', '스텝업 30cm']),
        memberSaid: priv(['"다음 달에 친구들이랑 등산 가요"', '"계단 오르면 숨이 너무 차요"', '"유산소는 근력 운동 전에 해요, 후에 해요?"']),
        coaching: pub(['로잉은 팔보다 다리로 밀기', '워밍업은 천천히 10분 이상']),
        homework: pub(['주 3회 30분 빠르게 걷기']),
      },
      mentions: [men('hike', '"계단 오르면 숨이 너무 차요"')],
      aiInsights: [
        ai('pattern', '등산이라는 구체적인 목표가 있어 기록 변화를 자주 보여 주면 동기 유지에 도움이 될 것으로 보입니다.', ['m:hike'], '매달 로잉 500m 기록을 재서 함께 보시길 권합니다.'),
      ],
      nextPlan: pub(['로잉 기술', '하체 근지구력']),
      trainerInput: {
        exercises: [ex('로잉머신 500m', 1, 1, 0), ex('레그프레스', 3, 12, 60), ex('스텝업', 3, 10, 0)],
        condition: 6, memo: '', memberMessage: '등산까지 차근차근 준비해 봐요.',
      },
    },
    {
      id: 's502', memberId: 'm5', date: '2026-11-20', time: '20:30', status: 'published',
      recording: { minutes: 54 },
      coach: { talkPct: 68, praise: 3 },
      asked: [ask('sleep', '"전날 잠을 설치면 강도를 낮춰야 하나요?"')],
      summary: {
        did: pub(['로잉 500m × 3', '레그프레스 70kg', '케틀벨 스윙 8kg']),
        memberSaid: priv(['"처음엔 몸이 무거웠는데 하다 보니 괜찮아요"', '"전날 잠을 설치면 강도를 낮춰야 하나요?"']),
        coaching: pub(['스윙은 허리가 아니라 엉덩이로', '로잉 스트로크 비율 1:2(당기기:돌아오기)']),
        homework: pub(['걷기 주 3회 유지', '계단 이용하기']),
      },
      mentions: [men('warmup', '"처음엔 몸이 무거웠는데 하다 보니 괜찮아요"')],
      aiInsights: [
        ai('pattern', '초반에 몸이 무거웠다가 나아졌다는 말로 보아 워밍업 시간이 부족했을 가능성이 있습니다.', ['m:warmup', 'metric'], '다음 수업은 워밍업을 조금 더 길게 잡아 보시길 권합니다.'),
      ],
      nextPlan: pub(['인터벌 맛보기', '레그프레스 80kg']),
      trainerInput: {
        exercises: [ex('로잉머신 500m', 3, 1, 0), ex('레그프레스', 3, 12, 70), ex('케틀벨 스윙', 3, 12, 8)],
        condition: 7, memo: '', memberMessage: '기록이 벌써 4초 줄었어요!',
      },
    },
    {
      id: 's503', memberId: 'm5', date: '2026-11-28', time: '20:30', status: 'published',
      recording: { minutes: 51 },
      coach: { talkPct: 64, praise: 2 },
      summary: {
        did: pub(['바이크 인터벌 30초/90초 × 5', '레그프레스 80kg', '플랭크 30초']),
        memberSaid: priv(['"인터벌 끝나고 잠깐 어지러웠어요"', '"이제 괜찮아요"']),
        coaching: pub(['인터벌 끝나면 바로 멈추지 말고 천천히 페달 돌리기', '어지러우면 바로 앉아서 쉬기']),
        homework: pub(['걷기 주 3회', '물 자주 마시기']),
      },
      mentions: [men('dizzy', '"인터벌 끝나고 잠깐 어지러웠어요"', { body: '어지러움', level: 2 })],
      aiInsights: [
        ai('caution', '인터벌 직후 바로 멈춘 것이 어지러움과 관련 있을 가능성이 있습니다.', ['m:dizzy'], '인터벌 뒤에는 천천히 페달을 돌리며 마무리하고, 반복되면 운동을 멈추고 상담을 권해 주세요.'),
      ],
      nextPlan: pub(['인터벌 강도 낮추고 휴식 2분', '로잉 기록 재측정']),
      trainerInput: {
        exercises: [ex('바이크 인터벌', 5, 1, 0), ex('레그프레스', 3, 12, 80), ex('플랭크', 3, 30, 0)],
        condition: 6, memo: '어지러움 1회. 다음엔 인터벌 강도 낮춤.', memberMessage: '무리하지 않는 게 제일 빠른 길이에요.',
      },
    },
    {
      id: 's504', memberId: 'm5', date: '2026-12-05', time: '20:30', status: 'trainerDone',
      recording: { minutes: 55 },
      coach: { talkPct: 60, praise: 5 },
      promises: [
        pr('p13', 'trainer', '등산 코스에 맞춰 스텝업 높이 정하기', '"등산 코스 경사 보고 스텝업 높이 맞춰 드릴게요"', '2026-12-09'),
      ],
      summary: {
        did: pub(['로잉 500m 기록 측정(2분 47초)', '레그프레스 90kg', '박스 스텝업 40cm']),
        memberSaid: priv(['"지난 주말에 계단 많은 길을 쉬지 않고 올랐어요"', '"워밍업을 길게 하니 훨씬 낫네요"']),
        coaching: pub(['스텝업 때 무릎이 발끝보다 많이 나가지 않게', '로잉 후반 페이스 유지 좋음']),
        homework: pub(['걷기 주 3회 + 계단 10층', '스트레칭 10분']),
      },
      mentions: [men('hike', '"지난 주말에 계단 많은 길을 쉬지 않고 올랐어요"'), men('warmup', '"워밍업을 길게 하니 훨씬 낫네요"')],
      aiInsights: [
        ai('good', '로잉 기록이 빨라지고 계단을 쉬지 않고 올랐다는 말이 나와, 체력 향상이 생활에서 느껴지는 것으로 보입니다.', ['metric', 'm:hike'], '등산 2주 전이니 스텝업 볼륨을 늘려 보시면 좋겠습니다.', true),
        ai('pattern', '워밍업을 길게 하니 낫다는 말로 보아 지금 워밍업 길이가 잘 맞는 것으로 보입니다.', ['m:warmup'], '워밍업 12분을 기본으로 유지해 보시길 권합니다.'),
      ],
      nextPlan: pub(['등산 대비 스텝업 볼륨', '케틀벨 스윙 12kg']),
      trainerInput: {
        exercises: [ex('로잉머신 500m', 1, 1, 0), ex('레그프레스', 3, 12, 90), ex('박스 스텝업', 3, 10, 0)],
        condition: 8, memo: '등산 2주 전. 하체 근지구력 위주로.', memberMessage: '11초 단축! 등산 준비 잘 되고 있어요.',
      },
    },
  ];

  // 다가오는 수업 일정 (녹음 전)
  const schedule = [
    { memberId: 'm1', date: '2026-12-09', time: '19:00' },
    { memberId: 'm5', date: '2026-12-09', time: '20:30' },
    { memberId: 'm2', date: '2026-12-11', time: '07:00' },
    { memberId: 'm4', date: '2026-12-11', time: '12:00' },
    { memberId: 'm3', date: '2026-12-14', time: '10:30' },
  ];

  // 자주 나오는 질문 사전 (수업별 asked[].key 가 가리킴). idea = 콘텐츠 소재 메모(인스타 등)
  const faq = {
    eatout: { q: '외식·회식·치팅, 해도 괜찮을까요?', idea: '릴스 소재: 회식 메뉴 고르는 3가지 원칙 — 첫 접시 순서, 자유식 한 끼 규칙' },
    sleep: { q: '잠을 못 잔 날도 운동해도 되나요?', idea: '카드뉴스 소재: 잠 못 잔 날 운동 강도 정하는 법' },
    soreness: { q: '근육통이 있을 때 운동해도 되나요?', idea: '릴스 소재: 근육통 있을 때 해도 되는 운동과 쉬어야 하는 신호' },
    protein: { q: '단백질은 얼마나, 어떻게 먹어야 하나요?', idea: '카드뉴스 소재: 체중으로 단백질 양 계산하는 법' },
    cardio: { q: '유산소는 언제 하는 게 좋나요?', idea: '릴스 소재: 근력 운동 전? 후? 유산소 순서 정리' },
  };

  window.PT_DATA = {
    meta: {
      isSample: true,
      today: '2026-12-09',
      // 프로토타입은 이 시각을 '지금'으로 간주합니다.
      now: '2026-12-09T14:00',
    },
    trainer,
    members,
    sessions,
    schedule,
    faq,
  };
})();
