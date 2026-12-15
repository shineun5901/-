/**
 * ai-consultant.js
 * AI 명리학 심층 상담 모듈
 * - 철저한 규칙: AI가 사주팔자 자체를 계산하지 않고, 이미 검증된 계산 엔진의 결과 데이터를 기반으로만 자연어 해석을 진행함.
 * - API 키는 코드에 하드코딩되지 않으며, 사용자 로컬 세션에만 안전하게 보관됨.
 * - AI 연결이 없어도 내부 규칙 엔진의 정통 해석이 100% 완전하게 출력됨.
 */

(function(global) {
  'use strict';

  function buildPrompt(sajuData, analysis) {
    const p = sajuData.pillars;
    const dayGan = p.day.gan;
    const me = SajuCore.GAN_INFO[dayGan];

    const prompt = `
[역할 정의]
당신은 30년 경력의 정통 동양 명리학 학자이자 따뜻한 인생 조언가입니다.
아래에 제공된 [사주팔자 계산 엔진의 정밀 산출 데이터]를 바탕으로, 내담자를 위한 깊이 있고 신뢰감 넘치는 심층 사주 명리학 분석 보고서를 작성해 주세요.
*절대 주의: 아래 제공된 사주팔자와 계산 수치를 임의로 바꾸거나 새로 계산하지 마시고, 오직 이 계산 결과를 근거로만 해석해 주십시오.*

[1. 내담자 출생 및 사주 원국 정보]
- 양력 출생: ${sajuData.solar.fullString}
- 음력 출생: ${sajuData.lunar.fullString}
- 보정 설정: ${sajuData.inputs.useSolarTime ? '진태양시 보정 적용' : '표준시'} (${sajuData.inputs.city.name})
- 사주팔자 원국:
  * 년주: ${p.year.ganZhi} (${p.year.shiShenGan?.name || '편재'} / ${p.year.shiShenZhi?.name || ''}, 12운성: ${p.year.stage12?.name || ''})
  * 월주: ${p.month.ganZhi} (${p.month.shiShenGan?.name || '정관'} / ${p.month.shiShenZhi?.name || ''}, 12운성: ${p.month.stage12?.name || ''})
  * 일주: ${p.day.ganZhi} (일원 본인 / 배우자궁: ${p.day.shiShenZhi?.name || ''}, 12운성: ${p.day.stage12?.name || ''})
  * 시주: ${p.time.unknown ? '미상(時柱 未詳)' : `${p.time.ganZhi} (${p.time.shiShenGan?.name || ''} / ${p.time.shiShenZhi?.name || ''})`}

[2. 오행 세력 및 신강약·격국·용신 계산 결과]
- 일간 본질: ${dayGan}(${me.elemKr}, ${me.desc})
- 오행 점수: 목 ${sajuData.wuxing.score.wood}점, 화 ${sajuData.wuxing.score.fire}점, 토 ${sajuData.wuxing.score.earth}점, 금 ${sajuData.wuxing.score.metal}점, 수 ${sajuData.wuxing.score.water}점
- 신강/신약 판정: ${analysis.strength.type} (${analysis.strength.summary})
- 격국: ${analysis.gyeokguk.name} (${analysis.gyeokguk.source})
- 억부/조후 핵심 용신: ${analysis.yongsin.primaryKr} (희신: ${analysis.yongsin.heesinKr})
- 용신 해설: ${analysis.yongsin.note}
- 주요 신살: ${sajuData.shinsals.map(s => s.name).join(', ') || '특이 신살 없음'}
- 합충 관계: ${sajuData.relations.map(r => r.detail).join(' / ') || '충극 없는 조화'}

[보고서 작성 가이드라인]
1. 격조 있고 신뢰감 넘치는 어조(경어체)로 작성해 주세요.
2. 각 항목마다 어떤 명리학적 근거(일간, 격국, 용신, 합충 등)로 인해 이러한 풀이가 나왔는지 명확히 짚어주세요.
3. 결정론적 단정(예: 몇 살에 반드시 망한다/이혼한다 등)을 절대 피하고, 삶의 긍정적인 발전과 개운(開運)을 위한 현실적 조언을 제시해 주세요.
4. 다음 순서로 작성해 주세요:
   ① 사주 원국의 총평 및 본질적 그릇
   ② 타고난 성격과 숨겨진 잠재력
   ③ 사회적 성공을 위한 직업·커리어 전략
   ④ 재물 흐름과 자산 관리 지혜
   ⑤ 대인관계 및 사랑·가정운
   ⑥ 인생의 운을 극대화하는 개운법(開運法)
    `.trim();

    return prompt;
  }

  async function requestOpenAI(apiKey, prompt) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: '당신은 정통 동양 명리학 학자이자 따뜻한 카운슬러입니다.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7
      })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `OpenAI API 오류 (상태 코드: ${res.status})`);
    }
    const data = await res.json();
    return data.choices[0].message.content;
  }

  async function requestGemini(apiKey, prompt) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7 }
      })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Gemini API 오류 (상태 코드: ${res.status})`);
    }
    const data = await res.json();
    return data.candidates[0].content.parts[0].text;
  }

  global.AiConsultant = {
    buildPrompt,
    requestOpenAI,
    requestGemini
  };

})(typeof window !== 'undefined' ? window : this);
