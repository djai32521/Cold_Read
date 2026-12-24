// ?demo 전용: 가상의 회사 '빈상자' 원고와 사람이 미리 써 둔 예시 응답 (실시간 AI 생성 아님)
window.SAMPLE = {
  ko: `안녕하세요, 다회용 배송 상자를 만드는 빈상자입니다.
동네 가게는 택배를 보낼 때마다 종이 상자를 새로 삽니다.
저희 상자는 접어서 돌려보내면 40번까지 다시 쓸 수 있습니다.
시범 가게 12곳에서 포장 비용이 31% 줄었습니다.
이건 업계 최고의 혁신적인 물류 솔루션입니다.
회수는 기존 배송 기사님이 돌아가는 길에 맡아 주시고, 가게는 앱에서 버튼 하나만 누르면 되며, 고객은 문 앞에 접어 두기만 하면 끝나기 때문에 아무도 일이 늘지 않습니다.
아마 내년에는 수많은 가게로 빠르게 늘어날 것 같습니다.
다음 단계로 세 개 구의 가게 200곳에 상자를 놓으려고 합니다.
오늘 6개월 시범 운영 예산 8천만 원을 승인해 주시기를 요청합니다.`,
  en: `Hello, we are Emptybox, and we make reusable delivery boxes.
Every time a local shop ships an order, it buys another cardboard box.
Our box folds flat, comes back, and can be used up to 40 times.
Packing costs dropped 31% at 12 pilot shops.
This is the best and most revolutionary logistics solution.
Couriers collect the boxes on their way back, shops press one button in the app, and customers simply leave the folded box at the door, so nobody ends up with any extra work.
I think it will probably spread quickly to many shops next year.
Next, we want to place boxes in 200 shops across three districts.
Today we ask you to approve 60,000 dollars for a six-month pilot.`,
};
window.DEMO = {
  ko: {
    plan: [
      { i: 3, who: "investor", q: "31%는 12곳 평균입니까, 가장 잘된 가게 숫자입니까? 회수하다 잃어버린 상자 값도 포함했나요?", hint: "평균인지, 기간은 얼마인지, 분실 비용을 넣었는지 차례로 답하세요", strong: "12곳의 8주 평균이고 분실 상자 값까지 포함했습니다. 가장 낮은 가게는 14%였는데, 주문이 적어 회수가 늦었기 때문입니다.", score: 86, text: "평균과 가장 낮은 값을 함께 말해서 믿음이 갑니다." },
      { i: 4, who: "coach", q: "‘업계 최고’를 듣는 순간 청중이 팔짱을 껴요. 그 말 대신 보여 줄 장면이 있을까요?", hint: "실제 가게에서 본 한 장면을 떠올려 보세요", strong: "지난달 한 빵집은 상자를 한 번도 새로 사지 않았습니다. 그래서 ‘최고’ 대신 그 가게 이야기를 먼저 하겠습니다.", score: 90, text: "장면이 보여요. 이 문장을 원고에 그대로 넣으세요." },
      { i: 6, who: "exec", q: "‘늘어날 것 같다’로는 예산을 못 씁니다. 언제까지 몇 곳이고, 못 채우면 어떻게 하시겠습니까?", hint: "기한 + 목표 수 + 중단 조건", strong: "6월까지 200곳입니다. 3월에 80곳을 못 채우면 추가 제작을 멈추고 한 개 구에 집중하겠습니다.", score: 92, text: "중단 조건까지 있으니 결정하기 쉽습니다." },
    ],
    polish: {
      0: [["장면으로 시작", "어젯밤 동네 빵집은 상자 30개를 샀고, 그 상자는 오늘 전부 버려집니다.", "인사보다 문제를 먼저 보여 줍니다. 30개는 실제 확인한 숫자로 바꾸세요."]],
      4: [["과장 대신 결과", "한 번 산 상자로 마흔 번을 보냅니다.", "‘최고’라는 평가는 청중에게 맡깁니다."], ["비교로 말하기", "종이 상자는 한 번, 저희 상자는 마흔 번입니다.", "짧은 대비라 기억에 남습니다."]],
      5: [["세 문장으로", "기사님은 돌아가는 길에 상자를 걷습니다. 가게는 버튼 하나, 고객은 문 앞에 접어 두면 끝입니다. 아무도 일이 늘지 않습니다.", "숨 쉴 자리가 두 번 생깁니다."]],
      6: [["목표로 바꾸기", "내년 6월까지 가게 200곳으로 늘리겠습니다.", "추측을 약속으로 바꿉니다."]],
    },
    report: { head: "숫자는 충분합니다. ‘최고’와 ‘것 같습니다’만 빼면 됩니다.", good: ["시범 가게 12곳의 결과를 숫자로 보여 줬습니다.", "반박을 받았을 때 기한과 중단 조건으로 답했습니다.", "마지막 문장에서 금액과 기간을 분명히 요청했습니다."], fix: ["5번 문장의 ‘업계 최고의 혁신적인’을 빵집 사례로 바꾸세요.", "6번 문장은 세 문장으로 나누세요.", "첫 문장을 인사 대신 버려지는 상자 장면으로 시작하세요."], next: "상자 하나를 만들고 회수하는 데 드는 실제 비용은 얼마입니까?" },
  },
  en: {
    plan: [
      { i: 3, who: "investor", q: "Is 31% the average of all 12 shops or your best one? Does it include boxes that never came back?", hint: "Average or best, over how long, and whether losses are included", strong: "It is the eight-week average of all 12 shops, including lost boxes. The lowest was 14%, because that shop ships few orders.", score: 86, text: "Giving me the average and the worst case makes this credible." },
      { i: 4, who: "coach", q: "The moment you say “the best”, arms get folded. What scene could you show instead?", hint: "Think of one moment you saw in a real shop", strong: "Last month one bakery did not buy a single new box. So I will tell that story instead of saying “the best”.", score: 90, text: "Now I can see it. Put that line in the script." },
      { i: 6, who: "exec", q: "I can't budget for “probably”. How many shops by when, and what if you miss it?", hint: "Date + target + stop condition", strong: "200 shops by June. If we are below 80 in March, we will stop production and focus on one district.", score: 92, text: "A stop condition makes this easy to decide." },
    ],
    polish: {
      0: [["Open with a scene", "Last night the bakery on your street bought 30 boxes, and today all of them are trash.", "Shows the problem before the greeting. Replace 30 with a number you verified."]],
      4: [["Result over hype", "Buy one box, ship forty orders.", "Let the audience decide it is the best."], ["Use contrast", "A cardboard box works once. Ours works forty times.", "Short contrast is easy to remember."]],
      5: [["Three sentences", "Couriers collect boxes on the way back. Shops press one button, customers leave the box at the door. Nobody gets extra work.", "Gives you two places to breathe."]],
      6: [["Turn it into a goal", "We will reach 200 shops by next June.", "A promise instead of a guess."]],
    },
    report: { head: "The numbers are there. Drop “the best” and “probably”.", good: ["You showed results from 12 pilot shops.", "You answered pushback with a date and a stop condition.", "You closed with a clear amount and period."], fix: ["Replace “the best and most revolutionary” in line 5 with the bakery story.", "Split line 6 into three sentences.", "Open with the discarded boxes instead of a greeting."], next: "What does it really cost to make and collect one box?" },
  },
};
