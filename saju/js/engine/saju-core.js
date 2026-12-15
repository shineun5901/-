/**
 * saju-core.js
 * 정통 동양 명리학 고정밀 사주팔자 계산 엔진
 * Lunar-Javascript를 기반으로 한국식 천문 보정(진태양시, 서머타임, 야자시),
 * 60갑자 사주팔자, 지장간, 십성, 십이운성, 신살, 합충형파해, 대운/세운을 완벽하게 산출합니다.
 */

(function(global) {
  'use strict';

  // 1. 기본 천간·지지 및 오행·음양 매핑
  const GAN_INFO = {
    '甲': { hanja: '甲', hangul: '갑', element: 'wood', elemKr: '목', yang: true, num: 1, desc: '양목(陽木) - 큰 나무, 곧은 기상, 리더십과 개척정신' },
    '乙': { hanja: '乙', hangul: '을', element: 'wood', elemKr: '목', yang: false, num: 2, desc: '음목(陰木) - 화초, 유연성, 적응력과 끈기' },
    '丙': { hanja: '丙', hangul: '병', element: 'fire', elemKr: '화', yang: true, num: 3, desc: '양화(陽火) - 태양, 열정, 예의와 직관적 표현력' },
    '丁': { hanja: '丁', hangul: '정', element: 'fire', elemKr: '화', yang: false, num: 4, desc: '음화(陰火) - 촛불/등불, 섬세함, 집중력과 내면의 온기' },
    '戊': { hanja: '戊', hangul: '무', element: 'earth', elemKr: '토', yang: true, num: 5, desc: '양토(陽土) - 태산, 신뢰, 묵직함과 포용력' },
    '己': { hanja: '己', hangul: '기', element: 'earth', elemKr: '토', yang: false, num: 6, desc: '음토(陰土) - 옥토/전답, 자기관리, 유연한 수용성' },
    '庚': { hanja: '庚', hangul: '경', element: 'metal', elemKr: '금', yang: true, num: 7, desc: '양금(陽金) - 무쇠/원석, 의리, 결단력과 강직함' },
    '辛': { hanja: '辛', hangul: '신', element: 'metal', elemKr: '금', yang: false, num: 8, desc: '음금(陰金) - 보석/칼날, 날카로움, 자존심과 심미안' },
    '壬': { hanja: '壬', hangul: '임', element: 'water', elemKr: '수', yang: true, num: 9, desc: '양수(陽水) - 큰 바다/강, 지혜, 유연한 사고와 거시적 안목' },
    '癸': { hanja: '癸', hangul: '계', element: 'water', elemKr: '수', yang: false, num: 10, desc: '음수(陰水) - 이슬/계곡물, 총명함, 친화력과 깊은 통찰력' }
  };

  const ZHI_INFO = {
    '子': { hanja: '子', hangul: '자', animal: '쥐', element: 'water', elemKr: '수', yang: true, season: '겨울(중동)', timeRange: '23:30 ~ 01:29' },
    '丑': { hanja: '丑', hangul: '축', animal: '소', element: 'earth', elemKr: '토', yang: false, season: '겨울(모동)', timeRange: '01:30 ~ 03:29' },
    '寅': { hanja: '寅', hangul: '인', animal: '호랑이', element: 'wood', elemKr: '목', yang: true, season: '봄(맹춘)', timeRange: '03:30 ~ 05:29' },
    '卯': { hanja: '卯', hangul: '묘', animal: '토끼', element: 'wood', elemKr: '목', yang: false, season: '봄(중춘)', timeRange: '05:30 ~ 07:29' },
    '辰': { hanja: '辰', hangul: '진', animal: '용', element: 'earth', elemKr: '토', yang: true, season: '봄(모춘)', timeRange: '07:30 ~ 09:29' },
    '巳': { hanja: '巳', hangul: '사', animal: '뱀', element: 'fire', elemKr: '화', yang: false, season: '여름(맹하)', timeRange: '09:30 ~ 11:29' },
    '午': { hanja: '午', hangul: '오', animal: '말', element: 'fire', elemKr: '화', yang: true, season: '여름(중하)', timeRange: '11:30 ~ 13:29' },
    '未': { hanja: '未', hangul: '미', animal: '양', element: 'earth', elemKr: '토', yang: false, season: '여름(모하)', timeRange: '13:30 ~ 15:29' },
    '申': { hanja: '申', hangul: '신', animal: '원숭이', element: 'metal', elemKr: '금', yang: true, season: '가을(맹추)', timeRange: '15:30 ~ 17:29' },
    '酉': { hanja: '酉', hangul: '유', animal: '닭', element: 'metal', elemKr: '금', yang: false, season: '가을(중추)', timeRange: '17:30 ~ 19:29' },
    '戌': { hanja: '戌', hangul: '술', animal: '개', element: 'earth', elemKr: '토', yang: true, season: '가을(모추)', timeRange: '19:30 ~ 21:29' },
    '亥': { hanja: '亥', hangul: '해', animal: '돼지', element: 'water', elemKr: '수', yang: false, season: '겨울(맹동)', timeRange: '21:30 ~ 23:29' }
  };

  // 2. 지장간(地藏干) 테이블 (여기, 중기, 정기 및 일수 비율)
  const HIDDEN_GAN = {
    '子': [ { gan: '壬', type: '여기', days: 10 }, { gan: '癸', type: '정기', days: 20 } ],
    '丑': [ { gan: '癸', type: '여기', days: 9 }, { gan: '辛', type: '중기', days: 3 }, { gan: '己', type: '정기', days: 18 } ],
    '寅': [ { gan: '戊', type: '여기', days: 7 }, { gan: '丙', type: '중기', days: 7 }, { gan: '甲', type: '정기', days: 16 } ],
    '卯': [ { gan: '甲', type: '여기', days: 10 }, { gan: '乙', type: '정기', days: 20 } ],
    '辰': [ { gan: '乙', type: '여기', days: 9 }, { gan: '癸', type: '중기', days: 3 }, { gan: '戊', type: '정기', days: 18 } ],
    '巳': [ { gan: '戊', type: '여기', days: 7 }, { gan: '庚', type: '중기', days: 7 }, { gan: '丙', type: '정기', days: 16 } ],
    '午': [ { gan: '丙', type: '여기', days: 10 }, { gan: '己', type: '중기', days: 9 }, { gan: '丁', type: '정기', days: 11 } ],
    '未': [ { gan: '丁', type: '여기', days: 9 }, { gan: '乙', type: '중기', days: 3 }, { gan: '己', type: '정기', days: 18 } ],
    '申': [ { gan: '戊', type: '여기', days: 7 }, { gan: '壬', type: '중기', days: 7 }, { gan: '庚', type: '정기', days: 16 } ],
    '酉': [ { gan: '庚', type: '여기', days: 10 }, { gan: '辛', type: '정기', days: 20 } ],
    '戌': [ { gan: '辛', type: '여기', days: 9 }, { gan: '丁', type: '중기', days: 3 }, { gan: '戊', type: '정기', days: 18 } ],
    '亥': [ { gan: '戊', type: '여기', days: 7 }, { gan: '甲', type: '중기', days: 7 }, { gan: '壬', type: '정기', days: 16 } ]
  };

  // 3. 십성 (일간 기준 상대 천간 관계)
  const SHISHEN_MAP = {
    // [일간오행][상대오행][음양일치여부(true=동일음양, false=다른음양)]
    // wood: 1, fire: 2, earth: 3, metal: 4, water: 5
  };

  function getShiShen(dayGan, targetGan) {
    if (!dayGan || !targetGan || !GAN_INFO[dayGan] || !GAN_INFO[targetGan]) return null;
    const me = GAN_INFO[dayGan];
    const target = GAN_INFO[targetGan];
    const sameYang = me.yang === target.yang;

    if (me.element === target.element) {
      return sameYang ? { code: 'bi_jian', name: '비견', hanja: '比肩', category: '비겁' }
                      : { code: 'ge_cai', name: '겁재', hanja: '劫財', category: '비겁' };
    }

    // 아생자 (내가 생함)
    const generates = { 'wood': 'fire', 'fire': 'earth', 'earth': 'metal', 'metal': 'water', 'water': 'wood' };
    if (generates[me.element] === target.element) {
      return sameYang ? { code: 'shi_shen', name: '식신', hanja: '食神', category: '식상' }
                      : { code: 'shang_guan', name: '상관', hanja: '傷官', category: '식상' };
    }

    // 아극자 (내가 극함)
    const controls = { 'wood': 'earth', 'earth': 'water', 'water': 'fire', 'fire': 'metal', 'metal': 'wood' };
    if (controls[me.element] === target.element) {
      return sameYang ? { code: 'pian_cai', name: '편재', hanja: '偏財', category: '재성' }
                      : { code: 'zheng_cai', name: '정재', hanja: '正財', category: '재성' };
    }

    // 극아자 (나를 극함)
    if (controls[target.element] === me.element) {
      return sameYang ? { code: 'pian_guan', name: '편관(칠살)', hanja: '七殺', category: '관성' }
                      : { code: 'zheng_guan', name: '정관', hanja: '正官', category: '관성' };
    }

    // 생아자 (나를 생함)
    if (generates[target.element] === me.element) {
      return sameYang ? { code: 'pian_yin', name: '편인', hanja: '偏印', category: '인성' }
                      : { code: 'zheng_yin', name: '정인', hanja: '正印', category: '인성' };
    }

    return null;
  }

  // 4. 십이운성 (일간 x 지지)
  // 장생, 목욕, 관대, 건록, 제왕, 쇠, 병, 사, 묘, 절, 태, 양
  const STAGES_12 = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
  const STAGES_12_HANJA = ['長生', '沐浴', '冠帶', '建祿', '帝旺', '衰', '病', '死', '墓', '絶', '胎', '養'];
  
  // 각 천간의 장생지
  const CHANG_SHENG_MAP = {
    '甲': { startZhi: '亥', forward: true },
    '丙': { startZhi: '寅', forward: true },
    '戊': { startZhi: '寅', forward: true },
    '庚': { startZhi: '巳', forward: true },
    '壬': { startZhi: '申', forward: true },
    '乙': { startZhi: '午', forward: false },
    '丁': { startZhi: '酉', forward: false },
    '己': { startZhi: '酉', forward: false },
    '辛': { startZhi: '子', forward: false },
    '癸': { startZhi: '卯', forward: false }
  };
  const ZHI_ORDER = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

  function get12Stage(dayGan, zhi) {
    if (!dayGan || !zhi || !CHANG_SHENG_MAP[dayGan]) return null;
    const rule = CHANG_SHENG_MAP[dayGan];
    const startIndex = ZHI_ORDER.indexOf(rule.startZhi);
    const targetIndex = ZHI_ORDER.indexOf(zhi);
    let diff = rule.forward ? (targetIndex - startIndex + 12) % 12
                            : (startIndex - targetIndex + 12) % 12;
    return {
      name: STAGES_12[diff],
      hanja: STAGES_12_HANJA[diff],
      index: diff
    };
  }

  // 5. 합·충·형·파·해·신살 관계 계산
  function checkRelations(pillars) {
    // pillars: { year: { gan, zhi }, month: { gan, zhi }, day: { gan, zhi }, time: { gan, zhi } (optional) }
    const list = [];
    const validPillars = [];
    ['year', 'month', 'day', 'time'].forEach(p => {
      if (pillars[p] && pillars[p].gan && pillars[p].zhi) {
        validPillars.push({ pillar: p, gan: pillars[p].gan, zhi: pillars[p].zhi });
      }
    });

    const ganList = validPillars.map(p => ({ p: p.pillar, gan: p.gan }));
    const zhiList = validPillars.map(p => ({ p: p.pillar, zhi: p.zhi }));

    // 1) 천간합 (甲己합土, 乙庚합金, 丙辛합水, 丁壬합木, 戊癸합火)
    const GAN_HAP = {
      '甲己': '甲己合土(중정지합, 신의와 화합)',
      '己甲': '甲己合土(중정지합, 신의와 화합)',
      '乙庚': '乙庚合金(인의지합, 결단과 의리)',
      '庚乙': '乙庚合金(인의지합, 결단과 의리)',
      '丙辛': '丙辛合水(위엄지합, 지혜와 냉철함)',
      '辛丙': '丙辛合水(위엄지합, 지혜와 냉철함)',
      '丁壬': '丁壬合木(인수지합, 온화함과 감성)',
      '壬丁': '丁壬合木(인수지합, 온화함과 감성)',
      '戊癸': '戊癸合火(무정지합, 현실성과 총명)',
      '癸戊': '戊癸合火(무정지합, 현실성과 총명)'
    };

    // 2) 천간충 (甲庚충, 乙辛충, 丙壬충, 丁癸충)
    const GAN_CHUNG = {
      '甲庚': '甲庚沖(목금상충, 진로 변화와 긴장)',
      '庚甲': '甲庚沖(목금상충, 진로 변화와 긴장)',
      '乙辛': '乙辛沖(예민함, 신경성 스트레스)',
      '辛乙': '乙辛沖(예민함, 신경성 스트레스)',
      '丙壬': '丙壬沖(수화상충, 열정과 이성의 대립)',
      '壬丙': '丙壬沖(수화상충, 열정과 이성의 대립)',
      '丁癸': '丁癸沖(내면 갈등, 돌발 변수)',
      '癸丁': '丁癸沖(내면 갈등, 돌발 변수)'
    };

    for (let i = 0; i < ganList.length; i++) {
      for (let j = i + 1; j < ganList.length; j++) {
        const pair = ganList[i].gan + ganList[j].gan;
        if (GAN_HAP[pair]) {
          list.push({ type: '천간합', detail: GAN_HAP[pair], positions: [ganList[i].p, ganList[j].p] });
        }
        if (GAN_CHUNG[pair]) {
          list.push({ type: '천간충', detail: GAN_CHUNG[pair], positions: [ganList[i].p, ganList[j].p] });
        }
      }
    }

    // 3) 지지육합 (자축합토, 인해합목, 묘술합화, 진유합금, 사신합수, 오미합화)
    const ZHI_YUKHAP = {
      '子丑': '子丑合土', '丑子': '子丑合土',
      '寅亥': '寅亥合木', '亥寅': '寅亥合木',
      '卯戌': '卯戌合火', '戌卯': '卯戌合火',
      '辰酉': '辰酉合金', '酉辰': '辰酉合金',
      '巳申': '巳申合水', '申巳': '巳申合水',
      '午未': '午未合日月', '未午': '午未合日月'
    };

    // 4) 지지육충 (자오충, 축미충, 인신충, 묘유충, 진술충, 사해충)
    const ZHI_CHUNG = {
      '子午': '子午沖(수화상충, 감정 변화 및 이동수)', '午子': '子午沖(수화상충, 감정 변화 및 이동수)',
      '丑未': '丑未沖(토토상충, 형제/동료 갈등 및 재물 변동)', '未丑': '丑未沖(토토상충, 형제/동료 갈등 및 재물 변동)',
      '寅申': '寅申沖(역마충, 큰 이동과 직업적 변화)', '申寅': '寅申沖(역마충, 큰 이동과 직업적 변화)',
      '卯酉': '卯酉沖(도화충, 인간관계와 대인 마찰)', '酉卯': '卯酉沖(도화충, 인간관계와 대인 마찰)',
      '辰戌': '辰戌沖(토충, 터전의 이동 및 내면 충돌)', '戌辰': '辰戌沖(토충, 터전의 이동 및 내면 충돌)',
      '巳亥': '巳亥沖(역마충, 원거리 이동 및 생각의 충돌)', '亥巳': '巳亥沖(역마충, 원거리 이동 및 생각의 충돌)'
    };

    // 5) 지지원진 / 귀문관살
    const WONJIN = {
      '子未': '子未원진', '未子': '子未원진',
      '丑午': '丑午원진', '午丑': '丑午원진',
      '寅酉': '寅酉원진', '酉寅': '寅酉원진',
      '卯申': '卯申원진', '申卯': '卯申원진',
      '辰亥': '辰亥원진', '亥辰': '辰亥원진',
      '巳戌': '巳戌원진', '戌巳': '巳戌원진'
    };

    // 6) 파 / 해
    const ZHI_PA = {
      '子酉': '子酉破', '酉子': '子酉破', '卯午': '卯午破', '午卯': '卯午破',
      '丑辰': '丑辰破', '辰丑': '丑辰破', '巳申': '巳申破', '申巳': '巳申破',
      '寅亥': '寅亥破', '亥寅': '寅亥破', '戌未': '戌未破', '未戌': '戌未破'
    };
    const ZHI_HAE = {
      '子未': '子未害', '未子': '子未害', '丑午': '丑午害', '午丑': '丑午害',
      '寅巳': '寅巳害', '巳寅': '寅巳害', '卯辰': '卯辰害', '辰卯': '卯辰害',
      '申亥': '申亥害', '亥申': '申亥害', '酉戌': '酉戌害', '戌酉': '酉戌害'
    };

    for (let i = 0; i < zhiList.length; i++) {
      for (let j = i + 1; j < zhiList.length; j++) {
        const pair = zhiList[i].zhi + zhiList[j].zhi;
        if (ZHI_YUKHAP[pair]) {
          list.push({ type: '육합', detail: ZHI_YUKHAP[pair] + '(친밀함, 협력)', positions: [zhiList[i].p, zhiList[j].p] });
        }
        if (ZHI_CHUNG[pair]) {
          list.push({ type: '지지육충', detail: ZHI_CHUNG[pair], positions: [zhiList[i].p, zhiList[j].p] });
        }
        if (WONJIN[pair]) {
          list.push({ type: '원진살', detail: WONJIN[pair] + '(미묘한 애증과 심리적 예민함)', positions: [zhiList[i].p, zhiList[j].p] });
        }
        if (ZHI_HAE[pair]) {
          list.push({ type: '지지해', detail: ZHI_HAE[pair] + '(은근한 방해와 견제)', positions: [zhiList[i].p, zhiList[j].p] });
        }
        if (ZHI_PA[pair]) {
          list.push({ type: '지지파', detail: ZHI_PA[pair] + '(파손, 수정, 재조정)', positions: [zhiList[i].p, zhiList[j].p] });
        }
      }
    }

    // 7) 삼합 및 방합 (3글자 모임 또는 반합)
    const zhiChars = zhiList.map(z => z.zhi);
    const SAMHAP_DEFS = [
      { name: '申子辰 水局(신자진 수국)', group: ['申', '子', '辰'], elem: '수' },
      { name: '亥卯未 木局(해묘미 목국)', group: ['亥', '卯', '未'], elem: '목' },
      { name: '寅午戌 火局(인오술 화국)', group: ['寅', '午', '戌'], elem: '화' },
      { name: '巳酉丑 金局(사유축 금국)', group: ['巳', '酉', '丑'], elem: '금' }
    ];
    SAMHAP_DEFS.forEach(s => {
      const match = s.group.filter(g => zhiChars.includes(g));
      if (match.length === 3) {
        list.push({ type: '삼합완전국', detail: s.name + ' - 강력한 ' + s.elem + '의 기운 형성', chars: match });
      } else if (match.length === 2 && match.includes(s.group[1])) {
        // 왕지(자, 묘, 오, 유)를 포함한 반합
        list.push({ type: '삼합반합', detail: match.join('') + ' 반합(' + s.elem + '의 기운 응집)', chars: match });
      }
    });

    const BANGHAP_DEFS = [
      { name: '寅卯辰 東方木局(인묘진 방합)', group: ['寅', '卯', '辰'], elem: '목' },
      { name: '巳午未 南方火局(사오미 방합)', group: ['巳', '午', '未'], elem: '화' },
      { name: '申酉戌 西方金局(신유술 방합)', group: ['申', '酉', '戌'], elem: '금' },
      { name: '亥子丑 北方水局(해자축 방합)', group: ['亥', '子', '丑'], elem: '수' }
    ];
    BANGHAP_DEFS.forEach(b => {
      const match = b.group.filter(g => zhiChars.includes(g));
      if (match.length >= 2) {
        list.push({ type: match.length === 3 ? '방합완전국' : '방합반합', detail: b.name, chars: match });
      }
    });

    // 8) 삼형살 (인사신, 축술미, 자묘, 자형)
    const samHyeong1 = ['寅', '巳', '申'].filter(z => zhiChars.includes(z));
    if (samHyeong1.length >= 2) {
      list.push({ type: '형살', detail: '寅巳申 삼형(무은지형, 결단력과 관재·사고 조심)', chars: samHyeong1 });
    }
    const samHyeong2 = ['丑', '戌', '未'].filter(z => zhiChars.includes(z));
    if (samHyeong2.length >= 2) {
      list.push({ type: '형살', detail: '丑戌未 삼형(지세지형, 권위와 대인 갈등 조심)', chars: samHyeong2 });
    }
    if (zhiChars.includes('子') && zhiChars.includes('卯')) {
      list.push({ type: '형살', detail: '子卯 상형(무례지형, 예의와 대인관계 조심)', chars: ['子', '卯'] });
    }
    ['辰', '午', '酉', '亥'].forEach(selfHyeong => {
      if (zhiChars.filter(z => z === selfHyeong).length >= 2) {
        list.push({ type: '자형살', detail: selfHyeong + selfHyeong + ' 自刑(자책, 스스로를 채찍질하는 기운)', chars: [selfHyeong, selfHyeong] });
      }
    });

    return list;
  }

  // 6. 주요 정통 신살(神煞) 계산
  function calculateShinsals(dayGan, dayZhi, yearZhi, allGans, allZhis) {
    const res = [];
    const baseZhis = [dayZhi, yearZhi];

    // 1) 천을귀인 (天乙貴人) - 최고의 길신, 위기 극복과 귀인의 조력
    const CHEONEUL_MAP = {
      '甲': ['丑', '未'], '戊': ['丑', '未'], '庚': ['丑', '未'],
      '乙': ['子', '申'], '己': ['子', '申'],
      '丙': ['亥', '酉'], '丁': ['亥', '酉'],
      '辛': ['寅', '午'],
      '壬': ['巳', '卯'], '癸': ['巳', '卯']
    };
    const ceZhis = CHEONEUL_MAP[dayGan] || [];
    allZhis.forEach(z => {
      if (ceZhis.includes(z.zhi)) {
        res.push({ name: '천을귀인(天乙貴人)', pillar: z.pillar, zhi: z.zhi, type: '길신', desc: '최고의 귀인길신으로 위기 상황에서 조력자를 만나며 흉을 길로 바꾸는 복록' });
      }
    });

    // 2) 문창귀인 (文昌貴人) - 학문, 글재주, 총명함, 전문 자격
    const MUNCHANG_MAP = {
      '甲': '巳', '乙': '午', '丙': '申', '丁': '酉', '戊': '申',
      '己': '酉', '庚': '亥', '辛': '子', '壬': '寅', '癸': '卯'
    };
    const mcZhi = MUNCHANG_MAP[dayGan];
    allZhis.forEach(z => {
      if (z.zhi === mcZhi) {
        res.push({ name: '문창귀인(文昌貴人)', pillar: z.pillar, zhi: z.zhi, type: '길신', desc: '학업과 창작, 문예에 탁월하며 지적 표현력과 연구 능력이 뛰어남' });
      }
    });

    // 3) 도화살 (년지 및 일지 기준)
    const DOHWA_TARGETS = {
      '寅': '卯', '午': '卯', '戌': '卯',
      '巳': '午', '酉': '午', '丑': '午',
      '申': '酉', '子': '酉', '辰': '酉',
      '亥': '子', '卯': '子', '未': '子'
    };
    baseZhis.forEach(bz => {
      const target = DOHWA_TARGETS[bz];
      allZhis.forEach(z => {
        if (z.zhi === target && !res.some(r => r.name === '도화살(연화도화)' && r.pillar === z.pillar)) {
          res.push({ name: '도화살(연화도화)', pillar: z.pillar, zhi: z.zhi, type: '매력신', desc: '대중의 이목을 끄는 타고난 매력과 예술적 감각, 인기를 끄는 기운' });
        }
      });
    });

    // 4) 역마살 (년지 및 일지 기준)
    const YEOGMA_TARGETS = {
      '寅': '申', '午': '申', '戌': '申',
      '巳': '亥', '酉': '亥', '丑': '亥',
      '申': '寅', '子': '寅', '辰': '寅',
      '亥': '巳', '卯': '巳', '未': '巳'
    };
    baseZhis.forEach(bz => {
      const target = YEOGMA_TARGETS[bz];
      allZhis.forEach(z => {
        if (z.zhi === target && !res.some(r => r.name === '역마살(驛馬)' && r.pillar === z.pillar)) {
          res.push({ name: '역마살(驛馬)', pillar: z.pillar, zhi: z.zhi, type: '변동신', desc: '왕성한 활동력과 이동수, 해외/원거리 활동, 통신·교통 분야의 발전성' });
        }
      });
    });

    // 5) 화개살 (년지 및 일지 기준)
    const HWAGAE_TARGETS = {
      '寅': '戌', '午': '戌', '戌': '戌',
      '巳': '丑', '酉': '丑', '丑': '丑',
      '申': '辰', '子': '辰', '辰': '辰',
      '亥': '未', '卯': '未', '未': '未'
    };
    baseZhis.forEach(bz => {
      const target = HWAGAE_TARGETS[bz];
      allZhis.forEach(z => {
        if (z.zhi === target && !res.some(r => r.name === '화개살(華蓋)' && r.pillar === z.pillar)) {
          res.push({ name: '화개살(華蓋)', pillar: z.pillar, zhi: z.zhi, type: '예술신', desc: '철학, 종교, 인문학, 예술적 깊이와 명예, 내면을 꽃피우는 재능' });
        }
      });
    });

    // 6) 괴강살 (일주 기준: 戊戌, 庚辰, 庚戌, 壬辰)
    const dayPillarStr = dayGan + dayZhi;
    if (['戊戌', '庚辰', '庚戌', '壬辰'].includes(dayPillarStr)) {
      res.push({ name: '괴강살(魁罡)', pillar: 'day', zhi: dayZhi, type: '카리스마', desc: '우두머리의 기질, 강력한 총명함과 불굴의 백절불굴 리더십' });
    }

    // 7) 백호대살 (일주 또는 기둥: 甲辰, 乙未, 丙戌, 丁丑, 戊辰, 壬戌, 癸丑)
    const baekhoList = ['甲辰', '乙未', '丙戌', '丁丑', '戊辰', '壬戌', '癸丑'];
    if (baekhoList.includes(dayPillarStr)) {
      res.push({ name: '백호대살(白虎)', pillar: 'day', zhi: dayZhi, type: '결단력', desc: '폭발적인 집중력과 추진력, 결단과 전문 기술 분야에서의 두각' });
    }

    // 8) 양인살 (일간 기준 제왕지: 甲卯, 丙午, 戊午, 庚酉, 壬子)
    const YANGIN_MAP = { '甲': '卯', '丙': '午', '戊': '午', '庚': '酉', '壬': '子' };
    if (YANGIN_MAP[dayGan] === dayZhi) {
      res.push({ name: '양인살(羊刃)', pillar: 'day', zhi: dayZhi, type: '강인함', desc: '칼을 쥔 듯한 강인한 권세와 주관, 칼날 같은 전문 역량' });
    }

    return res;
  }

  // 7. 진태양시(眞太陽時) 및 서머타임 보정
  // 한국 표준시: UTC+9 (135°E, 일본 아카시 기준)
  // 서울 경도: 126.978°E -> 135° - 126.978° = 8.022° 차이 -> 8.022 * 4분 = 32분 5초 지연
  const KOREA_CITIES = {
    'seoul': { name: '서울/경기 (동경 126.98°)', offsetMin: -32 },
    'busan': { name: '부산/경남 (동경 129.07°)', offsetMin: -24 },
    'daegu': { name: '대구/경북 (동경 128.60°)', offsetMin: -26 },
    'incheon': { name: '인천 (동경 126.70°)', offsetMin: -33 },
    'gwangju': { name: '광주/전남 (동경 126.85°)', offsetMin: -33 },
    'daejeon': { name: '대전/충청 (동경 127.38°)', offsetMin: -30 },
    'ulsan': { name: '울산 (동경 129.31°)', offsetMin: -23 },
    'jeju': { name: '제주 (동경 126.53°)', offsetMin: -34 },
    'gangneung': { name: '강릉/영동 (동경 128.89°)', offsetMin: -24 },
    'standard': { name: '표준시 적용 (보정 없음)', offsetMin: 0 }
  };

  // 한국 서머타임(일광절약시간제) 실시 기간
  // 1948~1951, 1955~1960, 1987~1988
  function checkSummerTime(year, month, day) {
    if (year === 1987) {
      // 1987.05.10 02:00 ~ 1987.10.11 03:00
      if ((month > 5 || (month === 5 && day >= 10)) && (month < 10 || (month === 10 && day <= 11))) return true;
    } else if (year === 1988) {
      // 1988.05.08 02:00 ~ 1988.10.09 03:00
      if ((month > 5 || (month === 5 && day >= 8)) && (month < 10 || (month === 10 && day <= 9))) return true;
    } else if (year >= 1948 && year <= 1951) {
      if (month >= 5 && month <= 9) return true;
    } else if (year >= 1955 && year <= 1960) {
      if (month >= 5 && month <= 9) return true;
    }
    return false;
  }

  // 8. 사주 종합 계산 메인 함수
  function calculateSaju(options) {
    // options: {
    //   birthYear, birthMonth, birthDay,
    //   birthHour, birthMinute,
    //   isUnknownTime: boolean,
    //   isLunar: boolean,
    //   isLeapMonth: boolean,
    //   gender: 'male' | 'female',
    //   cityKey: 'seoul' | ...,
    //   useSolarTime: boolean,
    //   subNightHourType: 'standard' | 'night' // 조자시 / 야자시
    // }

    const {
      birthYear, birthMonth, birthDay,
      birthHour = 12, birthMinute = 0,
      isUnknownTime = false,
      isLunar = false,
      isLeapMonth = false,
      gender = 'male',
      cityKey = 'seoul',
      useSolarTime = true,
      subNightHourType = 'night'
    } = options;

    if (typeof Solar === 'undefined' || typeof Lunar === 'undefined') {
      throw new Error('Lunar-Javascript 만세력 엔진 라이브러리가 로드되지 않았습니다.');
    }

    let inputYear = parseInt(birthYear, 10);
    let inputMonth = parseInt(birthMonth, 10);
    let inputDay = parseInt(birthDay, 10);
    let inputHour = isUnknownTime ? 12 : parseInt(birthHour, 10);
    let inputMin = isUnknownTime ? 0 : parseInt(birthMinute, 10);

    // 1) 시간 보정 (진태양시 + 서머타임)
    let totalOffsetMin = 0;
    const city = KOREA_CITIES[cityKey] || KOREA_CITIES['seoul'];
    if (useSolarTime && !isUnknownTime) {
      totalOffsetMin += city.offsetMin;
    }
    const isDst = !isUnknownTime && checkSummerTime(inputYear, inputMonth, inputDay);
    if (isDst && !isUnknownTime) {
      totalOffsetMin -= 60; // 서머타임 적용 시 1시간 차감
    }

    // 일시 Date 객체로 환산 후 오프셋 적용
    let calDate = new Date(inputYear, inputMonth - 1, inputDay, inputHour, inputMin + totalOffsetMin);
    let finalYear = calDate.getFullYear();
    let finalMonth = calDate.getMonth() + 1;
    let finalDay = calDate.getDate();
    let finalHour = calDate.getHours();
    let finalMin = calDate.getMinutes();

    // 2) Lunar 및 Solar 객체 생성
    let solarObj, lunarObj;
    if (isLunar) {
      // 음력 입력인 경우 (윤달 여부 고려)
      const leap = isLeapMonth ? -inputMonth : inputMonth;
      lunarObj = Lunar.fromYmdHms(inputYear, leap, inputDay, finalHour, finalMin, 0);
      solarObj = lunarObj.getSolar();
    } else {
      solarObj = Solar.fromYmdHms(finalYear, finalMonth, finalDay, finalHour, finalMin, 0);
      lunarObj = solarObj.getLunar();
    }

    // 3) 사주팔자(EightChar) 객체
    const eightChar = lunarObj.getEightChar();

    // 절기 시각 및 입춘 기준 정밀 년주, 월주
    const yearGanZhi = lunarObj.getYearInGanZhiExact();
    const monthGanZhi = lunarObj.getMonthInGanZhiExact();
    let dayGanZhi = lunarObj.getDayInGanZhiExact();
    let timeGanZhi = isUnknownTime ? null : lunarObj.getTimeInGanZhi();

    // 야자시(23:00~24:00) 처리:
    // 전통 명리학에서 23:00 이후는 다음 날의 자시로 보되,
    // 야자시 설정을 취하면 일진은 당일 일진을 유지하고 시두법만 자시로 적용함.
    if (!isUnknownTime && finalHour === 23) {
      if (subNightHourType === 'night') {
        // 당일 일간 유지, 시주는 당일 일간에 따른 갑자 계산
        dayGanZhi = lunarObj.getDayInGanZhi();
      }
    }

    const yearGan = yearGanZhi.charAt(0);
    const yearZhi = yearGanZhi.charAt(1);
    const monthGan = monthGanZhi.charAt(0);
    const monthZhi = monthGanZhi.charAt(1);
    const dayGan = dayGanZhi.charAt(0);
    const dayZhi = dayGanZhi.charAt(1);
    const timeGan = isUnknownTime ? null : timeGanZhi.charAt(0);
    const timeZhi = isUnknownTime ? null : timeGanZhi.charAt(1);

    // 기둥 구성
    function buildPillar(gan, zhi, name, isTime = false) {
      if (!gan || !zhi) {
        return {
          name: name,
          unknown: true,
          gan: null,
          zhi: null,
          ganInfo: null,
          zhiInfo: null,
          shiShenGan: null,
          shiShenZhi: null,
          stage12: null,
          hiddenGan: []
        };
      }
      const ganI = GAN_INFO[gan] || {};
      const zhiI = ZHI_INFO[zhi] || {};
      const hidden = HIDDEN_GAN[zhi] || [];
      const hiddenProcessed = hidden.map(h => ({
        gan: h.gan,
        type: h.type,
        days: h.days,
        info: GAN_INFO[h.gan],
        shiShen: getShiShen(dayGan, h.gan)
      }));
      // 지지 본기(정기)의 십신
      const primaryHidden = hidden.find(h => h.type === '정기') || hidden[hidden.length - 1];
      const zhiShiShen = primaryHidden ? getShiShen(dayGan, primaryHidden.gan) : null;

      return {
        name: name,
        unknown: false,
        gan: gan,
        zhi: zhi,
        ganZhi: gan + zhi,
        ganInfo: ganI,
        zhiInfo: zhiI,
        shiShenGan: isTime ? getShiShen(dayGan, gan) : (name === '일주' ? { code: 'il_ju', name: '일원(본인)', hanja: '日元', category: '본인' } : getShiShen(dayGan, gan)),
        shiShenZhi: zhiShiShen,
        stage12: get12Stage(dayGan, zhi),
        hiddenGan: hiddenProcessed
      };
    }

    const yearPillar = buildPillar(yearGan, yearZhi, '년주');
    const monthPillar = buildPillar(monthGan, monthZhi, '월주');
    const dayPillar = buildPillar(dayGan, dayZhi, '일주');
    const timePillar = buildPillar(timeGan, timeZhi, '시주', true);

    const pillars = {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      time: timePillar
    };

    // 4) 대운(大運) 계산
    // 남성 1, 여성 0
    const genderCode = (gender === 'male' || gender === '남성') ? 1 : 0;
    const yun = eightChar.getYun(genderCode, 1);
    const daYunsRaw = yun.getDaYun(11); // 10대운
    const isForward = yun.isForward();

    const daYuns = [];
    // index 1부터 실제 1대운
    for (let i = 1; i < daYunsRaw.length; i++) {
      const dy = daYunsRaw[i];
      const dyGanZhi = dy.getGanZhi();
      if (!dyGanZhi) continue;
      const dyGan = dyGanZhi.charAt(0);
      const dyZhi = dyGanZhi.charAt(1);
      const dyHidden = (HIDDEN_GAN[dyZhi] || []).find(h => h.type === '정기');

      const liuNians = dy.getLiuNian().map(ln => {
        const lnGz = ln.getGanZhi();
        return {
          year: ln.getYear(),
          age: ln.getAge(),
          ganZhi: lnGz,
          gan: lnGz.charAt(0),
          zhi: lnGz.charAt(1),
          shiShenGan: getShiShen(dayGan, lnGz.charAt(0))
        };
      });

      daYuns.push({
        index: i,
        ganZhi: dyGanZhi,
        gan: dyGan,
        zhi: dyZhi,
        ganInfo: GAN_INFO[dyGan],
        zhiInfo: ZHI_INFO[dyZhi],
        shiShenGan: getShiShen(dayGan, dyGan),
        shiShenZhi: dyHidden ? getShiShen(dayGan, dyHidden.gan) : null,
        stage12: get12Stage(dayGan, dyZhi),
        startAge: dy.getStartAge(),
        startYear: dy.getStartYear(),
        endYear: dy.getEndYear(),
        liuNians: liuNians
      });
    }

    // 5) 오행 분포 카운트 & 수치 계산
    const wuxingCount = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    const wuxingScore = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };

    // 가중치 배분 (전통 100점 만점 득령/득지/득세 배점)
    // 월지(30점), 일지(15점), 시지(15점, 미상시 0), 년지(10점)
    // 일간(10점), 월간(10점), 시간(10점, 미상시 0), 년간(10점)
    const weights = {
      monthZhi: 30,
      dayZhi: 15,
      timeZhi: isUnknownTime ? 0 : 15,
      yearZhi: 10,
      dayGan: 10,
      monthGan: 10,
      timeGan: isUnknownTime ? 0 : 10,
      yearGan: 10
    };
    if (isUnknownTime) {
      // 시간 미상 시 100점 정규화를 위해 월지와 일지 가중치 소폭 보정
      weights.monthZhi = 36;
      weights.dayZhi = 20;
      weights.yearZhi = 14;
      weights.dayGan = 10;
      weights.monthGan = 10;
      weights.yearGan = 10;
    }

    function addScore(elem, countW, scoreW) {
      if (elem && wuxingCount[elem] !== undefined) {
        wuxingCount[elem] += countW;
        wuxingScore[elem] += scoreW;
      }
    }

    addScore(yearPillar.ganInfo?.element, 1, weights.yearGan);
    addScore(yearPillar.zhiInfo?.element, 1, weights.yearZhi);
    addScore(monthPillar.ganInfo?.element, 1, weights.monthGan);
    addScore(monthPillar.zhiInfo?.element, 1, weights.monthZhi);
    addScore(dayPillar.ganInfo?.element, 1, weights.dayGan);
    addScore(dayPillar.zhiInfo?.element, 1, weights.dayZhi);
    if (!isUnknownTime) {
      addScore(timePillar.ganInfo?.element, 1, weights.timeGan);
      addScore(timePillar.zhiInfo?.element, 1, weights.timeZhi);
    }

    // 6) 합충형파해 및 신살
    const allGans = [
      { pillar: 'year', gan: yearGan },
      { pillar: 'month', gan: monthGan },
      { pillar: 'day', gan: dayGan }
    ];
    const allZhis = [
      { pillar: 'year', zhi: yearZhi },
      { pillar: 'month', zhi: monthZhi },
      { pillar: 'day', zhi: dayZhi }
    ];
    if (!isUnknownTime && timeGan && timeZhi) {
      allGans.push({ pillar: 'time', gan: timeGan });
      allZhis.push({ pillar: 'time', zhi: timeZhi });
    }

    const relations = checkRelations(pillars);
    const shinsals = calculateShinsals(dayGan, dayZhi, yearZhi, allGans, allZhis);

    // 절기 정보
    const prevJie = lunarObj.getPrevJie();
    const nextJie = lunarObj.getNextJie();

    return {
      inputs: {
        birthYear: inputYear,
        birthMonth: inputMonth,
        birthDay: inputDay,
        birthHour: isUnknownTime ? null : inputHour,
        birthMinute: isUnknownTime ? null : inputMin,
        isUnknownTime: isUnknownTime,
        isLunar: isLunar,
        isLeapMonth: isLeapMonth,
        gender: gender,
        city: city,
        useSolarTime: useSolarTime,
        isDstApplied: isDst,
        totalOffsetMin: totalOffsetMin,
        adjustedDateString: `${finalYear}-${String(finalMonth).padStart(2,'0')}-${String(finalDay).padStart(2,'0')} ${String(finalHour).padStart(2,'0')}:${String(finalMin).padStart(2,'0')}`
      },
      solar: {
        year: solarObj.getYear(),
        month: solarObj.getMonth(),
        day: solarObj.getDay(),
        hour: solarObj.getHour(),
        minute: solarObj.getMinute(),
        fullString: solarObj.toFullString()
      },
      lunar: {
        year: lunarObj.getYear(),
        month: lunarObj.getMonth(),
        day: lunarObj.getDay(),
        fullString: lunarObj.toFullString(),
        isLeap: lunarObj.getMonth() < 0
      },
      solarTerms: {
        prevJie: { name: prevJie.getName(), solar: prevJie.getSolar().toFullString() },
        nextJie: { name: nextJie.getName(), solar: nextJie.getSolar().toFullString() }
      },
      pillars: pillars,
      wuxing: {
        count: wuxingCount,
        score: wuxingScore,
        totalChars: isUnknownTime ? 6 : 8
      },
      daYun: {
        isForward: isForward,
        startAge: daYuns[0] ? daYuns[0].startAge : yun.getStartYear() + 1,
        startYearDiff: yun.getStartYear(),
        startMonthDiff: yun.getStartMonth(),
        startDayDiff: yun.getStartDay(),
        list: daYuns
      },
      relations: relations,
      shinsals: shinsals
    };
  }

  // 외부 공개
  global.SajuCore = {
    GAN_INFO,
    ZHI_INFO,
    HIDDEN_GAN,
    KOREA_CITIES,
    getShiShen,
    get12Stage,
    checkSummerTime,
    calculateSaju
  };

})(typeof window !== 'undefined' ? window : this);
