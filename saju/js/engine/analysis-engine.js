/**
 * analysis-engine.js
 * 정통 명리학 심층 분석 엔진
 * - 신강/신약 정밀 판정 (득령, 득지, 득세 및 100점 가중치 점수)
 * - 격국(월령 투간 우선 원칙) 및 억부·조후·통관 용신 분석
 * - 일간 및 오행 계절성 심층 물상 해석
 * - 6대 핵심 테마별 상세 풀이 (성격, 연애, 결혼, 직업, 재물, 학업) + 명리학적 근거(Evidence) 명시
 * - 세운(유년) 인터랙티브 다이나믹 분석기
 */

(function(global) {
  'use strict';

  // 1. 10천간 일간 심층 물상 및 기질
  const DAY_GAN_ANALYSIS = {
    '甲': {
      title: '동량지목(棟樑之木) - 우뚝 솟은 큰 나무',
      essence: '갑목(甲木)은 대지를 뚫고 힘차게 솟아오르는 거목(巨木)과 같습니다. 우두머리 기질과 곧은 자존심, 굽히지 않는 기상을 지녔습니다.',
      personality: '원칙과 명분을 중시하며 남에게 지배당하기를 싫어합니다. 솔선수범하는 리더십과 개척정신이 뛰어나며, 겉으로는 강건하지만 내면에는 온정(仁)과 인정이 많습니다. 다만 고집이 세어 타협을 어려워할 수 있으므로 유연성을 기르는 것이 성공의 열쇠입니다.',
      seasonAspect: {
        spring: '봄에 태어나면 생명력이 왕성하여 학업과 창의적 분야에서 두각을 나타냅니다.',
        summer: '여름에 태어나면 화(火)가 강해 재능을 밖으로 마음껏 발산하나 수(水)의 윤택함이 필요합니다.',
        autumn: '가을에 태어나면 금(金)의 절제를 받아 단단한 재목으로 다듬어지는 시련과 성취가 따릅니다.',
        winter: '겨울에 태어나면 추위를 견디는 인내심이 강하며 화(火)의 온기를 만나야 결실을 맺습니다.'
      }
    },
    '乙': {
      title: '화초지목(花草之木) - 끈질긴 생명력의 화초와 담쟁이',
      essence: '을목(乙木)은 바람에 흔들려도 결코 꺾이지 않는 부드러운 풀꽃과 덩굴나무와 같습니다. 환경 적응력과 유연함의 대명사입니다.',
      personality: '친화력이 뛰어나고 대인관계가 원만하며, 겉으로는 부드러우나 내면은 매우 현실적이고 실속을 챙기는 외유내강형입니다. 어떤 척박한 환경에서도 살아남는 생존력과 임기응변이 뛰어납니다. 과도한 눈치나 실리 추구로 비치지 않도록 신뢰를 유지하는 것이 좋습니다.',
      seasonAspect: {
        spring: '봄의 을목은 꽃망울을 터뜨리듯 재기발랄함과 예술적 감각이 돋보입니다.',
        summer: '여름의 을목은 햇살 아래 번성하듯 열정적이나 수분이 마르지 않도록 관리가 필요합니다.',
        autumn: '가을의 을목은 결실의 가을바람에 단단해지며 내실 있는 전문성을 구축합니다.',
        winter: '겨울의 을목은 따스한 봄을 기다리는 지혜와 깊은 인내심을 품고 있습니다.'
      }
    },
    '丙': {
      title: '태양지화(太陽之火) - 세상을 비추는 밝은 태양',
      essence: '병화(丙火)는 하늘에 높이 뜬 태양처럼 만물에 빛과 에너지를 골고루 나누어주는 기운입니다. 솔직담백하고 정열적입니다.',
      personality: '비밀이 없고 뒤끝이 깔끔하며 매사 적극적이고 화끈합니다. 불의를 보면 참지 못하며 공명정대함을 추구합니다. 직관력과 표현력이 뛰어나 대중 앞에 서는 일에 능합니다. 다만 성격이 급하거나 감정의 기복이 드러나기 쉬우므로 차분한 이성을 유지하는 것이 중요합니다.',
      seasonAspect: {
        spring: '봄의 병화는 만물을 소생시키는 따스한 빛으로 모든 이에게 환영받는 존재입니다.',
        summer: '여름의 병화는 너무 뜨거워 주변을 건조하게 할 수 있으니 수(水)로 조후를 맞추어야 귀합니다.',
        autumn: '가을의 병화는 곡식을 익히는 성숙한 지혜를 발휘하며 결실을 돕습니다.',
        winter: '겨울의 병화는 눈 속의 태양처럼 그 존재 자체로 절대적인 가치와 희소성을 인정받습니다.'
      }
    },
    '丁': {
      title: '등촉지화(燈燭之火) - 어둠을 밝히는 촛불과 등대',
      essence: '정화(丁火)는 밤하늘의 별빛, 어둠 속을 밝히는 등대나 은은한 모닥불과 같습니다. 내면의 뜨거운 열정과 사색의 미학을 지녔습니다.',
      personality: '예의가 바르고 사려 깊으며 섬세한 감수성과 집중력을 자랑합니다. 한번 목표를 정하면 묵묵히 에너지를 집중하는 장인정신이 뛰어납니다. 헌신적이고 따뜻하지만 마음속에 서운함이나 불씨를 오래 간직할 수 있으므로 마음을 열고 털어놓는 것이 정신 건강에 좋습니다.',
      seasonAspect: {
        spring: '봄의 정화는 목(木)의 생조를 받아 학문과 아이디어가 무궁무진하게 샘솟습니다.',
        summer: '여름의 정화는 열기가 가득하여 조급해지기 쉬우니 차분한 금수(金水)의 조화가 길합니다.',
        autumn: '가을의 정화는 쇠를 녹여 기물을 만드는 대장장이처럼 현실적 결실을 훌륭히 완성합니다.',
        winter: '겨울의 정화는 혹한을 녹이는 구원투수처럼 사람들에게 없어서는 안 될 귀한 리더가 됩니다.'
      }
    },
    '戊': {
      title: '태산지토(泰山之土) - 우뚝 솟은 큰 산과 넓은 대지',
      essence: '무토(戊土)는 웅장한 태산이나 넓은 평원과 같습니다. 묵직한 중후함, 높은 포용력과 신용(信)을 상징합니다.',
      personality: '과묵하고 진중하며 타인의 비밀을 잘 지켜주어 주변에 사람이 모입니다. 흔들림 없는 뚝심과 중립적 조정 능력이 돋보입니다. 한 번 마음먹은 일은 끝까지 밀고 나가나, 변화에 다소 둔감하거나 고집불통으로 비칠 수 있으니 세상의 흐름을 수용하는 유연함이 필요합니다.',
      seasonAspect: {
        spring: '봄의 무토는 생명을 잉태하는 비옥한 산림으로 인망을 얻습니다.',
        summer: '여름의 무토는 메마르기 쉬우므로 시원한 비와 강물(水)을 만나야 풍요로워집니다.',
        autumn: '가을의 무토는 금을 품어 풍부한 광산처럼 알짜배기 재능을 발휘합니다.',
        winter: '겨울의 무토는 얼어붙은 대지이므로 따스한 불(火)을 만나야 활동성을 찾습니다.'
      }
    },
    '己': {
      title: '전원지토(田園之土) - 비옥한 전답과 포근한 흙',
      essence: '기토(己土)는 곡식과 작물을 길러내는 부드럽고 기름진 흙과 같습니다. 섬세함, 다재다능함, 자기관리를 상징합니다.',
      personality: '이해심이 넓고 실용적이며 어떤 사람과도 무난하게 어울리는 친화력을 가집니다. 기억력과 계산이 밝고 어머니처럼 주변을 보살피는 모성애적 기질이 있습니다. 생각이 너무 많아 우유부단해지거나 걱정을 사서 하는 경향이 있으니 과감한 결단력을 키우는 것이 좋습니다.',
      seasonAspect: {
        spring: '봄의 기토는 새싹을 길러내는 자애로운 교육자나 기획자의 면모를 보입니다.',
        summer: '여름의 기토는 가뭄을 조심해야 하니 수분(水) 공급이 필수적입니다.',
        autumn: '가을의 기토는 추수를 마친 대지처럼 알찬 성과를 창출하고 갈무리합니다.',
        winter: '겨울의 기토는 온실 속의 화원처럼 따뜻한 온기(火)가 있어야 결실을 맺습니다.'
      }
    },
    '庚': {
      title: '원석지금(原石之金) - 단단한 무쇠와 거대한 바위',
      essence: '경금(庚金)은 제련되지 않은 쇠붙이, 거대한 원석과 같습니다. 결단력, 의리, 개혁성과 강직함을 상징합니다.',
      personality: '의리가 두텁고 공과 사의 구분이 확실하며 맺고 끊음이 명확합니다. 불도저 같은 추진력으로 조직을 이끄는 카리스마가 있습니다. 불(火)로 달구어져야 훌륭한 칼이나 도구가 되듯 시련을 겪을수록 대성합니다. 지나친 직설이나 독단을 조심하고 타인의 감정을 헤아려야 합니다.',
      seasonAspect: {
        spring: '봄의 경금은 목(木)을 다듬는 도구로서 실리적인 재물 활동에 강점을 보입니다.',
        summer: '여름의 경금은 불에 의해 잘 제련되는 시기이므로 귀한 명예와 관직을 얻기 유리합니다.',
        autumn: '가을의 경금은 자기 기운이 가장 왕성하여 강력한 독립심과 권위를 갖춥니다.',
        winter: '겨울의 경금은 차가운 얼음칼과 같아 따뜻한 온기로 조후를 맞추어야 능력을 발휘합니다.'
      }
    },
    '辛': {
      title: '주옥지금(珠玉之金) - 찬란하게 빛나는 보석과 정밀한 메스',
      essence: '신금(辛金)은 이미 완벽하게 제련된 보석, 정밀한 바늘이나 칼날과 같습니다. 자존심, 깔끔함, 섬세한 심미안을 상징합니다.',
      personality: '두뇌가 명석하고 자존심과 품격을 목숨처럼 여깁니다. 섬세한 관찰력과 심미안이 뛰어나 예술, 전문직, 정밀 기술 분야에서 독보적입니다. 결벽증에 가까운 완벽주의가 있어 스스로를 피곤하게 하거나 타인에게 냉정하게 대할 수 있으니 너그러운 포용력이 성공의 밑거름이 됩니다.',
      seasonAspect: {
        spring: '봄의 신금은 꽃밭의 보석처럼 돋보이나 너무 많은 일에 휘둘리지 않도록 중심을 잡아야 합니다.',
        summer: '여름의 신금은 열기에 녹을 수 있으니 맑은 물(壬水)로 씻어내야 본연의 광채가 납니다.',
        autumn: '가을의 신금은 날카로움이 극에 달하여 전문 분야에서 최고의 권위를 인정받습니다.',
        winter: '겨울의 신금은 맑고 깨끗한 빙설처럼 고결하나 따뜻한 양기(丙火)의 조화가 절실합니다.'
      }
    },
    '壬': {
      title: '대해지수(大海之水) - 거침없이 흐르는 큰 바다와 강물',
      essence: '임수(壬水)는 광활한 대양, 도도히 흐르는 큰 강물과 같습니다. 지혜, 유연함, 거시적 통찰력과 자유로움을 상징합니다.',
      personality: '스케일이 크고 도량이 넓으며 매사 막힘없이 흐르는 융통성이 탁월합니다. 통찰력과 지혜가 깊어 큰 그림을 기획하고 이끄는 전략가입니다. 구속받는 것을 극도로 싫어하며 방랑벽이나 비밀을 품을 수 있습니다. 무토(戊土) 같은 둑이 있어 물길을 잡아주어야 범람하지 않고 거부가 됩니다.',
      seasonAspect: {
        spring: '봄의 임수는 만물을 적셔 자라게 하는 생명수로서 학술과 교육에 적합합니다.',
        summer: '여름의 임수는 대지를 식히는 감로수로서 세상의 귀한 환영을 받습니다.',
        autumn: '가을의 임수는 금의 생조를 받아 수원이 마르지 않으니 지속력이 뛰어납니다.',
        winter: '겨울의 임수는 바다와 같아 기세가 당당하나 토(土)의 제방과 화(火)의 온기가 필수입니다.'
      }
    },
    '癸': {
      title: '우로지수(雨露之水) - 대지를 촉촉이 적시는 단비와 이슬',
      essence: '계수(癸水)는 하늘에서 내리는 단비, 아침 이슬, 옹달샘과 같습니다. 총명함, 섬세한 공감능력과 유연한 친화력을 상징합니다.',
      personality: '머리 회전이 빠르고 직관력과 영감이 대단히 뛰어납니다. 조용히 스며들듯 사람의 마음을 얻는 부드러운 카리스마가 있습니다. 겉으로는 조용하지만 내면의 목표의식이 뚜렷합니다. 생각이 너무 깊어 소심해지거나 변덕이 생길 수 있으니 중심을 지키는 끈기가 필요합니다.',
      seasonAspect: {
        spring: '봄의 계수는 초목을 푸르게 키우는 봄비처럼 교육과 기획에서 꽃을 피웁니다.',
        summer: '여름의 계수는 더위를 식혀주는 단비로 만인의 사랑과 인기를 얻습니다.',
        autumn: '가을의 계수는 맑은 이슬처럼 지혜와 영감이 고결해집니다.',
        winter: '겨울의 계수는 눈보라와 같으므로 따뜻한 불(火)을 만나 얼지 않아야 길합니다.'
      }
    }
  };

  // 2. 신강 / 신약 및 격국·용신 판별 엔진
  function analyzeStrengthAndYongsin(sajuData) {
    const pillars = sajuData.pillars;
    const dayGan = pillars.day.gan;
    const dayZhi = pillars.day.zhi;
    const monthZhi = pillars.month.zhi;
    const meInfo = SajuCore.GAN_INFO[dayGan];
    const myElem = meInfo.element;

    // 나를 돕는 오행: 비겁(동일 오행), 인성(나를 생하는 오행)
    const IN_ELEM = { 'wood': 'water', 'fire': 'wood', 'earth': 'fire', 'metal': 'earth', 'water': 'metal' };
    const myInElem = IN_ELEM[myElem];

    // 1) 득령(得令) 판별 (월지가 비겁 또는 인성인가)
    const monthZhiElem = SajuCore.ZHI_INFO[monthZhi].element;
    const deungRyeong = (monthZhiElem === myElem || monthZhiElem === myInElem);

    // 2) 득지(得地) 판별 (일지 및 지지에 통근하였는가)
    // 통근 여부: 일지의 지장간에 일간과 같은 오행이나 인성이 있는가
    const dayHidden = SajuCore.HIDDEN_GAN[dayZhi] || [];
    const deungJi = dayHidden.some(h => {
      const e = SajuCore.GAN_INFO[h.gan].element;
      return e === myElem || e === myInElem;
    });

    // 3) 득세(得勢) 판별 (천간 및 지지 전체에서 비겁+인성의 점수 비중)
    const scores = sajuData.wuxing.score;
    const supportScore = (scores[myElem] || 0) + (scores[myInElem] || 0); // 비겁 + 인성
    const exhaustScore = 100 - supportScore; // 식상 + 재성 + 관성

    let strengthType = '중화(中和)';
    let strengthLevel = 'moderate';
    let strengthScore = supportScore;

    if (supportScore >= 68) {
      strengthType = '극왕(極旺) / 태강(太强)';
      strengthLevel = 'very_strong';
    } else if (supportScore >= 54) {
      strengthType = '신강(身强)';
      strengthLevel = 'strong';
    } else if (supportScore >= 46) {
      strengthType = '중화(中和)';
      strengthLevel = 'balanced';
    } else if (supportScore >= 32) {
      strengthType = '신약(身弱)';
      strengthLevel = 'weak';
    } else {
      strengthType = '극약(極弱) / 태약(太弱)';
      strengthLevel = 'very_weak';
    }

    // 4) 격국(格局) 판정
    // 월령 지장간(여기, 중기, 정기) 중 천간에 투간된 것을 우선 취격
    // 투간된 것이 없으면 월지 정기(본기)의 십성을 취격
    const monthHiddens = SajuCore.HIDDEN_GAN[monthZhi] || [];
    const exposedGans = [pillars.year.gan, pillars.month.gan];
    if (!pillars.time.unknown) exposedGans.push(pillars.time.gan);

    let gyeokCandidate = null;
    let gyeokSource = '월지 본기';

    // 정기부터 역순 혹은 투간 검사
    for (let i = monthHiddens.length - 1; i >= 0; i--) {
      const h = monthHiddens[i];
      if (exposedGans.includes(h.gan)) {
        const ss = SajuCore.getShiShen(dayGan, h.gan);
        if (ss) {
          gyeokCandidate = ss;
          gyeokSource = `월지 ${h.type}(${h.gan}) 투간`;
          break;
        }
      }
    }

    if (!gyeokCandidate) {
      const primaryHidden = monthHiddens.find(h => h.type === '정기') || monthHiddens[monthHiddens.length - 1];
      gyeokCandidate = SajuCore.getShiShen(dayGan, primaryHidden.gan);
      gyeokSource = `월지 정기(${primaryHidden.gan})`;
    }

    // 양인격 / 건록격 보정
    let gyeokName = gyeokCandidate.name + '격';
    if (gyeokCandidate.code === 'bi_jian') {
      gyeokName = '건록격(建祿格)';
    } else if (gyeokCandidate.code === 'ge_cai') {
      const yangGanList = ['甲', '丙', '戊', '庚', '壬'];
      gyeokName = yangGanList.includes(dayGan) ? '양인격(羊刃格)' : '월겁격(月劫格)';
    }

    // 5) 용신(用神) 분석: 억부용신 vs 조후용신
    // (1) 억부용신
    // 신강: 식상(설기) 또는 재성/관성(극)
    // 신약: 인성(생) 또는 비겁(도움)
    const GENERATES = { 'wood': 'fire', 'fire': 'earth', 'earth': 'metal', 'metal': 'water', 'water': 'wood' };
    const CONTROLS = { 'wood': 'earth', 'earth': 'water', 'water': 'fire', 'fire': 'metal', 'metal': 'wood' };
    const CONTROLLED_BY = { 'earth': 'wood', 'water': 'earth', 'fire': 'water', 'metal': 'fire', 'wood': 'metal' };

    let eokbuElem = '';
    let eokbuDesc = '';
    let heesinElem = '';

    const sikElem = GENERATES[myElem];
    const jaeElem = CONTROLS[myElem];
    const gwanElem = CONTROLLED_BY[myElem];

    if (strengthLevel === 'strong' || strengthLevel === 'very_strong') {
      // 신강 사주: 식상/재성/관성 중 원국에서 소통 가능한 오행을 용신으로 채택
      if ((scores[sikElem] || 0) > 0) {
        eokbuElem = sikElem;
        heesinElem = jaeElem;
        eokbuDesc = '신강한 기운을 자연스럽게 밖으로 발산하는 식상(食傷)을 용신으로 삼고, 재성(財星)을 희신으로 삼음';
      } else if ((scores[gwanElem] || 0) > 0) {
        eokbuElem = gwanElem;
        heesinElem = jaeElem;
        eokbuDesc = '강한 일간을 바르게 규율하는 관성(官星)을 용신으로 삼고, 관성을 돕는 재성을 희신으로 삼음';
      } else {
        eokbuElem = jaeElem;
        heesinElem = sikElem;
        eokbuDesc = '일간의 과도한 힘을 조절하는 재성(財星)을 용신으로 삼음';
      }
    } else if (strengthLevel === 'weak' || strengthLevel === 'very_weak') {
      // 신약 사주: 인성/비겁으로 보강
      if ((scores[myInElem] || 0) >= (scores[myElem] || 0)) {
        eokbuElem = myInElem;
        heesinElem = myElem;
        eokbuDesc = '약한 일간을 어머니처럼 품어주는 인성(印星)을 용신으로 삼고, 나를 돕는 비겁(比劫)을 희신으로 삼음';
      } else {
        eokbuElem = myElem;
        heesinElem = myInElem;
        eokbuDesc = '나와 뜻을 함께하는 형제·동료와 같은 비겁(比劫)을 용신으로 삼고 인성을 희신으로 삼음';
      }
    } else {
      // 중화 사주: 격국 또는 부족한 오행의 조화 중시
      eokbuElem = (scores[sikElem] || 0) >= (scores[jaeElem] || 0) ? sikElem : jaeElem;
      heesinElem = myInElem;
      eokbuDesc = '원국이 중화를 이루었으므로 흐름을 원활하게 돕는 유통 오행을 취용';
    }

    // (2) 조후용신 (여름생 수, 겨울생 화 등)
    let johuElem = null;
    let johuDesc = null;
    if (['巳', '午', '未'].includes(monthZhi)) {
      johuElem = 'water';
      johuDesc = '여름(巳午未月)에 출생하여 원국이 건조하고 뜨거우므로 시원하게 적셔주는 수(水) 오행이 조후용신입니다.';
    } else if (['亥', '子', '丑'].includes(monthZhi)) {
      johuElem = 'fire';
      johuDesc = '겨울(亥子丑月)에 출생하여 원국이 차갑게 얼어붙어 있으므로 따스한 온기를 전하는 화(火) 오행이 조후용신입니다.';
    }

    // (3) 종합 용신 판별 및 견해 가이드
    let finalYongsinElem = eokbuElem;
    let finalHeesinElem = heesinElem;
    let yongsinNote = '';

    if (johuElem && johuElem !== eokbuElem) {
      yongsinNote = `본 사주는 기운의 억누름과 부축을 중시하는 억부법(抑扶法)에서는 [${elemToKr(eokbuElem)}]을 중점 용신으로 보나, 계절적 한열건습을 해결하는 조후법(調候法)에서는 [${elemToKr(johuElem)}]의 쓰임이 대단히 시급합니다. 명리학파에 따라 억부와 조후의 우선순위 견해가 나뉠 수 있으므로 두 기운 모두에게 각별한 길신(吉神) 역할을 부여합니다.`;
    } else if (johuElem && johuElem === eokbuElem) {
      yongsinNote = `억부(신강약 조절)와 조후(계절적 조절)가 모두 [${elemToKr(finalYongsinElem)}]으로 일치하여, 의심의 여지 없이 확실하고 강력한 핵심 용신(用神)이 됩니다.`;
    } else {
      yongsinNote = `원국의 세력 균형을 맞추는 억부법에 따라 [${elemToKr(finalYongsinElem)}] 오행을 중심 용신으로 삼으며, 이를 돕는 [${elemToKr(finalHeesinElem)}]을 희신으로 봅니다.`;
    }

    return {
      strength: {
        type: strengthType,
        level: strengthLevel,
        score: strengthScore,
        supportScore: supportScore,
        exhaustScore: exhaustScore,
        deungRyeong: deungRyeong,
        deungJi: deungJi,
        summary: `득령(得令) ${deungRyeong ? '성공' : '미흡'}, 득지(得地) ${deungJi ? '성공' : '미흡'}, 비겁+인성 세력 ${supportScore}점 vs 식재관 세력 ${exhaustScore}점으로 최종 [${strengthType}] 상태로 판정됩니다.`
      },
      gyeokguk: {
        name: gyeokName,
        candidate: gyeokCandidate,
        source: gyeokSource,
        desc: getGyeokDesc(gyeokName)
      },
      yongsin: {
        primary: finalYongsinElem,
        primaryKr: elemToKr(finalYongsinElem),
        heesin: finalHeesinElem,
        heesinKr: elemToKr(finalHeesinElem),
        gisin: getGiSin(finalYongsinElem, finalHeesinElem),
        eokbuElem: eokbuElem,
        eokbuKr: elemToKr(eokbuElem),
        johuElem: johuElem,
        johuKr: johuElem ? elemToKr(johuElem) : '해당 없음(조후 평이)',
        note: yongsinNote
      }
    };
  }

  function elemToKr(elem) {
    const map = { 'wood': '목(木)', 'fire': '화(火)', 'earth': '토(土)', 'metal': '금(金)', 'water': '수(水)' };
    return map[elem] || elem;
  }

  function getGiSin(yongsin, heesin) {
    // 기신(용신을 극하는 오행)
    const CONTROLS = { 'wood': 'metal', 'fire': 'water', 'earth': 'wood', 'metal': 'fire', 'water': 'earth' };
    const gisin = CONTROLS[yongsin] || 'earth';
    return { elem: gisin, kr: elemToKr(gisin) };
  }

  function getGyeokDesc(gyeokName) {
    const descMap = {
      '정관격': '공정함과 명예, 원칙을 중시하는 품격 있는 관리자·리더의 격국입니다. 신뢰를 바탕으로 사회적 지위를 구축합니다.',
      '편관(칠살)격': '강력한 카리스마와 결단력, 위기 돌파력이 돋보이는 격국입니다. 과감한 도전과 전문 특수 분야에서 대성합니다.',
      '정재격': '성실함과 정밀한 수리 감각, 치밀한 계획성을 바탕으로 안정적인 자산을 구축하는 모범적인 격국입니다.',
      '편재격': '스케일이 큰 사업 감각, 뛰어난 투자 안목과 넓은 대인관계를 바탕으로 큰 재물을 유통하는 격국입니다.',
      '식신격': '온후한 성품과 다재다능한 창의력, 의식주의 풍요로움을 누리는 복록의 격국입니다. 전문 기술과 기획에 강합니다.',
      '상관격': '빛나는 아이디어, 뛰어난 언변과 예술적 감각으로 시대를 앞서가는 혁신가이자 스페셜리스트의 격국입니다.',
      '정인격': '깊은 학문성과 자애로운 품성, 도덕적 권위를 갖춘 스승이자 전략가의 격국입니다. 명예와 자격을 누립니다.',
      '편인격': '직관적 통찰력과 비상한 두뇌, 특수 전문 분야 및 예술·철학에서 독보적인 기량을 발휘하는 격국입니다.',
      '건록격(建祿格)': '주체성이 확고하고 자립심이 강하여 스스로의 힘으로 가문을 일으키고 자수성가하는 강직한 격국입니다.',
      '양인격(羊刃格)': '불굴의 투지와 강력한 카리스마를 지녀, 난세를 평정하거나 고도의 전문 권력을 쥐는 영웅적 격국입니다.'
    };
    for (const k in descMap) {
      if (gyeokName.includes(k)) return descMap[k];
    }
    return '원국의 오행과 십성이 절묘하게 조화되어 각자의 독특한 사회적 역할과 강점을 발휘하는 구조입니다.';
  }

  // 3. 6대 테마별 심층 풀이 생성 (반드시 명리학적 근거 항목 명시)
  function generateThematicReadings(sajuData, analysis) {
    const pillars = sajuData.pillars;
    const dayGan = pillars.day.gan;
    const dayZhi = pillars.day.zhi;
    const monthZhi = pillars.month.zhi;
    const gyeok = analysis.gyeokguk.name;
    const strength = analysis.strength.type;
    const yongsin = analysis.yongsin.primaryKr;
    const dayGanData = DAY_GAN_ANALYSIS[dayGan];

    // 지지 관계 및 신살 수집
    const rels = sajuData.relations;
    const shinsals = sajuData.shinsals;
    const dayShinsals = shinsals.filter(s => s.pillar === 'day').map(s => s.name);
    const hasCheoneul = shinsals.some(s => s.name.includes('천을귀인'));
    const hasMunchang = shinsals.some(s => s.name.includes('문창귀인'));
    const hasDohwa = shinsals.some(s => s.name.includes('도화살'));
    const hasYeogma = shinsals.some(s => s.name.includes('역마살'));
    const hasChung = rels.some(r => r.type.includes('충'));

    // 1) 타고난 기질과 성격
    const personality = {
      title: '타고난 기질과 성격의 본질',
      summary: `${dayGanData.title}. 일간 ${dayGan}(${SajuCore.GAN_INFO[dayGan].elemKr})의 고유 성정과 [${gyeok}], [${strength}] 구조가 결합되어 주체적이고 깊이 있는 성품을 형성합니다.`,
      content: `${dayGanData.essence} ${dayGanData.personality}\n원국이 [${strength}]의 균형을 이루고 있어 매사 행동에 주관이 뚜렷하며, [${gyeok}]의 영향으로 자신의 가치를 사회적으로 입증하고자 하는 내적 동기가 대단히 강합니다.`,
      strengths: `탁월한 추진력과 자존심, 신뢰성, 위기 상황에서의 회복 탄력성`,
      cautions: `자기주장이 너무 강해질 때 타인과의 타협이 늦어질 수 있으므로 유연한 경청의 태도가 운을 크게 틔웁니다.`,
      evidences: [
        `일간 [${dayGan}${SajuCore.GAN_INFO[dayGan].elemKr}] 본원 성정`,
        `월령 격국 [${gyeok}] 영향`,
        `원국 강약 [${strength}] (${analysis.strength.supportScore}점)`,
        `신살 [${dayShinsals.length ? dayShinsals.join(', ') : '자체 기운 청순'}]`
      ]
    };

    // 2) 연애운 (감정 표현, 매력 포인트, 소통 방식)
    const dohwaDesc = hasDohwa ? '원국에 매력의 상징인 도화(桃花)의 기운이 깃들어 대중과 이성의 시선을 자연스럽게 끕니다.' : '화려한 눈길보다는 은근하고 진솔한 태도로 깊은 신뢰를 쌓아가는 연애 스타일입니다.';
    const romance = {
      title: '연애운 및 감정의 교류',
      summary: `일지 배우자궁(${dayZhi})과 일간의 상호작용을 통해 본 애정관은 신뢰와 정서적 교감을 최우선으로 둡니다.`,
      content: `${dohwaDesc} 사랑을 시작할 때 가벼운 호기심보다는 상대방의 가치관과 진정성을 꼼꼼하게 살피는 편입니다. 마음에 드는 상대에게는 헌신적이고 깊은 정을 쏟으나, 자존심에 상처를 입으면 마음을 닫을 수 있으니 솔직한 대화로 서운함을 즉시 푸는 소통이 관계를 건강하게 지켜줍니다.`,
      recommendation: `마음을 솔직하게 표현하고 감정을 지레짐작하지 않는 열린 대화가 최고의 연애 비결입니다.`,
      evidences: [
        `일지 배우자궁 [${dayZhi}(${SajuCore.ZHI_INFO[dayZhi].elemKr})]의 십성: ${pillars.day.shiShenZhi ? pillars.day.shiShenZhi.name : '비견'}`,
        `도화/매력 성향: ${hasDohwa ? '도화살 보유' : '진중한 정관/정인 성향'}`,
        `일간 [${dayGan}]의 애정 표현 양식`
      ]
    };

    // 3) 결혼운 및 배우자 인연
    const spousePalace = pillars.day.shiShenZhi ? pillars.day.shiShenZhi.name : '본인과 대등한 인연';
    const marriage = {
      title: '결혼운 및 배우자궁(配偶者宮) 분석',
      summary: `일지(${dayZhi})에 자리 잡은 배우자궁과 관련 십성 분석 결과, 서로의 독립성을 존중해 주는 동반자적 결합이 가장 이상적입니다.`,
      content: `사주 명리학에서 일지(日支)는 내가 쉴 수 있는 가정이자 배우자의 자리입니다. 현재 배우자궁에는 [${spousePalace}]의 기운이 자리하여, 나에게 지적인 자극을 주거나 든든하게 받쳐주는 실속 있는 인연과 연이 깊습니다. 특정 나이에 정해진 운명이라기보다는, 스스로 사회적·정신적 기반을 안정적으로 닦았을 때 만나는 인연과의 결합이 가장 화목하고 오래 지속됩니다.`,
      guidance: `배우자를 경쟁 상대가 아닌 최고의 조력자로 대우하고 상호 존중할 때 가정이 더욱 번창합니다.`,
      evidences: [
        `일지 배우자궁 [${dayZhi}] 및 정기 십성 [${spousePalace}]`,
        `일지 십이운성 [${pillars.day.stage12 ? pillars.day.stage12.name : '장생'}]의 궁위 에너지`,
        `원국 내 합충 관계 [${hasChung ? '지지 충(沖) 존재로 상호 배려 필수' : '충극 없는 안정된 궁위'}]`
      ]
    };

    // 4) 직업 및 커리어운 (식상, 재성, 관성, 인성 조화)
    let careerField = '';
    if (gyeok.includes('관')) {
      careerField = '공공기관, 대기업, 법조/행정, 조직 관리, 전문 경영, 라이선스 기반 전문직';
    } else if (gyeok.includes('재')) {
      careerField = '금융, 자산운용, 무역/유통, 사업 경영, 데이터 분석, 실물 경제 분야';
    } else if (gyeok.includes('식') || gyeok.includes('상')) {
      careerField = 'IT/소프트웨어, R&D 연구개발, 미디어/콘텐츠 창작, 디자인, 전문 기술, 기획';
    } else if (gyeok.includes('인')) {
      careerField = '교육, 학문/연구, 기획/전략, 인문/상담, 문서 기반 전문 라이선스, 자문역';
    } else {
      careerField = '전문 기술 자립, 스타트업, 자유 전문직, 프로젝트 총괄 리더십';
    }

    const career = {
      title: '직업 및 커리어 발전 방향',
      summary: `[${gyeok}]의 본령과 용신 [${yongsin}]의 보좌를 받는 구조로, 명확한 전문 영역을 개척할 때 가장 강력한 성취를 이룹니다.`,
      content: `원국의 격국과 세력 분석에 따르면, 단순 반복적인 업무보다는 스스로 재량권을 가지고 전문성을 발휘할 수 있는 환경에 최적화되어 있습니다. 추천 직무 분야는 [${careerField}]입니다. 직장 내에서는 신뢰와 기획력으로 인정받으며, 경력이 쌓일수록 독립적인 전문가나 조직의 핵심 의사결정권자로 성장할 잠재력이 풍부합니다.`,
      advancement: `용신인 [${yongsin}]의 기운을 보완하는 교육, 네트워크 확장, 전문 자격 취득이 커리어 점프의 강력한 무기입니다.`,
      evidences: [
        `월령 격국 [${gyeok}] 본연의 직업적 적성`,
        `핵심 용신 [${yongsin}] 및 희신 [${analysis.yongsin.heesinKr}]`,
        hasMunchang ? '문창귀인 보유 (지적 창작 및 학문 연구 적합)' : '실무 중심의 치밀한 분석 역량'
      ]
    };

    // 5) 재물운 및 자산 관리 전략
    const wealth = {
      title: '재물운 및 자산 관리 조언',
      summary: `원국 내 재성(財星)과 식상(食傷)의 유통 구조를 바탕으로 분석한 결과, 단계적 축적과 체계적 분산 투자가 대길합니다.`,
      content: `사주 구조상 일확천금을 노리는 투기적인 방식보다는, 자신의 전문 분야와 커리어를 통하여 확실한 캐시카우(식상생재)를 확보하고 이를 안전 자산으로 전환하는 전략이 부를 극대화하는 정도(正道)입니다. 특히 대운에서 용신운([${yongsin}])이 도래할 때 자산의 규모가 획기적으로 확장될 수 있으니 평소 기초 체력과 금융 지식을 탄탄히 다져두어야 합니다.`,
      strategy: `무리한 단기 레버리지는 피하고, 장기적 가치 투자와 전문 커리어 수익의 선순환을 추구하십시오.`,
      evidences: [
        `오행별 재성/식상 세력 점수 분포`,
        `신강약 [${strength}]에 따른 재물 감당 능력 (재다신약 여부 배제)`,
        `대운 및 용신 [${yongsin}]의 유입 시기`
      ]
    };

    // 6) 학업 및 시험/취업운
    const study = {
      title: '학업 및 취업/시험 성취운',
      summary: `인성(印星)의 수용력과 관성(官星)의 집중력이 조화를 이루어 깊이 있는 연구와 시험 합격운에 유리합니다.`,
      content: `학업에 임할 때 단순 암기보다는 근본적인 원리를 이해하고 구조화할 때 학습 능률이 배가됩니다. ${hasMunchang ? '문창귀인(文昌貴人)이 원국에 포진하여 시험과 논문, 자격증 취득에 남다른 두각을 나타냅니다.' : '치밀한 계획과 꾸준한 반복 학습으로 목표한 시험을 돌파하는 저력이 있습니다.'} 취업이나 이직을 준비할 때에는 자신의 강점 포트폴리오를 구체적 데이터와 성과로 제시하는 전략이 면접관을 단숨에 사로잡습니다.`,
      method: `학습 환경을 차분하고 정돈되게 유지하고, 주기적인 모의시험으로 실전 감각을 유지하십시오.`,
      evidences: [
        `인성(지식 습득) 및 관성(집중/규율) 궁위 상태`,
        hasMunchang ? '문창귀인(文昌貴人)의 학문적 조력' : '정인/편인의 학술적 탐구 기운',
        `일간 [${dayGan}]의 지적 호기심과 이해 속도`
      ]
    };

    return {
      personality,
      romance,
      marriage,
      career,
      wealth,
      study
    };
  }

  // 4. 연도별 세운(유년) 상호작용 인터랙티브 분석기
  function analyzeYearlyFortune(targetYear, sajuData, analysis) {
    const yearInt = parseInt(targetYear, 10);
    // targetYear의 간지 계산 (Solar 기준)
    const midSolar = Solar.fromYmdHms(yearInt, 6, 15, 12, 0, 0);
    const midLunar = midSolar.getLunar();
    const yearGanZhi = midLunar.getYearInGanZhiExact();
    const yGan = yearGanZhi.charAt(0);
    const yZhi = yearGanZhi.charAt(1);

    const pillars = sajuData.pillars;
    const dayGan = pillars.day.gan;
    const dayZhi = pillars.day.zhi;
    const monthZhi = pillars.month.zhi;

    const seGanShiShen = SajuCore.getShiShen(dayGan, yGan);
    const seHidden = SajuCore.HIDDEN_GAN[yZhi] || [];
    const seZhiPrimary = seHidden.find(h => h.type === '정기') || seHidden[0];
    const seZhiShiShen = seZhiPrimary ? SajuCore.getShiShen(dayGan, seZhiPrimary.gan) : null;

    // 세운과 원국의 합/충/형 관계 검사
    const interactions = [];

    // 1) 천간 충합
    const GAN_HAP = { '甲己': '甲己合土', '乙庚': '乙庚合金', '丙辛': '丙辛合水', '丁壬': '丁壬合木', '戊癸': '戊癸合火' };
    const GAN_CHUNG = { '甲庚': '甲庚沖', '乙辛': '乙辛沖', '丙壬': '丙壬沖', '丁癸': '丁癸沖' };

    [pillars.year.gan, pillars.month.gan, pillars.day.gan].forEach((g, idx) => {
      const pName = ['년주', '월주', '일주'][idx];
      const p1 = yGan + g;
      const p2 = g + yGan;
      if (GAN_HAP[p1] || GAN_HAP[p2]) {
        interactions.push({ type: '천간합', text: `세운 천간 [${yGan}]이 ${pName} [${g}]와 합(${GAN_HAP[p1] || GAN_HAP[p2]})을 이루어 화합과 새로운 인연 형성` });
      }
      if (GAN_CHUNG[p1] || GAN_CHUNG[p2]) {
        interactions.push({ type: '천간충', text: `세운 천간 [${yGan}]이 ${pName} [${g}]와 충(${GAN_CHUNG[p1] || GAN_CHUNG[p2]})하여 환경 변화와 결단이 요구됨` });
      }
    });

    // 2) 지지 충합
    const ZHI_CHUNG = { '子午': '子午沖', '丑未': '丑未沖', '寅申': '寅申沖', '卯酉': '卯酉沖', '辰戌': '辰戌沖', '巳亥': '巳亥沖' };
    const ZHI_HAP = { '子丑': '子丑合', '寅亥': '寅亥合', '卯戌': '卯戌合', '辰酉': '辰酉合', '巳申': '巳申合', '午未': '午未合' };

    [pillars.year.zhi, pillars.month.zhi, pillars.day.zhi].forEach((z, idx) => {
      const pName = ['년지', '월지', '일지(배우자궁)'][idx];
      const p1 = yZhi + z;
      const p2 = z + yZhi;
      if (ZHI_HAP[p1] || ZHI_HAP[p2]) {
        interactions.push({ type: '지지육합', text: `세운 지지 [${yZhi}]가 ${pName} [${z}]와 육합을 이루어 협력과 안정을 도모` });
      }
      if (ZHI_CHUNG[p1] || ZHI_CHUNG[p2]) {
        interactions.push({ type: '지지육충', text: `세운 지지 [${yZhi}]가 ${pName} [${z}]와 충돌(${ZHI_CHUNG[p1] || ZHI_CHUNG[p2]})하여 이동, 이사, 역할 변화의 기운` });
      }
    });

    // 용신과의 부합성 검사
    const yongsin = analysis.yongsin.primary;
    const yGanElem = SajuCore.GAN_INFO[yGan].element;
    const yZhiElem = SajuCore.ZHI_INFO[yZhi].element;
    const isYongsinYear = (yGanElem === yongsin || yZhiElem === yongsin);

    // 테마별 가이드 문구
    let overallTone = isYongsinYear
      ? `길신(吉神)인 용신의 기운이 유입되어 적극적인 도전과 결실을 맺기에 대단히 유리한 해입니다.`
      : `내실을 다지고 차분하게 역량을 축적하며 리스크를 관리하는 지혜가 필요한 해입니다.`;

    return {
      year: yearInt,
      ganZhi: yearGanZhi,
      gan: yGan,
      zhi: yZhi,
      ganInfo: SajuCore.GAN_INFO[yGan],
      zhiInfo: SajuCore.ZHI_INFO[yZhi],
      shiShenGan: seGanShiShen,
      shiShenZhi: seZhiShiShen,
      isYongsinYear: isYongsinYear,
      overallTone: overallTone,
      interactions: interactions,
      themes: {
        academicAndCareer: isYongsinYear
          ? `새로운 프로젝트나 시험, 이직에 있어 긍정적인 평가와 도약의 기회가 열립니다.`
          : `기존 업무의 완성도를 높이고 철저한 검토로 실수를 줄이는 기본기 집중이 유리합니다.`,
        wealth: seGanShiShen?.category === '재성' || seZhiShiShen?.category === '재성'
          ? `재물 활동과 거래가 활발해지는 시기이나 욕심을 부리지 않고 정당한 수익을 지키는 관리가 핵심입니다.`
          : `불필요한 지출을 점검하고 안정적인 저축과 계획적인 소비를 유지하십시오.`,
        relationship: interactions.some(i => i.type.includes('합'))
          ? `새로운 귀인이나 협력 파트너를 만나 도움을 받기 좋은 인간관계의 운입니다.`
          : `오해를 방지하기 위해 대화에서 표현을 분명히 하고 상대방의 입장을 먼저 배려하십시오.`,
        healthAndMind: interactions.some(i => i.type.includes('충'))
          ? `심신의 긴장을 풀고 무리한 일정보다는 충분한 수면과 휴식을 챙기십시오.`
          : `마음의 평온을 유지하며 가벼운 운동과 취미로 일상의 활력을 돋우십시오.`
      }
    };
  }

  global.AnalysisEngine = {
    DAY_GAN_ANALYSIS,
    analyzeStrengthAndYongsin,
    generateThematicReadings,
    analyzeYearlyFortune
  };

})(typeof window !== 'undefined' ? window : this);
