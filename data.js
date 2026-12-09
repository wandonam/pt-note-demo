/*
 * PT_NOTE 프로토타입 — 가상(샘플) 데이터
 * 모든 인물·수업·수치는 지어낸 것입니다. 실제 회원 정보를 이 파일에 넣지 마세요.
 *
 * 공개 범위 규칙
 *  - 요약의 각 블록과 인사이트 항목은 visibleToMember 필드를 가집니다.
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
  // kind: pattern(반복 패턴) | caution(주의) | plateau(정체) | good(좋은 신호)
  const ins = (kind, text, visibleToMember = false) => ({ kind, text, visibleToMember });
  const ex = (name, sets, reps, weight) => ({ name, sets, reps, weight });

  const trainer = {
    id: 't1',
    name: '강태민',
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
      insights: [
        ins('pattern', '주말 다음 월요일 수업에서 "주말에 외식했다"는 말이 4번 중 3번 나왔습니다. 금요일 수업에서 주말 식사 계획을 미리 함께 정해 보시면 좋겠습니다.'),
        ins('caution', '오른쪽 무릎이 안쪽으로 모이는 자세가 런지·스쿼트에서 반복해서 언급됐습니다. 무게를 올리기 전에 밴드 스쿼트로 감각을 먼저 잡는 편이 안전합니다.'),
        ins('good', '6주 동안 체중이 2.4kg 줄었고, 고블릿 스쿼트 중량은 8kg → 14kg 으로 늘었습니다.', true),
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
          { date: '2026-12-09', value: 72.5 },
        ],
      },
      insights: [
        ins('plateau', '벤치프레스가 3주째 72.5kg(5회)에서 멈춰 있습니다. 마지막 두 반복에서 바가 왼쪽으로 기우는 언급이 반복됩니다.'),
        ins('pattern', '"잠을 5시간밖에 못 잤다"는 말이 최근 4회 중 3회 나왔습니다. 수면이 부족한 날 상체 기록이 정체되는 흐름입니다.'),
        ins('caution', '왼쪽 어깨 앞쪽이 뻐근하다는 언급이 2회 있었습니다. 통증이 계속되면 중량을 낮추고 전문가 상담을 권해 주세요.'),
        ins('good', '골격근량이 6주 동안 0.7kg 늘었습니다.', true),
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
      insights: [
        ins('pattern', '회사 마감 주간(매월 말)에 불편감 점수가 1점씩 올라갑니다. 마감 주에는 강도를 낮추고 이완 비중을 늘려 보세요.'),
        ins('caution', '"다리 뒤쪽이 저릿하다"는 표현이 11/16 에 한 번 나왔습니다. 다시 나오면 운동을 멈추고 의료진 상담을 권해 주세요. (AI 는 진단하지 않습니다)'),
        ins('good', '힙힌지 동작에서 허리가 말리지 않고 엉덩이로 미는 감각을 스스로 설명하기 시작했습니다.', true),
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
      insights: [
        ins('pattern', '탄수화물을 많이 줄인 다음 날 수업에서 "어지럽다", "힘이 없다"는 말이 2번 나왔습니다. 수업 전 식사 시간을 함께 정해 두시면 좋겠습니다.'),
        ins('caution', '체중 감량 속도가 주 0.7kg 으로 빠른 편입니다. 근력 기록이 떨어지기 시작하면 식단 강도를 조절해 주세요.'),
        ins('good', '힙쓰러스트가 5주 만에 40kg → 70kg 으로 늘었습니다.', true),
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
      insights: [
        ins('pattern', '수업 초반 10분은 "몸이 무겁다"고 하다가 워밍업 뒤 컨디션이 좋아지는 흐름이 매번 보입니다. 워밍업을 12분으로 늘려 보세요.'),
        ins('caution', '고강도 인터벌 직후 어지럽다는 말이 1회 있었습니다. 인터벌 사이 휴식을 넉넉히 두고, 반복되면 운동을 멈추고 상담을 권해 주세요.'),
        ins('good', '로잉 500m 기록이 3주 만에 11초 빨라졌습니다.', true),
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
      summary: {
        did: pub(['인바디 측정과 목표 설정', '맨몸 스쿼트·푸시업 무릎 대고 기본 자세', '트레드밀 경사 걷기 15분']),
        memberSaid: priv(['"예전에 무릎이 아파서 운동을 그만둔 적이 있어요"', '"저녁 약속이 일주일에 두세 번 있어요"']),
        coaching: pub(['스쿼트할 때 무릎은 두 번째 발가락 방향으로', '숨을 참지 말고 내려갈 때 들이마시기']),
        homework: pub(['하루 7,000보 걷기', '식단 사진 3일 기록해서 보내기']),
      },
      insights: [ins('caution', '과거 무릎 불편 이력 언급 — 하체 운동 시 무릎 정렬을 계속 관찰하세요.')],
      nextPlan: pub(['고블릿 스쿼트 8kg 입문', '랫풀다운 자세 익히기']),
      trainerInput: {
        exercises: [ex('맨몸 스쿼트', 3, 15, 0), ex('무릎 푸시업', 3, 8, 0), ex('트레드밀 경사 걷기', 1, 15, 0)],
        condition: 7, memo: '무릎 이력 있음. 처음이라 긴장 많이 함.', memberMessage: '첫 수업 고생 많으셨어요! 걷기 숙제부터 가볍게 시작해 봐요.',
      },
    },
    {
      id: 's102', memberId: 'm1', date: '2026-11-03', time: '19:00', status: 'published',
      recording: { minutes: 50 },
      summary: {
        did: pub(['고블릿 스쿼트 8kg', '랫풀다운 25kg', '플랭크 30초 × 3']),
        memberSaid: priv(['"주말에 친구들이랑 고기를 많이 먹었어요"', '"걷기는 매일 했어요"']),
        coaching: pub(['랫풀다운은 팔이 아니라 팔꿈치를 옆구리로 내린다는 느낌', '플랭크 때 엉덩이가 처지지 않게 배에 힘']),
        homework: pub(['하루 7,000보 유지', '저녁 탄수화물 반 공기로']),
      },
      insights: [ins('pattern', '주말 외식 언급 1회차.')],
      nextPlan: pub(['서킷 형태로 심박 올리기', '고블릿 스쿼트 10kg 시도']),
      trainerInput: {
        exercises: [ex('고블릿 스쿼트', 3, 12, 8), ex('랫풀다운', 3, 12, 25), ex('플랭크', 3, 30, 0)],
        condition: 7, memo: '식단 기록 성실.', memberMessage: '걷기 숙제 잘하셨어요 👍',
      },
    },
    {
      id: 's103', memberId: 'm1', date: '2026-11-10', time: '19:00', status: 'published',
      recording: { minutes: 55 },
      summary: {
        did: pub(['고블릿 스쿼트 10kg', '덤벨 로우 6kg', '서킷 3종 × 3라운드(케틀벨 스윙·박스 스텝업·마운틴 클라이머)']),
        memberSaid: priv(['"주말에 또 외식했어요…"', '"서킷 하니까 땀이 진짜 많이 나요"']),
        coaching: pub(['케틀벨 스윙은 팔로 들지 말고 엉덩이로 튕기기', '스텝업은 올라간 다리 뒤꿈치로 밀기']),
        homework: pub(['주 2회 30분 인터벌 걷기', '물 하루 1.5L']),
      },
      insights: [ins('pattern', '주말 외식 언급 2회차 — 월요일 수업마다 반복.')],
      nextPlan: pub(['런지 자세 익히기', '서킷 라운드 늘리기']),
      trainerInput: {
        exercises: [ex('고블릿 스쿼트', 3, 12, 10), ex('덤벨 로우', 3, 12, 6), ex('케틀벨 스윙', 3, 15, 8), ex('박스 스텝업', 3, 10, 0)],
        condition: 8, memo: '', memberMessage: '서킷 체력이 확실히 좋아지고 있어요.',
      },
    },
    {
      id: 's104', memberId: 'm1', date: '2026-11-14', time: '19:00', status: 'published',
      recording: { minutes: 48 },
      summary: {
        did: pub(['리버스 런지 맨몸', '고블릿 스쿼트 10kg', '시티드 로우 20kg']),
        memberSaid: priv(['"런지할 때 오른쪽 무릎이 좀 불안해요"']),
        coaching: pub(['런지 때 오른쪽 무릎이 안으로 모이지 않게 — 거울 보며 천천히', '시티드 로우는 어깨를 귀에서 멀리']),
        homework: pub(['밴드 사이드 스텝 2세트 × 15', '주말 식사 중 한 끼는 단백질 위주로']),
      },
      insights: [ins('caution', '오른쪽 무릎 안쪽 모임(밸거스) 관찰 — 하중 늘리기 전에 교정 우선.')],
      nextPlan: pub(['밴드로 무릎 정렬 연습', '고블릿 스쿼트 12kg']),
      trainerInput: {
        exercises: [ex('리버스 런지', 3, 10, 0), ex('고블릿 스쿼트', 3, 12, 10), ex('시티드 로우', 3, 12, 20)],
        condition: 6, memo: '오른쪽 무릎 계속 관찰. 런지 무게 아직 X.', memberMessage: '무릎 방향만 신경 쓰면 금방 좋아져요.',
      },
    },
    {
      id: 's105', memberId: 'm1', date: '2026-11-19', time: '19:00', status: 'published',
      recording: { minutes: 53 },
      summary: {
        did: pub(['미니밴드 스쿼트', '고블릿 스쿼트 12kg', '랫풀다운 30kg', '로잉머신 10분']),
        memberSaid: priv(['"밴드 하니까 무릎이 덜 흔들려요"', '"요즘 계단 올라갈 때 덜 힘들어요"']),
        coaching: pub(['밴드를 바깥으로 밀어내는 힘을 유지한 채 앉기', '로잉은 다리 → 몸통 → 팔 순서']),
        homework: pub(['밴드 사이드 스텝 매일', '하루 8,000보']),
      },
      insights: [ins('good', '계단 오를 때 숨이 덜 찬다고 스스로 말함 — 목표 문장과 연결됨.', true)],
      nextPlan: pub(['서킷 4종으로 늘리기', '플랭크 45초']),
      trainerInput: {
        exercises: [ex('미니밴드 스쿼트', 2, 15, 0), ex('고블릿 스쿼트', 3, 12, 12), ex('랫풀다운', 3, 12, 30), ex('로잉머신', 1, 10, 0)],
        condition: 8, memo: '', memberMessage: '계단 이야기 정말 반가웠어요!',
      },
    },
    {
      id: 's106', memberId: 'm1', date: '2026-11-24', time: '19:00', status: 'published',
      recording: { minutes: 51 },
      summary: {
        did: pub(['서킷 4종 × 3라운드', '고블릿 스쿼트 12kg', '플랭크 45초 × 3']),
        memberSaid: priv(['"주말에 회식이 두 번이나 있었어요"', '"체중이 1kg 줄었어요!"']),
        coaching: pub(['라운드 사이 휴식 1분 지키기', '마운틴 클라이머 때 엉덩이 높이 일정하게']),
        homework: pub(['회식 때 첫 접시는 채소·단백질부터', '인터벌 걷기 주 2회']),
      },
      insights: [ins('pattern', '주말 외식 언급 3회차.')],
      nextPlan: pub(['고블릿 스쿼트 14kg', '힙힌지 동작 배우기']),
      trainerInput: {
        exercises: [ex('케틀벨 스윙', 3, 15, 8), ex('박스 스텝업', 3, 12, 0), ex('마운틴 클라이머', 3, 20, 0), ex('고블릿 스쿼트', 3, 12, 12)],
        condition: 7, memo: '', memberMessage: '1kg 감량 축하드려요 🎉',
      },
    },
    {
      id: 's107', memberId: 'm1', date: '2026-12-01', time: '19:00', status: 'published',
      recording: { minutes: 54 },
      summary: {
        did: pub(['고블릿 스쿼트 14kg', '케틀벨 루마니안 데드리프트 12kg', '랫풀다운 30kg']),
        memberSaid: priv(['"14kg 생각보다 할 만해요"', '"연말 모임이 걱정이에요"']),
        coaching: pub(['루마니안 데드리프트는 엉덩이를 뒤로 보내고 등은 일자로', '내려갈 때 3초 천천히']),
        homework: pub(['힙힌지 연습(벽에 엉덩이 닿기) 하루 20회', '연말 모임 날짜 정리해서 알려 주기']),
      },
      insights: [ins('good', '고블릿 스쿼트 14kg 달성.', true)],
      nextPlan: pub(['무릎 정렬 재점검', '서킷 강도 유지']),
      trainerInput: {
        exercises: [ex('고블릿 스쿼트', 3, 12, 14), ex('케틀벨 루마니안 데드리프트', 3, 10, 12), ex('랫풀다운', 3, 12, 30)],
        condition: 8, memo: '연말 일정 받으면 12월 계획 조정.', memberMessage: '힙힌지 숙제만 꾸준히 해 주세요!',
      },
    },
    {
      id: 's108', memberId: 'm1', date: '2026-12-04', time: '19:00', status: 'published',
      recording: { minutes: 50 },
      summary: {
        did: pub(['미니밴드 스쿼트 + 고블릿 스쿼트 14kg', '덤벨 벤치프레스 6kg', '인터벌 걷기 15분']),
        memberSaid: priv(['"오른쪽 무릎이 다시 살짝 모이는 느낌이에요"', '"이번 주 식단 기록 다 했어요"']),
        coaching: pub(['무게를 올리기 전에 밴드로 감각 먼저', '벤치프레스는 날개뼈를 모으고 시작']),
        homework: pub(['밴드 사이드 스텝 매일 2세트', '하루 8,000보', '주말 식사 계획 미리 정하기']),
      },
      insights: [ins('caution', '오른쪽 무릎 모임 재언급 — 14kg 에서 당분간 유지 권장.')],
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
      summary: {
        did: pub(['벤치프레스 67.5kg 5×5', '덤벨 플라이 12kg', '케이블 푸시다운']),
        memberSaid: priv(['"단백질 하루 120g 맞추고 있어요"']),
        coaching: pub(['벤치 내릴 때 명치 쪽으로, 팔꿈치 각도 45도', '발로 바닥을 밀어 몸 전체를 고정']),
        homework: pub(['단백질 하루 130g', '수면 7시간 목표']),
      },
      insights: [ins('good', '벤치 67.5kg 5×5 깔끔하게 완료.', true)],
      nextPlan: pub(['벤치 70kg 시도', '하체 볼륨']),
      trainerInput: {
        exercises: [ex('벤치프레스', 5, 5, 67.5), ex('덤벨 플라이', 3, 12, 12), ex('케이블 푸시다운', 3, 15, 20)],
        condition: 8, memo: '', memberMessage: '다음 주 70kg 가 봅시다.',
      },
    },
    {
      id: 's202', memberId: 'm2', date: '2026-11-04', time: '07:00', status: 'published',
      recording: { minutes: 57 },
      summary: {
        did: pub(['백스쿼트 100kg 5×5', '벤치프레스 70kg 5×5', '레그 컬']),
        memberSaid: priv(['"스쿼트 마지막 세트에 허리가 좀 말렸던 것 같아요"']),
        coaching: pub(['스쿼트 바닥에서 숨을 꽉 채우고 버티기(브레이싱)', '벤치 70kg 바 경로 안정적']),
        homework: pub(['고관절 스트레칭 매일 5분']),
      },
      insights: [ins('good', '벤치 70kg 5×5 성공.', true)],
      nextPlan: pub(['벤치 70kg 유지하며 반복 수 늘리기', '데드리프트']),
      trainerInput: {
        exercises: [ex('백스쿼트', 5, 5, 100), ex('벤치프레스', 5, 5, 70), ex('레그 컬', 3, 12, 35)],
        condition: 8, memo: '스쿼트 마지막 세트 허리 말림 — 다음엔 95kg.', memberMessage: '벤치 70kg 축하해요 💪',
      },
    },
    {
      id: 's203', memberId: 'm2', date: '2026-11-11', time: '07:00', status: 'published',
      recording: { minutes: 55 },
      summary: {
        did: pub(['데드리프트 110kg 3×5', '벤치프레스 70kg 4×6', '풀업 맨몸 4×6']),
        memberSaid: priv(['"어제 야근해서 5시간 잤어요"', '"왼쪽 어깨 앞쪽이 좀 뻐근해요"']),
        coaching: pub(['데드리프트 시작할 때 바를 정강이에 붙이기', '풀업은 반동 없이 가슴을 바에 가까이']),
        homework: pub(['페이스풀 밴드 15회 × 3 매일', '수면 7시간']),
      },
      insights: [ins('caution', '왼쪽 어깨 앞쪽 뻐근함 첫 언급.'), ins('pattern', '수면 부족 언급 1회차.')],
      nextPlan: pub(['어깨 상태 보며 벤치 중량 결정', '등 운동 볼륨']),
      trainerInput: {
        exercises: [ex('데드리프트', 3, 5, 110), ex('벤치프레스', 4, 6, 70), ex('풀업', 4, 6, 0)],
        condition: 6, memo: '어깨 체크. 수면 이야기 계속 나옴.', memberMessage: '오늘은 잠 좀 꼭 챙기세요!',
      },
    },
    {
      id: 's204', memberId: 'm2', date: '2026-11-18', time: '07:00', status: 'published',
      recording: { minutes: 59 },
      summary: {
        did: pub(['벤치프레스 72.5kg 5×5', '인클라인 덤벨 프레스 24kg', '사이드 레터럴 레이즈']),
        memberSaid: priv(['"어깨는 괜찮아졌어요"', '"72.5 마지막 두 개가 진짜 힘들었어요"']),
        coaching: pub(['마지막 반복에서 바가 왼쪽으로 기움 — 왼손 그립 위치 확인', '인클라인은 어깨를 내리고 시작']),
        homework: pub(['페이스풀 매일', '단백질 130g 유지']),
      },
      insights: [ins('pattern', '고중량 마지막 반복에서 바가 왼쪽으로 기우는 현상 첫 관찰.')],
      nextPlan: pub(['벤치 72.5kg 유지', '좌우 균형 보조 운동']),
      trainerInput: {
        exercises: [ex('벤치프레스', 5, 5, 72.5), ex('인클라인 덤벨 프레스', 3, 10, 24), ex('사이드 레터럴 레이즈', 3, 15, 7)],
        condition: 8, memo: '', memberMessage: '72.5kg 진입! 좌우 균형만 잡으면 됩니다.',
      },
    },
    {
      id: 's205', memberId: 'm2', date: '2026-11-25', time: '07:00', status: 'published',
      recording: { minutes: 56 },
      summary: {
        did: pub(['백스쿼트 105kg 5×5', '벤치프레스 72.5kg 4×5', '바벨 로우 60kg']),
        memberSaid: priv(['"요즘 계속 5시간 자요"', '"벤치가 안 늘어서 답답해요"']),
        coaching: pub(['스쿼트 105kg 깊이 좋음', '바벨 로우는 상체 각도를 고정하고 당기기']),
        homework: pub(['자기 전 휴대폰 30분 줄이기', '페이스풀 매일']),
      },
      insights: [ins('plateau', '벤치 72.5kg 2주째 정체.'), ins('pattern', '수면 부족 언급 2회차.')],
      nextPlan: pub(['덤벨 벤치로 좌우 균형', '벤치 볼륨 조절']),
      trainerInput: {
        exercises: [ex('백스쿼트', 5, 5, 105), ex('벤치프레스', 4, 5, 72.5), ex('바벨 로우', 4, 8, 60)],
        condition: 6, memo: '수면 문제 반복 — 정체 원인 중 하나로 보임.', memberMessage: '정체는 지나가는 구간이에요. 잠부터 챙겨요.',
      },
    },
    {
      id: 's206', memberId: 'm2', date: '2026-12-02', time: '07:00', status: 'published',
      recording: { minutes: 58 },
      summary: {
        did: pub(['벤치프레스 72.5kg 5×5', '덤벨 벤치 28kg', '딥스 맨몸']),
        memberSaid: priv(['"어깨 앞쪽이 또 조금 뻐근해요"', '"재등록은 다음 주에 이야기해요"']),
        coaching: pub(['딥스는 어깨가 불편하면 깊이를 줄이기', '덤벨 벤치에서 왼팔이 늦게 올라오는지 확인']),
        homework: pub(['페이스풀·외회전 매일', '수면 기록 앱으로 일주일 기록']),
      },
      insights: [ins('plateau', '벤치 72.5kg 3주째 정체.'), ins('caution', '왼쪽 어깨 뻐근함 2회차 언급.')],
      nextPlan: pub(['볼륨 주간(67.5kg 5×5)', '어깨 보강 운동']),
      trainerInput: {
        exercises: [ex('벤치프레스', 5, 5, 72.5), ex('덤벨 벤치프레스', 3, 10, 28), ex('딥스', 3, 8, 0)],
        condition: 7, memo: '재등록 상담 다음 주. 30회 패키지 제안 예정.', memberMessage: '수면 기록 꼭 보여 주세요!',
      },
    },
    {
      id: 's207', memberId: 'm2', date: '2026-12-09', time: '07:00', status: 'summarized',
      recording: { minutes: 57 },
      summary: {
        did: pub(['인바디 측정(골격근량 37.1kg)', '벤치프레스 67.5kg 5×5 볼륨', '페이스풀·외회전 밴드']),
        memberSaid: priv(['"이번 주는 6시간 넘게 잤어요"', '"어깨는 오늘 괜찮아요"', '"재등록하면 하체도 더 하고 싶어요"']),
        coaching: pub(['볼륨 주간이라 무게보다 속도와 바 경로에 집중', '외회전은 팔꿈치를 옆구리에 붙이고']),
        homework: pub(['수면 6시간 이상 유지', '페이스풀 매일']),
        exercisesDetected: [ex('벤치프레스', 5, 5, 67.5), ex('페이스풀', 3, 15, 15), ex('밴드 외회전', 3, 15, 0)],
      },
      insights: [ins('good', '수면 시간이 늘었다는 첫 언급 — 다음 강도 주간 기록 기대.'), ins('pattern', '재등록 의사 + 하체 볼륨 희망 언급.')],
      nextPlan: pub(['어깨 상태 좋으면 벤치 75kg 3회 시도', '하체 볼륨 늘리기']),
      trainerInput: null,
    },

    // ── 이서연 (m3) 재활/허리 통증 ──────────────────────────────
    {
      id: 's301', memberId: 'm3', date: '2026-11-02', time: '10:30', status: 'published',
      recording: { minutes: 50 },
      summary: {
        did: pub(['생활 습관 상담', '호흡 연습(누워서 복식호흡)', '골반 기울이기·고양이-소 자세']),
        memberSaid: priv(['"하루 9시간 넘게 앉아 있어요"', '"아이를 안아 올릴 때 허리가 뻐근해요"', '"불편감은 10점 중 6점 정도예요"']),
        coaching: pub(['숨을 내쉴 때 배가 등 쪽으로 납작해지는 느낌', '움직일 때 통증이 커지면 바로 멈추기']),
        homework: pub(['1시간마다 일어나서 2분 걷기', '복식호흡 하루 5분']),
      },
      insights: [ins('caution', '장시간 앉은 자세가 주된 생활 패턴 — 운동보다 생활 루틴 조정이 먼저.')],
      nextPlan: pub(['데드버그 입문', '힙힌지 맨몸 연습']),
      trainerInput: {
        exercises: [ex('복식호흡', 3, 10, 0), ex('고양이-소 자세', 2, 10, 0), ex('골반 기울이기', 2, 12, 0)],
        condition: 6, memo: '첫 상담. 무리하지 않기.', memberMessage: '알람 맞춰 두고 1시간마다 꼭 일어나 보세요.',
      },
    },
    {
      id: 's302', memberId: 'm3', date: '2026-11-09', time: '10:30', status: 'published',
      recording: { minutes: 52 },
      summary: {
        did: pub(['데드버그 3×8', '맨몸 힙힌지(막대 대고)', '케틀벨 데드리프트 8kg']),
        memberSaid: priv(['"일어나서 걷는 거 하루 다섯 번은 했어요"', '"불편감 5점이에요"']),
        coaching: pub(['막대가 머리·등·엉덩이에 닿은 채로 숙이기', '데드버그는 허리가 바닥에서 뜨지 않게']),
        homework: pub(['데드버그 매일 2세트', '1시간마다 일어나기 유지']),
      },
      insights: [ins('good', '숙제 실천도 높음.', true)],
      nextPlan: pub(['버드독 추가', '힙힌지 반복']),
      trainerInput: {
        exercises: [ex('데드버그', 3, 8, 0), ex('막대 힙힌지', 3, 10, 0), ex('케틀벨 데드리프트', 3, 10, 8)],
        condition: 7, memo: '', memberMessage: '숙제 정말 잘하고 계세요!',
      },
    },
    {
      id: 's303', memberId: 'm3', date: '2026-11-16', time: '10:30', status: 'published',
      recording: { minutes: 49 },
      summary: {
        did: pub(['버드독 3×8', '글루트 브릿지 3×12', '케틀벨 데드리프트 8kg']),
        memberSaid: priv(['"주말에 오래 운전하고 나서 다리 뒤쪽이 저릿했어요"', '"지금은 괜찮아요"']),
        coaching: pub(['브릿지 때 허리가 아니라 엉덩이로 들어 올리기', '저릿함이 다시 느껴지면 운동을 멈추고 알려 주기']),
        homework: pub(['글루트 브릿지 매일 2세트', '장거리 운전 시 1시간마다 쉬기']),
      },
      insights: [ins('caution', '"다리 뒤쪽 저릿함" 언급 — 반복되면 의료진 상담 권유 필요. 오늘은 강도 낮춤.')],
      nextPlan: pub(['상태 확인 후 강도 결정', '코어 안정 운동 중심']),
      trainerInput: {
        exercises: [ex('버드독', 3, 8, 0), ex('글루트 브릿지', 3, 12, 0), ex('케틀벨 데드리프트', 2, 10, 8)],
        condition: 5, memo: '저릿함 언급. 다음 수업 시작 전 꼭 다시 확인.', memberMessage: '불편한 느낌이 다시 들면 꼭 말씀해 주세요.',
      },
    },
    {
      id: 's304', memberId: 'm3', date: '2026-11-23', time: '10:30', status: 'published',
      recording: { minutes: 51 },
      summary: {
        did: pub(['케틀벨 데드리프트 12kg', '사이드 플랭크 무릎 대고 20초', '버드독']),
        memberSaid: priv(['"이번 주는 저린 느낌 없었어요"', '"엉덩이로 민다는 게 뭔지 알 것 같아요"', '"불편감 4점"']),
        coaching: pub(['데드리프트 올라올 때 엉덩이를 앞으로 밀며 마무리', '사이드 플랭크는 몸통을 일자로']),
        homework: pub(['데드버그·브릿지 번갈아 매일', '아이 안을 때 무릎 굽혀 엉덩이로 일어나기']),
      },
      insights: [ins('good', '힙힌지 감각을 스스로 설명 — 패턴 학습 진행 중.', true)],
      nextPlan: pub(['일상 동작 연습(박스 들기)', '중량 유지']),
      trainerInput: {
        exercises: [ex('케틀벨 데드리프트', 3, 10, 12), ex('사이드 플랭크(무릎)', 3, 20, 0), ex('버드독', 3, 8, 0)],
        condition: 7, memo: '', memberMessage: '엉덩이로 민다는 감각, 바로 그거예요!',
      },
    },
    {
      id: 's305', memberId: 'm3', date: '2026-11-30', time: '10:30', status: 'published',
      recording: { minutes: 48 },
      summary: {
        did: pub(['박스 들어 옮기기 연습 5kg', '케틀벨 데드리프트 12kg', '폼롤러 이완']),
        memberSaid: priv(['"이번 주 회사 마감이라 계속 앉아 있었어요"', '"불편감 4점, 지난주보다 조금 뻐근해요"']),
        coaching: pub(['물건은 몸에 붙여서 들기', '마감 주에는 숙제를 반으로 줄여도 괜찮아요']),
        homework: pub(['앉아서 하는 스트레칭 3종', '1시간마다 일어나기']),
      },
      insights: [ins('pattern', '월말 마감 주간에 뻐근함 증가 — 다음 달 마감 주는 미리 강도 조절.')],
      nextPlan: pub(['케틀벨 16kg 시도', '스플릿 스쿼트 맨몸']),
      trainerInput: {
        exercises: [ex('박스 들기', 3, 8, 5), ex('케틀벨 데드리프트', 3, 10, 12), ex('폼롤러 이완', 1, 10, 0)],
        condition: 6, memo: '마감 주간 패턴 기록.', memberMessage: '바쁜 주에도 와 주셔서 감사해요.',
      },
    },
    {
      id: 's306', memberId: 'm3', date: '2026-12-09', time: '10:30', status: 'summarized',
      recording: { minutes: 53 },
      summary: {
        did: pub(['케틀벨 데드리프트 16kg 3×10', '맨몸 스플릿 스쿼트', '데드버그 + 버드독']),
        memberSaid: priv(['"16kg 들어도 허리가 편했어요"', '"불편감 3점이에요"', '"아이 안는 게 훨씬 편해졌어요"']),
        coaching: pub(['16kg 에서도 등이 일자로 잘 유지됨', '스플릿 스쿼트는 앞발 뒤꿈치로 밀기']),
        homework: pub(['스플릿 스쿼트 맨몸 2×8', '앉아서 하는 스트레칭 3종']),
        exercisesDetected: [ex('케틀벨 데드리프트', 3, 10, 16), ex('스플릿 스쿼트', 2, 8, 0), ex('데드버그', 2, 8, 0)],
      },
      insights: [ins('good', '불편감 점수 6 → 3, 일상 동작 개선 언급.', true)],
      nextPlan: pub(['일상 동작(박스 들기) 무게 늘리기', '코어 안정 유지']),
      trainerInput: null,
    },

    // ── 최다은 (m4) 바디프로필 ──────────────────────────────
    {
      id: 's401', memberId: 'm4', date: '2026-10-30', time: '12:00', status: 'published',
      recording: { minutes: 55 },
      summary: {
        did: pub(['인바디 측정(체지방률 25.1%)', '힙쓰러스트 40kg', '랫풀다운 30kg']),
        memberSaid: priv(['"2월 20일 촬영 예약했어요"', '"식단은 처음 해 봐요"']),
        coaching: pub(['힙쓰러스트 위에서 턱을 당기고 갈비뼈를 내리기', '식단은 한 번에 바꾸지 말고 단계적으로']),
        homework: pub(['단백질 체중 1kg 당 1.6g', '식단 앱 기록 시작']),
      },
      insights: [ins('pattern', '촬영 날짜가 확정돼 동기 높음.')],
      nextPlan: pub(['하체·둔근 볼륨', '등 운동 자세']),
      trainerInput: {
        exercises: [ex('힙쓰러스트', 4, 12, 40), ex('랫풀다운', 3, 12, 30), ex('케이블 킥백', 3, 15, 10)],
        condition: 8, memo: '', memberMessage: '16주 함께 잘 가 봐요!',
      },
    },
    {
      id: 's402', memberId: 'm4', date: '2026-11-06', time: '12:00', status: 'published',
      recording: { minutes: 53 },
      summary: {
        did: pub(['힙쓰러스트 50kg', '루마니안 데드리프트 30kg', '어시스트 풀업(밴드 굵은 것)']),
        memberSaid: priv(['"탄수화물을 확 줄였더니 어제 좀 어지러웠어요"']),
        coaching: pub(['루마니안 데드리프트 때 무릎을 살짝만 굽히기', '수업 2시간 전에 탄수화물 조금은 꼭 먹기']),
        homework: pub(['수업 전 식사 시간 지키기', '하루 물 2L']),
      },
      insights: [ins('caution', '탄수화물 급감 후 어지러움 언급 1회차.')],
      nextPlan: pub(['힙쓰러스트 중량 늘리기', '어깨 라인 운동 추가']),
      trainerInput: {
        exercises: [ex('힙쓰러스트', 4, 12, 50), ex('루마니안 데드리프트', 3, 10, 30), ex('어시스트 풀업', 3, 6, 0)],
        condition: 6, memo: '식단 급하게 하지 않도록 계속 말하기.', memberMessage: '굶는 식단은 금지예요!',
      },
    },
    {
      id: 's403', memberId: 'm4', date: '2026-11-11', time: '12:00', status: 'published',
      recording: { minutes: 54 },
      summary: {
        did: pub(['인바디(체지방률 24.3%)', '불가리안 스플릿 스쿼트 6kg', '숄더 프레스 덤벨 5kg']),
        memberSaid: priv(['"식단 앱 매일 쓰고 있어요"']),
        coaching: pub(['스플릿 스쿼트 때 상체를 살짝 숙이면 엉덩이에 더 자극', '숄더 프레스는 허리를 꺾지 않게']),
        homework: pub(['주 3회 공복 유산소 30분 대신 식후 걷기 30분']),
      },
      insights: [ins('good', '2주 만에 체지방률 0.8%p 감소.', true)],
      nextPlan: pub(['상체 등 라인', '힙쓰러스트 60kg']),
      trainerInput: {
        exercises: [ex('불가리안 스플릿 스쿼트', 3, 10, 6), ex('덤벨 숄더 프레스', 3, 12, 5), ex('사이드 레터럴 레이즈', 3, 15, 3)],
        condition: 8, memo: '', memberMessage: '숫자로 변화가 보이네요!',
      },
    },
    {
      id: 's404', memberId: 'm4', date: '2026-11-17', time: '12:00', status: 'published',
      recording: { minutes: 56 },
      summary: {
        did: pub(['힙쓰러스트 60kg', '시티드 로우 25kg', '어시스트 풀업']),
        memberSaid: priv(['"주말에 치팅데이를 했는데 괜찮을까요?"']),
        coaching: pub(['치팅은 한 끼로만, 다음 날 평소대로', '시티드 로우는 가슴을 열고 당기기']),
        homework: pub(['주 1회 한 끼 자유식 원칙']),
      },
      insights: [],
      nextPlan: pub(['하체 고중량', '등 볼륨']),
      trainerInput: {
        exercises: [ex('힙쓰러스트', 4, 10, 60), ex('시티드 로우', 3, 12, 25), ex('어시스트 풀업', 3, 6, 0)],
        condition: 7, memo: '', memberMessage: '한 끼 자유식 원칙 기억해 주세요 🙂',
      },
    },
    {
      id: 's405', memberId: 'm4', date: '2026-11-21', time: '12:00', status: 'published',
      recording: { minutes: 50 },
      summary: {
        did: pub(['인바디(체지방률 23.6%)', '레그프레스 80kg', '케이블 킥백']),
        memberSaid: priv(['"오늘도 아침을 거의 안 먹고 왔어요"', '"힘이 좀 없어요"']),
        coaching: pub(['힘이 없는 날은 세트 수를 줄이고 자세에 집중', '아침에 바나나 하나라도']),
        homework: pub(['수업 날 아침 꼭 먹기']),
      },
      insights: [ins('caution', '공복 상태로 수업 — 힘 빠짐 언급 2회차. 감량 속도 점검 필요.')],
      nextPlan: pub(['식단 강도 점검', '힙쓰러스트 65kg']),
      trainerInput: {
        exercises: [ex('레그프레스', 4, 12, 80), ex('케이블 킥백', 3, 15, 12)],
        condition: 5, memo: '감량 속도 빠름. 다음 수업에서 식단 다시 상담.', memberMessage: '수업 날 아침은 꼭 드시고 오세요!',
      },
    },
    {
      id: 's406', memberId: 'm4', date: '2026-11-27', time: '12:00', status: 'published',
      recording: { minutes: 55 },
      summary: {
        did: pub(['힙쓰러스트 65kg', '랫풀다운 35kg', '어시스트 풀업(밴드 중간)']),
        memberSaid: priv(['"아침 먹고 왔더니 힘이 나요"', '"등이 좀 생겼으면 좋겠어요"']),
        coaching: pub(['랫풀다운 때 가슴을 바 쪽으로 들어 올리기', '풀업 밴드를 한 단계 낮춘 것 잘 버팀']),
        homework: pub(['밴드 풀어파트 매일 3×15']),
      },
      insights: [ins('good', '어시스트 풀업 밴드 단계 하향.', true)],
      nextPlan: pub(['등 라인 볼륨 늘리기', '포징 준비']),
      trainerInput: {
        exercises: [ex('힙쓰러스트', 4, 10, 65), ex('랫풀다운', 4, 10, 35), ex('어시스트 풀업', 3, 6, 0)],
        condition: 8, memo: '', memberMessage: '오늘 컨디션 최고였어요!',
      },
    },
    {
      id: 's407', memberId: 'm4', date: '2026-12-03', time: '12:00', status: 'published',
      recording: { minutes: 57 },
      summary: {
        did: pub(['인바디(체지방률 22.8%)', '힙쓰러스트 70kg', '덤벨 로우 10kg']),
        memberSaid: priv(['"연말 모임이 5개나 있어요"', '"촬영 의상 고르기 시작했어요"']),
        coaching: pub(['힙쓰러스트 70kg 에서도 골반 각도 유지 좋음', '덤벨 로우는 팔꿈치를 엉덩이 쪽으로']),
        homework: pub(['연말 모임 날짜 공유', '밴드 풀어파트 매일']),
      },
      insights: [ins('good', '힙쓰러스트 70kg 달성.', true), ins('pattern', '연말 모임 5개 — 12월 식단 계획 필요.')],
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
      insights: [],
      nextPlan: pub([]),
      trainerInput: null,
    },

    // ── 정현우 (m5) 체력 증진 ──────────────────────────────
    {
      id: 's501', memberId: 'm5', date: '2026-11-13', time: '20:30', status: 'published',
      recording: { minutes: 52 },
      summary: {
        did: pub(['체력 측정(로잉 500m 2분 58초)', '레그프레스 60kg', '스텝업 30cm']),
        memberSaid: priv(['"다음 달에 친구들이랑 등산 가요"', '"계단 오르면 숨이 너무 차요"']),
        coaching: pub(['로잉은 팔보다 다리로 밀기', '워밍업은 천천히 10분 이상']),
        homework: pub(['주 3회 30분 빠르게 걷기']),
      },
      insights: [ins('pattern', '등산 목표가 동기 — 기록 변화로 자주 보여 주면 좋음.')],
      nextPlan: pub(['로잉 기술', '하체 근지구력']),
      trainerInput: {
        exercises: [ex('로잉머신 500m', 1, 1, 0), ex('레그프레스', 3, 12, 60), ex('스텝업', 3, 10, 0)],
        condition: 6, memo: '', memberMessage: '등산까지 차근차근 준비해 봐요.',
      },
    },
    {
      id: 's502', memberId: 'm5', date: '2026-11-20', time: '20:30', status: 'published',
      recording: { minutes: 54 },
      summary: {
        did: pub(['로잉 500m × 3', '레그프레스 70kg', '케틀벨 스윙 8kg']),
        memberSaid: priv(['"처음엔 몸이 무거웠는데 하다 보니 괜찮아요"']),
        coaching: pub(['스윙은 허리가 아니라 엉덩이로', '로잉 스트로크 비율 1:2(당기기:돌아오기)']),
        homework: pub(['걷기 주 3회 유지', '계단 이용하기']),
      },
      insights: [ins('pattern', '초반 컨디션 낮다가 워밍업 후 회복 — 1회차.')],
      nextPlan: pub(['인터벌 맛보기', '레그프레스 80kg']),
      trainerInput: {
        exercises: [ex('로잉머신 500m', 3, 1, 0), ex('레그프레스', 3, 12, 70), ex('케틀벨 스윙', 3, 12, 8)],
        condition: 7, memo: '', memberMessage: '기록이 벌써 4초 줄었어요!',
      },
    },
    {
      id: 's503', memberId: 'm5', date: '2026-11-28', time: '20:30', status: 'published',
      recording: { minutes: 51 },
      summary: {
        did: pub(['바이크 인터벌 30초/90초 × 5', '레그프레스 80kg', '플랭크 30초']),
        memberSaid: priv(['"인터벌 끝나고 잠깐 어지러웠어요"', '"이제 괜찮아요"']),
        coaching: pub(['인터벌 끝나면 바로 멈추지 말고 천천히 페달 돌리기', '어지러우면 바로 앉아서 쉬기']),
        homework: pub(['걷기 주 3회', '물 자주 마시기']),
      },
      insights: [ins('caution', '고강도 인터벌 직후 어지러움 1회 — 휴식 늘리고 강도 조절.')],
      nextPlan: pub(['인터벌 강도 낮추고 휴식 2분', '로잉 기록 재측정']),
      trainerInput: {
        exercises: [ex('바이크 인터벌', 5, 1, 0), ex('레그프레스', 3, 12, 80), ex('플랭크', 3, 30, 0)],
        condition: 6, memo: '어지러움 1회. 다음엔 인터벌 강도 낮춤.', memberMessage: '무리하지 않는 게 제일 빠른 길이에요.',
      },
    },
    {
      id: 's504', memberId: 'm5', date: '2026-12-05', time: '20:30', status: 'trainerDone',
      recording: { minutes: 55 },
      summary: {
        did: pub(['로잉 500m 기록 측정(2분 47초)', '레그프레스 90kg', '박스 스텝업 40cm']),
        memberSaid: priv(['"지난 주말에 계단 많은 길을 쉬지 않고 올랐어요"', '"워밍업을 길게 하니 훨씬 낫네요"']),
        coaching: pub(['스텝업 때 무릎이 발끝보다 많이 나가지 않게', '로잉 후반 페이스 유지 좋음']),
        homework: pub(['걷기 주 3회 + 계단 10층', '스트레칭 10분']),
      },
      insights: [ins('good', '로잉 500m 2:58 → 2:47, 생활에서 체감 언급.', true), ins('pattern', '긴 워밍업 효과를 스스로 체감.')],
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
  };
})();
