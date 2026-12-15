/**
 * app.js
 * 정통 사주 명리학 분석 서비스 프런트엔드 UI 컨트롤러
 */

(function() {
  'use strict';

  // 현재 계산된 전역 사주 데이터 및 분석 결과
  let currentSajuData = null;
  let currentAnalysis = null;
  let selectedDaYunIndex = 1;

  document.addEventListener('DOMContentLoaded', initApp);

  function initApp() {
    setupFormEvents();
    setupTabEvents();
    setupPresetButtons();
    setupModalEvents();
    setupYearPicker();
    setupAiEvents();

    // 초기 실행: 기본값(오늘 또는 대표 사주)으로 자동 1회 계산
    calculateAndRender();
  }

  // 1. 폼 이벤트 핸들러
  function setupFormEvents() {
    const form = document.getElementById('sajuForm');
    const isUnknownCheck = document.getElementById('isUnknownTime');
    const birthHour = document.getElementById('birthHour');
    const birthMinute = document.getElementById('birthMinute');
    const isLunarRadios = document.querySelectorAll('input[name="calendarType"]');
    const leapContainer = document.getElementById('leapMonthContainer');
    const advToggle = document.getElementById('advSettingsToggle');
    const advPanel = document.getElementById('advPanel');

    // 시간 모름 토글
    isUnknownCheck.addEventListener('change', (e) => {
      birthHour.disabled = e.target.checked;
      birthMinute.disabled = e.target.checked;
      if (e.target.checked) {
        birthHour.style.opacity = '0.4';
        birthMinute.style.opacity = '0.4';
      } else {
        birthHour.style.opacity = '1';
        birthMinute.style.opacity = '1';
      }
    });

    // 양력 / 음력 라디오
    isLunarRadios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        document.querySelectorAll('.radio-btn[data-cal]').forEach(b => b.classList.remove('active'));
        e.target.closest('.radio-btn').classList.add('active');
        if (e.target.value === 'lunar') {
          leapContainer.style.display = 'flex';
        } else {
          leapContainer.style.display = 'none';
        }
      });
    });

    // 성별 라디오
    document.querySelectorAll('input[name="gender"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        document.querySelectorAll('.radio-btn[data-gender]').forEach(b => b.classList.remove('active'));
        e.target.closest('.radio-btn').classList.add('active');
      });
    });

    // 고급 설정 아코디언
    advToggle.addEventListener('click', () => {
      advPanel.classList.toggle('open');
      const isOpen = advPanel.classList.contains('open');
      advToggle.innerHTML = isOpen ? '▲ 상세 천문/보정 설정 접기' : '▼ 상세 천문/보정 설정 (진태양시, 서머타임, 야자시)';
    });

    // 폼 제출
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      calculateAndRender();
    });
  }

  // 2. 탭 전환
  function setupTabEvents() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const targetPane = document.getElementById(target);
        if (targetPane) targetPane.classList.add('active');
      });
    });
  }

  // 3. 프리셋 버튼
  function setupPresetButtons() {
    const presets = {
      preset1: { year: 1990, month: 5, day: 20, hour: 14, min: 30, unknown: false, cal: 'solar', gender: 'male', city: 'seoul' },
      preset2: { year: 1985, month: 2, day: 4, hour: 16, min: 0, unknown: false, cal: 'solar', gender: 'female', city: 'seoul' },
      preset3: { year: 1998, month: 11, day: 12, hour: 12, min: 0, unknown: true, cal: 'solar', gender: 'male', city: 'busan' }
    };

    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const pKey = btn.dataset.preset;
        const p = presets[pKey];
        if (!p) return;

        document.getElementById('birthYear').value = p.year;
        document.getElementById('birthMonth').value = p.month;
        document.getElementById('birthDay').value = p.day;
        document.getElementById('birthHour').value = p.hour;
        document.getElementById('birthMinute').value = p.min;
        
        const isUnknownCheck = document.getElementById('isUnknownTime');
        isUnknownCheck.checked = p.unknown;
        isUnknownCheck.dispatchEvent(new Event('change'));

        const calRadio = document.querySelector(`input[name="calendarType"][value="${p.cal}"]`);
        if (calRadio) {
          calRadio.checked = true;
          calRadio.dispatchEvent(new Event('change'));
        }

        const genRadio = document.querySelector(`input[name="gender"][value="${p.gender}"]`);
        if (genRadio) {
          genRadio.checked = true;
          genRadio.dispatchEvent(new Event('change'));
        }

        document.getElementById('birthCity').value = p.city;
        calculateAndRender();
      });
    });
  }

  // 4. 세운 연도 선택기
  function setupYearPicker() {
    const select = document.getElementById('yearlySelect');
    if (!select) return;
    const currentYear = new Date().getFullYear();
    select.innerHTML = '';
    for (let y = currentYear - 5; y <= currentYear + 15; y++) {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = `${y}년 (${getYearSimpleGanZhi(y)})`;
      if (y === currentYear) opt.selected = true;
      select.appendChild(opt);
    }

    select.addEventListener('change', () => {
      if (currentSajuData && currentAnalysis) {
        renderYearlyFortune(select.value);
      }
    });
  }

  function getYearSimpleGanZhi(year) {
    if (typeof Solar !== 'undefined') {
      const s = Solar.fromYmdHms(year, 6, 1, 12, 0, 0);
      return s.getLunar().getYearInGanZhiExact();
    }
    return '';
  }

  // 5. 사주 계산 및 전체 렌더링
  function calculateAndRender() {
    const year = parseInt(document.getElementById('birthYear').value, 10);
    const month = parseInt(document.getElementById('birthMonth').value, 10);
    const day = parseInt(document.getElementById('birthDay').value, 10);
    const hour = parseInt(document.getElementById('birthHour').value, 10);
    const min = parseInt(document.getElementById('birthMinute').value, 10);
    const isUnknownTime = document.getElementById('isUnknownTime').checked;
    const isLunar = document.querySelector('input[name="calendarType"]:checked').value === 'lunar';
    const isLeapMonth = document.getElementById('isLeapMonth').checked;
    const gender = document.querySelector('input[name="gender"]:checked').value;
    const cityKey = document.getElementById('birthCity').value;
    const useSolarTime = document.getElementById('useSolarTime').checked;
    const subNightHourType = document.getElementById('subNightHourType').value;

    try {
      const sajuData = SajuCore.calculateSaju({
        birthYear: year,
        birthMonth: month,
        birthDay: day,
        birthHour: hour,
        birthMinute: min,
        isUnknownTime: isUnknownTime,
        isLunar: isLunar,
        isLeapMonth: isLeapMonth,
        gender: gender,
        cityKey: cityKey,
        useSolarTime: useSolarTime,
        subNightHourType: subNightHourType
      });

      const analysis = AnalysisEngine.analyzeStrengthAndYongsin(sajuData);
      const readings = AnalysisEngine.generateThematicReadings(sajuData, analysis);

      currentSajuData = sajuData;
      currentAnalysis = analysis;
      currentAnalysis.readings = readings;

      // 렌더링 파이프라인
      renderSummaryBadge(sajuData, analysis);
      renderPillarsTable(sajuData);
      renderWuxingAndOverview(sajuData, analysis);
      renderDaYunTimeline(sajuData);
      renderYearlyFortune(document.getElementById('yearlySelect')?.value || new Date().getFullYear());
      renderThematicReadings(readings);
      renderAiPreview(sajuData, analysis);

      // 결과 화면 보이기
      document.getElementById('resultsContainer').classList.add('active');
    } catch (err) {
      console.error(err);
      alert('사주 계산 중 오류가 발생했습니다: ' + err.message);
    }
  }

  // 상단 메타 배지
  function renderSummaryBadge(sajuData, analysis) {
    const metaContainer = document.getElementById('chartMetaBadge');
    if (!metaContainer) return;
    const p = sajuData.pillars;
    const isUnknown = sajuData.inputs.isUnknownTime;

    metaContainer.innerHTML = `
      <div class="meta-item">출생 양력: <strong>${sajuData.solar.year}년 ${sajuData.solar.month}월 ${sajuData.solar.day}일 ${isUnknown ? '시간 미상' : `${sajuData.solar.hour}시 ${sajuData.solar.minute}분`}</strong></div>
      <div class="meta-item">출생 음력: <strong>${sajuData.lunar.fullString.split(' ')[0]} ${sajuData.lunar.isLeap ? '(윤달)' : ''}</strong></div>
      <div class="meta-item">일원: <strong>${p.day.gan}(${SajuCore.GAN_INFO[p.day.gan].elemKr})</strong></div>
      <div class="meta-item">격국: <strong>${analysis.gyeokguk.name}</strong></div>
      <div class="meta-item">신강약: <strong>${analysis.strength.type}</strong></div>
      <div class="meta-item">용신: <strong>${analysis.yongsin.primaryKr}</strong> (희신: ${analysis.yongsin.heesinKr})</div>
      <div class="meta-item">시간보정: <strong>${sajuData.inputs.useSolarTime ? `진태양시(${sajuData.inputs.totalOffsetMin}분 보정)` : '표준시'}</strong></div>
    `;
  }

  // 사주 원국표 렌더링
  function renderPillarsTable(sajuData) {
    const p = sajuData.pillars;
    const order = ['time', 'day', 'month', 'year']; // 시주, 일주, 월주, 년주

    // 1) 천간 십성
    order.forEach(col => {
      const cell = document.getElementById(`shishenGan_${col}`);
      const pil = p[col];
      if (cell) {
        if (pil.unknown) {
          cell.textContent = '未詳';
        } else {
          cell.textContent = pil.shiShenGan?.name || '-';
        }
      }
    });

    // 2) 천간 글자
    order.forEach(col => {
      const cell = document.getElementById(`ganBadge_${col}`);
      const pil = p[col];
      if (cell) {
        if (pil.unknown) {
          cell.className = 'elem-badge unknown';
          cell.textContent = '時';
          cell.onclick = () => showModal('시주 미상', '출생 시간을 모르는 경우 시주를 추측하지 않고 미상(時柱 未詳)으로 처리하여 3주(연, 월, 일 6글자)를 기반으로 신뢰성 있게 분석합니다.');
        } else {
          const info = pil.ganInfo;
          cell.className = `elem-badge ${info.element}`;
          cell.textContent = pil.gan;
          cell.onclick = () => showModal(`${info.hanja} (${info.hangul}) - ${info.desc}`, `${info.desc}\n\n사주에서 ${pil.name}의 천간은 사회적 모습과 드러난 이상, 지향하는 가치관을 상징합니다.`);
        }
      }
    });

    // 3) 지지 글자
    order.forEach(col => {
      const cell = document.getElementById(`zhiBadge_${col}`);
      const pil = p[col];
      if (cell) {
        if (pil.unknown) {
          cell.className = 'elem-badge unknown';
          cell.textContent = '支';
          cell.onclick = () => showModal('시지 미상', '출생 시간이 입력되지 않아 시지 역시 미상으로 처리되었습니다.');
        } else {
          const info = pil.zhiInfo;
          cell.className = `elem-badge ${info.element}`;
          cell.textContent = pil.zhi;
          cell.onclick = () => showModal(`${info.hanja} (${info.hangul}) - ${info.animal}띠`, `오행: ${info.elemKr} / 계절: ${info.season} / 시간대: ${info.timeRange}\n\n${pil.name}의 지지는 현실의 환경, 육체, 실질적인 활동 무대를 상징합니다.`);
        }
      }
    });

    // 4) 지지 십성
    order.forEach(col => {
      const cell = document.getElementById(`shishenZhi_${col}`);
      const pil = p[col];
      if (cell) {
        if (pil.unknown) {
          cell.textContent = '-';
        } else {
          cell.textContent = pil.shiShenZhi?.name || '-';
        }
      }
    });

    // 5) 지장간
    order.forEach(col => {
      const box = document.getElementById(`hiddenGans_${col}`);
      const pil = p[col];
      if (box) {
        box.innerHTML = '';
        if (pil.unknown) {
          box.innerHTML = '<span class="hidden-item">미상</span>';
        } else {
          pil.hiddenGan.forEach(h => {
            const item = document.createElement('div');
            item.className = 'hidden-item';
            item.innerHTML = `<span>${h.gan}(${h.shiShen ? h.shiShen.name : '-'})</span><span>${h.type}</span>`;
            item.onclick = (e) => {
              e.stopPropagation();
              showModal(`지장간 ${h.gan} (${h.type})`, `${pil.zhi} 속에 숨겨진 천간 기운으로, 십성 [${h.shiShen ? h.shiShen.name : '-'}]의 잠재적 재능과 내면 심리를 나타냅니다.`);
            };
            box.appendChild(item);
          });
        }
      }
    });

    // 6) 십이운성
    order.forEach(col => {
      const cell = document.getElementById(`stage12_${col}`);
      const pil = p[col];
      if (cell) {
        if (pil.unknown) {
          cell.textContent = '-';
        } else {
          cell.textContent = pil.stage12?.name || '-';
          cell.onclick = () => showModal(`12운성: ${pil.stage12?.name}(${pil.stage12?.hanja})`, `일간 [${p.day.gan}]이 ${pil.name} 지지 [${pil.zhi}]를 만났을 때의 기운 상태를 나타내는 포태법입니다.`);
        }
      }
    });
  }

  // 오행 분포 및 종합 분석 카드
  function renderWuxingAndOverview(sajuData, analysis) {
    const scores = sajuData.wuxing.score;
    const counts = sajuData.wuxing.count;
    const elems = [
      { key: 'wood', name: '목(木)', cls: 'wood' },
      { key: 'fire', name: '화(火)', cls: 'fire' },
      { key: 'earth', name: '토(土)', cls: 'earth' },
      { key: 'metal', name: '금(金)', cls: 'metal' },
      { key: 'water', name: '수(水)', cls: 'water' }
    ];

    const barsContainer = document.getElementById('wuxingBars');
    if (barsContainer) {
      barsContainer.innerHTML = '';
      elems.forEach(el => {
        const score = scores[el.key] || 0;
        const count = counts[el.key] || 0;
        const row = document.createElement('div');
        row.className = 'wuxing-bar-row';
        row.innerHTML = `
          <div class="wuxing-bar-name">${el.name}</div>
          <div class="wuxing-bar-track">
            <div class="wuxing-bar-fill ${el.cls}" style="width: ${Math.min(100, score)}%;"></div>
          </div>
          <div class="wuxing-bar-val">${score}점 (${count}자)</div>
        `;
        barsContainer.appendChild(row);
      });
    }

    // 신강/신약, 격국, 용신 내용
    document.getElementById('strengthVal').textContent = `${analysis.strength.type} (${analysis.strength.score}점)`;
    document.getElementById('strengthDesc').textContent = analysis.strength.summary;

    document.getElementById('gyeokgukVal').textContent = analysis.gyeokguk.name;
    document.getElementById('gyeokgukDesc').textContent = `${analysis.gyeokguk.desc} (출처: ${analysis.gyeokguk.source})`;

    document.getElementById('yongsinVal').textContent = `용신: ${analysis.yongsin.primaryKr} / 희신: ${analysis.yongsin.heesinKr}`;
    document.getElementById('yongsinDesc').textContent = analysis.yongsin.note;

    // 합충 및 신살
    const relBox = document.getElementById('relationsBox');
    if (relBox) {
      const rels = sajuData.relations;
      if (rels.length === 0) {
        relBox.innerHTML = '<span style="color:var(--text-muted)">원국 내 특별한 충극 없이 순탄하게 조화를 이룹니다.</span>';
      } else {
        relBox.innerHTML = rels.map(r => `<div class="feature-box" style="margin-top:6px;"><strong>[${r.type}]</strong> ${r.detail}</div>`).join('');
      }
    }

    const shinsalBox = document.getElementById('shinsalBox');
    if (shinsalBox) {
      const sins = sajuData.shinsals;
      if (sins.length === 0) {
        shinsalBox.innerHTML = '<span style="color:var(--text-muted)">특이 신살 없이 정통 십성 위주의 단정한 구조입니다.</span>';
      } else {
        shinsalBox.innerHTML = sins.map(s => `<div class="feature-box" style="margin-top:6px;"><strong style="color:var(--gold-light)">${s.name}</strong> (${s.pillar}): ${s.desc}</div>`).join('');
      }
    }
  }

  // 대운 타임라인 렌더링
  function renderDaYunTimeline(sajuData) {
    const listContainer = document.getElementById('dayunList');
    const metaContainer = document.getElementById('dayunMeta');
    if (!listContainer) return;

    const dy = sajuData.daYun;
    const currentAge = new Date().getFullYear() - sajuData.solar.year + 1; // 한국 세는나이

    metaContainer.innerHTML = `
      대운 방향: <strong>${dy.isForward ? '순행(順行)' : '역행(逆行)'}</strong> &nbsp;|&nbsp;
      대운수: <strong>${dy.startAge}세 기운</strong> (${dy.startYearDiff}년 ${dy.startMonthDiff}개월 후 첫 대운 시작)
    `;

    listContainer.innerHTML = '';
    dy.list.forEach((d, idx) => {
      const isCurrent = (currentAge >= d.startAge && currentAge <= d.endAge);
      const card = document.createElement('div');
      card.className = `dayun-card ${isCurrent ? 'current' : ''}`;
      card.innerHTML = `
        <div class="dayun-age">${d.startAge}세 ~</div>
        <div class="dayun-ganzhi">${d.ganZhi}</div>
        <div class="dayun-shishen">${d.shiShenGan?.name || ''}</div>
        <div class="dayun-year-range">${d.startYear}~${d.endYear}</div>
      `;

      card.onclick = () => {
        document.querySelectorAll('.dayun-card').forEach(c => c.style.borderColor = '');
        card.style.borderColor = 'var(--gold-light)';
        showDaYunDetailModal(d, sajuData);
      };

      listContainer.appendChild(card);
    });
  }

  function showDaYunDetailModal(d, sajuData) {
    const ganInfo = d.ganInfo;
    const zhiInfo = d.zhiInfo;
    const title = `${d.startAge}세 대운: ${d.ganZhi} (${d.startYear}년 ~ ${d.endYear}년)`;
    let content = `
      - 대운 천간: ${d.gan} (${ganInfo.elemKr}) / 십성: ${d.shiShenGan?.name || '-'}\n
      - 대운 지지: ${d.zhi} (${zhiInfo.elemKr}) / 십성: ${d.shiShenZhi?.name || '-'}\n
      - 십이운성: ${d.stage12?.name || '-'}\n\n
      [해당 대운 10년의 세운(유년) 흐름]:\n
    `;
    d.liuNians.forEach(ln => {
      content += `• ${ln.year}년(${ln.age}세): ${ln.ganZhi} (${ln.shiShenGan?.name || '-'})\n`;
    });
    showModal(title, content);
  }

  // 세운(유년) 분석 렌더링
  function renderYearlyFortune(year) {
    if (!currentSajuData || !currentAnalysis) return;
    const yResult = AnalysisEngine.analyzeYearlyFortune(year, currentSajuData, currentAnalysis);

    document.getElementById('yearlyGanzhiBadge').innerHTML = `
      <span>${yResult.year}년</span> 
      <span style="color:var(--gold-light)">[${yResult.ganZhi}]</span>
      <span style="font-size:0.9rem; font-weight:normal; color:var(--text-secondary)">(${yResult.shiShenGan?.name || ''} / ${yResult.shiShenZhi?.name || ''})</span>
    `;

    document.getElementById('yearlyOverallTone').textContent = yResult.overallTone;

    const interBox = document.getElementById('yearlyInteractionsBox');
    if (interBox) {
      if (yResult.interactions.length === 0) {
        interBox.textContent = '원국과의 극단적 충극 없이 평온하고 안정된 세운 흐름입니다.';
      } else {
        interBox.innerHTML = yResult.interactions.map(i => `• ${i.text}`).join('<br>');
      }
    }

    document.getElementById('yearlyCareerText').textContent = yResult.themes.academicAndCareer;
    document.getElementById('yearlyWealthText').textContent = yResult.themes.wealth;
    document.getElementById('yearlyRelationText').textContent = yResult.themes.relationship;
    document.getElementById('yearlyHealthText').textContent = yResult.themes.healthAndMind;
  }

  // 6대 테마별 풀이 카드 렌더링
  function renderThematicReadings(readings) {
    const list = [
      { key: 'personality', icon: '👤', r: readings.personality },
      { key: 'romance', icon: '💌', r: readings.romance },
      { key: 'marriage', icon: '💍', r: readings.marriage },
      { key: 'career', icon: '💼', r: readings.career },
      { key: 'wealth', icon: '💰', r: readings.wealth },
      { key: 'study', icon: '📚', r: readings.study }
    ];

    list.forEach(item => {
      const card = document.getElementById(`themeCard_${item.key}`);
      if (!card) return;
      const r = item.r;
      card.innerHTML = `
        <div class="theme-header">
          <div class="theme-icon">${item.icon}</div>
          <h3>${r.title}</h3>
        </div>
        <div class="theme-body">
          <p class="theme-summary">${r.summary}</p>
          <p style="margin-top:8px;">${r.content.replace(/\n/g, '<br>')}</p>
        </div>
        <div class="evidence-tags">
          ${r.evidences.map(e => `<span class="evidence-tag"><span>•</span> ${e}</span>`).join('')}
        </div>
      `;
    });
  }

  // AI 프리뷰/설정
  function renderAiPreview(sajuData, analysis) {
    const aiResultBox = document.getElementById('aiResultBox');
    if (aiResultBox && (!aiResultBox.dataset.hasCustomAi || aiResultBox.dataset.hasCustomAi === 'false')) {
      // API 키 없이도 규칙 엔진이 생성한 정밀 총평 리포트를 기본 출력!
      const p = sajuData.pillars;
      const gyeok = analysis.gyeokguk.name;
      const strength = analysis.strength.type;
      const yongsin = analysis.yongsin.primaryKr;

      aiResultBox.innerHTML = `
[정통 명리학 종합 분석 보고서]

1. 사주 원국 총평
내담자의 사주는 일간 ${p.day.gan}(${SajuCore.GAN_INFO[p.day.gan].elemKr})을 본원으로 하며, 월령의 기운에 따라 [${gyeok}]을 형성하고 있습니다.
원국의 세력 균형은 [${strength}] 상태로, 일간의 힘과 외부 환경 간의 균형이 조화롭게 갖추어져 있습니다.

2. 핵심 용신(用神) 및 개운 방향
- 핵심 용신: ${yongsin} (희신: ${analysis.yongsin.heesinKr})
- 조언: ${analysis.yongsin.note}
삶에서 중요한 의사결정을 내리거나 진로를 선택할 때, 용신의 기운을 북돋워 주는 환경(전문성 강화, 적절한 휴식, 사람과의 긍정적 소통)을 가까이하는 것이 개운의 핵심입니다.

3. 종합 제언
사주팔자는 정해진 숙명이 아니라 나라는 사람의 기본 설계도이자 일기예보입니다. 비가 올 것을 미리 알면 우산을 준비하듯, 강점은 살리고 부족한 기운은 보완함으로써 삶의 주도권을 능동적으로 펼쳐나가시기를 응원합니다.

*안내: 본 보고서는 사주 계산 규칙 엔진에 의해 정확하게 산출되었습니다. 별도의 OpenAI 또는 Gemini API 키를 입력하시면 1:1 맞춤형 심층 AI 해설을 실시간으로 추가 생성할 수 있습니다.*
      `.trim();
    }
  }

  // 6. AI 이벤트
  function setupAiEvents() {
    const aiBtn = document.getElementById('generateAiBtn');
    if (!aiBtn) return;

    aiBtn.addEventListener('click', async () => {
      const apiKey = document.getElementById('aiApiKey').value.trim();
      const aiProvider = document.getElementById('aiProviderSelect').value;
      const aiResultBox = document.getElementById('aiResultBox');

      if (!apiKey) {
        alert('API Key를 입력해 주세요. (키는 브라우저 외부로 전송되지 않으며 세션에서만 임시 사용됩니다)');
        return;
      }
      if (!currentSajuData || !currentAnalysis) {
        alert('먼저 사주 계산을 진행해 주세요.');
        return;
      }

      aiBtn.disabled = true;
      aiBtn.textContent = 'AI 심층 분석 생성 중...';
      aiResultBox.textContent = '인공지능이 계산 엔진의 사주팔자 데이터를 바탕으로 심층 명리학 리포트를 작성하고 있습니다. 잠시만 기다려 주세요...';

      try {
        const prompt = AiConsultant.buildPrompt(currentSajuData, currentAnalysis);
        let responseText = '';
        if (aiProvider === 'gemini') {
          responseText = await AiConsultant.requestGemini(apiKey, prompt);
        } else {
          responseText = await AiConsultant.requestOpenAI(apiKey, prompt);
        }
        aiResultBox.dataset.hasCustomAi = 'true';
        aiResultBox.textContent = responseText;
      } catch (e) {
        console.error(e);
        aiResultBox.textContent = `AI 생성 실패: ${e.message}\n(API Key가 유효한지 확인해 주십시오. 규칙 엔진의 기본 해석은 정상 작동합니다)`;
      } finally {
        aiBtn.disabled = false;
        aiBtn.textContent = 'AI 심층 리포트 생성하기';
      }
    });
  }

  // 7. 모달 이벤트
  function setupModalEvents() {
    const modal = document.getElementById('detailModal');
    const closeBtn = document.getElementById('modalCloseBtn');
    if (!modal) return;

    closeBtn.addEventListener('click', () => {
      modal.classList.remove('open');
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  }

  function showModal(title, content) {
    const modal = document.getElementById('detailModal');
    if (!modal) return;
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalContent').innerHTML = content.replace(/\n/g, '<br>');
    modal.classList.add('open');
  }

})();
