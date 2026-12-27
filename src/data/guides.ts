import type { Guide } from "@/types";

export const guides: Guide[] = [
  {
    slug: "lg-puricare-filter-count",
    title: "LG 퓨리케어 360° 필터는 1개일까, 2개일까?",
    summary:
      "AS355NSNA와 AS355NSAH는 필터가 두 개, AS205NSJA는 한 개입니다. 필요한 수량과 실제로 주문할 묶음 수를 나눠 계산해 보세요.",
    category: "air-purifier",
    steps: [
      {
        title: "모델번호 마지막 두 글자까지 확인하세요",
        description:
          "LG전자 2025년 2월 카탈로그 기준으로 AS355NSNA와 AS355NGNA에는 M 필터가 2개씩 들어갑니다. AS355NSAH는 같은 AS355로 시작해도 기본 구성은 G 필터 2개입니다.",
      },
      {
        title: "같은 필터라도 장착 수량은 달라요",
        description:
          "AS205NSJA와 AS205NGJA는 기본 G 필터를 한 개씩 사용합니다. 두 대의 필터 이름이 같아도 각 제품의 장착 수량을 따로 더해야 합니다.",
      },
      {
        title: "필터 개수와 주문 수량을 구분하세요",
        description:
          "두 개를 모두 교체한다면 1개입 상품은 두 묶음, 2개입 상품은 한 묶음이 필요합니다. 예를 들어 한 개에 5만 원, 두 개 세트에 9만 6천 원이라면 배송비가 같을 때 세트가 4천 원 저렴합니다. 예시 금액은 실제 판매가와 다릅니다.",
      },
    ],
    checklist: [
      "라벨에 적힌 전체 모델번호",
      "기본 장착 필터와 현재 판매 품번",
      "구성품 중 메인 필터의 수량과 배송비",
    ],
    cautions: [
      "‘2종 세트’에 메인 필터와 다른 액세서리가 하나씩 들어 있다면 메인 필터는 한 개입니다.",
      "출고 당시 명칭은 달라질 수 있습니다. 교체용 품번은 해당 모델의 적용 목록에서 다시 확인하세요.",
    ],
    models: ["lg-as355nsna", "lg-as355ngna", "lg-as355nsah", "lg-as205nsja", "lg-as205ngja"],
    references: [
      {
        label: "LG전자 2025년 2월 제품 카탈로그 111쪽",
        href: "https://www.lge.co.kr/kr/ebook/2025/february/elec/catImage/505/202502_elec_catalogue.pdf#page=111",
      },
    ],
  },
  {
    slug: "lg-as205nsja-g-m5",
    title: "AS205NSJA G 필터가 안 보일 때 M5 품번 확인하는 법",
    summary:
      "LG전자는 AS205NSJA용 G 필터를 찾는 고객에게 M5 필터 ADQ30041414를 안내했습니다. 기존 M 필터와 헷갈릴 때 확인할 항목을 정리했습니다.",
    category: "air-purifier",
    steps: [
      {
        title: "제품 라벨에서 AS205NSJA를 확인하세요",
        description:
          "기기 설명에 G 필터가 적혀 있어도 판매 화면에서는 명칭이 바뀔 수 있습니다. 여기서 다루는 LG전자 답변은 AS205NSJA에 한정됩니다.",
      },
      {
        title: "상품 옵션에서 ADQ30041414를 찾으세요",
        description:
          "2026년 8월 7일 LG전자 답변에는 M5 필터의 상품명 코드 PFSNLC01과 부품번호 ADQ30041414가 함께 나옵니다. 판매 제목에 여러 필터가 나열되면 최종 선택한 옵션의 번호를 확인하세요.",
      },
      {
        title: "M과 M5를 구분하세요",
        description:
          "같은 답변에서 LG전자는 기존 M 필터도 장착할 수 있지만 이 모델로 성능을 시험하지 않았다고 밝혔습니다. 해당 모델에 대한 시험 근거가 중요하다면 제조사가 지정한 교체품부터 확인하세요.",
      },
    ],
    checklist: [
      "AS205NSJA 모델명 일치",
      "품번 ADQ30041414와 주문 옵션 일치",
      "제품 한 대에 필요한 필터 1개",
    ],
    cautions: [
      "다른 G 필터 사용 모델에도 같은 변경이 적용된다고 단정하지 마세요.",
      "품번이 적힌 호환 제품과 제조사가 판매하는 정품은 구별해야 합니다.",
    ],
    models: ["lg-as205nsja"],
    references: [
      {
        label: "LG전자 고객지원 답변 · 2026년 8월 7일",
        href: "https://www.lge.co.kr/model/qna/qna-detail?modelId=MD10525835&questionNo=457112",
      },
      {
        label: "LG전자 M5 필터 상세 정보",
        href: "https://www.lge.co.kr/care-accessories/360-air-purifier/adq30041414",
      },
    ],
  },
  {
    slug: "roborock-s8-maxv-ultra-dust-bag",
    title: "로보락 S8 MaxV Ultra 먼지봉투와 본체 필터 구별하기",
    summary:
      "도크의 더스트백과 로봇 본체의 먼지통 필터는 쓰는 위치가 다릅니다. 교체 알림을 보고 어떤 부품을 사야 하는지 먼저 확인하세요.",
    category: "robot-vacuum",
    steps: [
      {
        title: "알림에 적힌 부품을 확인하세요",
        description:
          "도크에 모인 먼지를 버리려고 한다면 더스트백을 찾으세요. 로봇 내부의 먼지통에 끼우는 필터가 필요하다면 먼지통 필터 항목을 확인하세요. 봉투를 교체해도 본체 필터는 그대로 남습니다.",
      },
      {
        title: "MaxV의 V까지 대조하세요",
        description:
          "로보락은 S8 Max Ultra와 S8 MaxV Ultra를 각각 별도 제품으로 안내합니다. 판매 제목에 S8만 적혀 있다면 상세 적용 목록에서 자신의 모델 전체 이름과 도크 구성을 찾으세요.",
      },
      {
        title: "세트 속 봉투 개수만 따로 세세요",
        description:
          "브러시 2개, 필터 2개, 봉투 2개를 묶은 6개 세트라면 봉투 교체에 쓸 수 있는 수량은 2개입니다. 나머지 부품이 필요 없다면 봉투 단품 두 개의 배송비 포함 금액과 비교하세요.",
      },
    ],
    checklist: ["알림에 표시된 위치와 부품명", "도크 및 기기 모델명", "구매 옵션의 실제 봉투 개수"],
    cautions: [
      "제품 소개의 교체 예상 기간은 청소 빈도와 먼지량에 따라 달라집니다.",
      "두 모델의 이름이 비슷해도 호환 여부는 각 부품별 근거로 확인하세요.",
    ],
    models: ["roborock-s8-maxv-ultra"],
    references: [
      {
        label: "로보락 S8 MaxV Ultra 도크와 본체 기능",
        href: "https://kr.roborock.com/pages/roborock-s8-maxv-ultra",
      },
      {
        label: "로보락 S8 Max Ultra 모델 확인",
        href: "https://kr.roborock.com/pages/roborock-s8-max-ultra",
      },
    ],
  },
  {
    slug: "robot-vacuum-kit-cost",
    title: "로봇청소기 소모품 세트와 단품, 어느 쪽이 저렴할까?",
    summary:
      "봉투와 물걸레만 필요한데 브러시까지 살지 고민된다면, 다음 주문 전까지 쓸 수량만 놓고 비교하세요.",
    category: "robot-vacuum",
    steps: [
      {
        title: "집에 남은 수량을 먼저 빼세요",
        description:
          "다음 주문까지 먼지봉투 4개와 물걸레 2장이 필요하고 집에 봉투가 1개 남았다면 부족한 건 봉투 3개와 물걸레 2장입니다. 여분이 충분한 브러시의 가치는 이번 계산에서 제외합니다.",
      },
      {
        title: "단품 조합의 총액을 구하세요",
        description:
          "계산 예시로 봉투 3개 묶음이 1만 2천 원, 물걸레 2장이 8천 원이고 합배송비가 3천 원이면 필요한 수량을 채우는 데 2만 3천 원이 듭니다.",
      },
      {
        title: "세트에 빠진 부품 비용도 더하세요",
        description:
          "무료배송 1만 9천 원 세트에 봉투 2개와 물걸레 2장이 들어 있다면 봉투가 한 개 모자랍니다. 추가 봉투 한 개를 배송비 포함 5천 원에 구할 수 있다면 총액은 2만 4천 원입니다. 이 예시에서는 단품 조합이 1천 원 저렴합니다.",
      },
    ],
    checklist: [
      "필요 수량에서 남은 재고 빼기",
      "각 부품별로 모델과 호환 근거 확인하기",
      "모자란 수량과 추가 배송비 합산하기",
    ],
    cautions: [
      "계산에 사용한 가격과 수량은 가상의 예시입니다.",
      "본체와 도크에 쓰는 부품은 각자 적용 모델을 확인하세요.",
    ],
    models: ["roborock-s8-maxv-ultra", "dreame-x40-ultra"],
  },
  {
    slug: "find-model-number",
    title: "가전제품 모델명 찾는 방법",
    summary: "제품 라벨과 앱에서 정확한 모델 코드를 찾는 순서를 안내합니다.",
    category: "basics",
    steps: [
      {
        title: "제품 전원을 끄세요",
        description: "안전하게 제품을 이동하거나 뒤집을 수 있도록 전원을 분리합니다.",
      },
      {
        title: "정격 라벨을 찾으세요",
        description: "제품 뒷면, 바닥면, 필터 덮개 안쪽을 차례로 확인합니다.",
      },
      {
        title: "모델명과 제조번호를 구분하세요",
        description: "Model 또는 모델명 항목을 입력하고 Serial 번호는 제외합니다.",
      },
    ],
    checklist: [
      "영문과 숫자를 빠뜨리지 않았는지 확인",
      "색상 코드까지 포함",
      "하이픈은 그대로 입력해도 검색 가능",
    ],
    cautions: [
      "제조번호(S/N)를 모델명으로 입력하지 마세요.",
      "제품군 이름만으로는 정확한 소모품을 찾기 어렵습니다.",
    ],
  },
  {
    slug: "genuine-vs-compatible",
    title: "정품과 호환 소모품 비교",
    summary: "표기, 가격, 판매자 고지를 비교해 구매 판단에 필요한 기준을 정리합니다.",
    category: "basics",
    steps: [
      {
        title: "부품번호 확인",
        description: "정품 부품번호가 있다면 포장과 판매 페이지에서 같은지 확인합니다.",
      },
      {
        title: "호환 범위 확인",
        description: "판매자가 명시한 모델 코드가 내 제품과 완전히 일치하는지 확인합니다.",
      },
      {
        title: "교환 조건 확인",
        description: "개봉 후 반품 가능 여부와 필터 포장 상태를 확인합니다.",
      },
    ],
    checklist: ["모델 코드 완전 일치", "부품번호 확인", "판매자 고지 캡처"],
    cautions: ["‘범용’, ‘대부분 호환’ 같은 표현만으로 구매를 결정하지 마세요."],
  },
  {
    slug: "air-purifier-filter-guide",
    title: "공기청정기 필터 선택 가이드",
    summary: "집진, HEPA, 탈취, 프리필터의 차이와 확인 순서를 소개합니다.",
    category: "air-purifier",
    steps: [
      { title: "필터 구조 확인", description: "일체형인지 분리형인지 먼저 확인합니다." },
      {
        title: "필터 규격 확인",
        description: "제품 모델명뿐 아니라 기존 필터의 각인도 함께 확인합니다.",
      },
      {
        title: "관리 방식 확인",
        description: "세척 가능한 프리필터와 교체형 집진 필터를 구분합니다.",
      },
    ],
    checklist: ["일체형/분리형", "탈취 필터 포함 여부", "세척 가능 여부"],
    cautions: ["HEPA 등급 표기만 같아도 크기와 결합 방식이 다를 수 있습니다."],
  },
  {
    slug: "robot-vacuum-consumables",
    title: "로봇청소기 소모품 체크리스트",
    summary: "필터, 브러시, 먼지봉투, 물걸레 패드의 호환성을 확인합니다.",
    category: "robot-vacuum",
    steps: [
      {
        title: "본체와 스테이션 구분",
        description: "본체용 소모품과 자동비움 스테이션용 소모품을 나눠 확인합니다.",
      },
      {
        title: "세대 확인",
        description: "같은 시리즈라도 세대별 브러시 결합부가 다를 수 있습니다.",
      },
      {
        title: "세트 구성 확인",
        description: "필요한 수량과 구성품이 모두 포함됐는지 확인합니다.",
      },
    ],
    checklist: ["본체 모델 코드", "스테이션 모델 코드", "브러시 결합부", "패드 모양"],
    cautions: ["시리즈 이름이 같아도 Plus, Ultra 등 세부 모델에 따라 다를 수 있습니다."],
  },
  {
    slug: "replacement-cycle",
    title: "소모품 교체주기 판단법",
    summary: "고정된 기간보다 사용 환경과 제품 상태를 함께 보는 방법을 안내합니다.",
    category: "maintenance",
    steps: [
      { title: "앱 알림 확인", description: "제조사 앱이 제공하는 잔여 수명 정보를 참고합니다." },
      { title: "외관 확인", description: "변색, 냄새, 손상, 흡입력 저하를 확인합니다." },
      {
        title: "사용 환경 반영",
        description: "반려동물, 미세먼지, 사용 빈도에 따라 주기를 조정합니다.",
      },
    ],
    checklist: ["흡입력 저하", "이상 냄새", "세척 후에도 남는 오염", "브러시 변형"],
    cautions: ["표시된 교체주기는 일반적인 예시이며 제조사 지침이 우선입니다."],
  },
];
