/**
 * 비하인드 아틀리에 시드: 이스터에그·퀴즈
 *
 * ⚠️ 모두 [샘플]입니다. 팀이 도록·기관 자료로 사실을 확인한 뒤 고쳐 주세요.
 * ⚠️ x, y(그림 위 위치, 0~100%)는 지금 자리 표시 이미지 기준의 '대략적인' 위치입니다.
 *    실제 작품 이미지(저작권 만료·공공누리)를 public/artworks/ 에 넣은 뒤, 그 이미지에서 위치를 다시 맞춰 주세요.
 */
type Egg = { art: string; x: number; y: number; titleKo: string; titleEn: string; bodyKo: string; bodyEn: string; source?: "official" | "curated" | "user" };

export const easterEggs: Egg[] = [
  {
    art: "ssireum", x: 74, y: 85,
    titleKo: "[샘플] 구경꾼의 거꾸로 된 손", titleEn: "[Sample] The spectator's backwards hand",
    bodyKo: "오른쪽 아래, 몸을 뒤로 젖히고 앉은 구경꾼의 손을 자세히 보세요! 왼손이 있어야 할 자리에 엄지손가락이 반대로 된 오른손이 그려져 있다는 이야기가 유명해요. 화가의 실수일까요, 일부러 넣은 장난일까요?",
    bodyEn: "Look closely at the spectator leaning back at bottom right! Where his left hand should be, a right hand with the thumb reversed is drawn. A mistake, or a deliberate joke?",
  },
  {
    art: "ssireum", x: 16, y: 47,
    titleKo: "[샘플] 혼자 딴 데 보는 엿장수", titleEn: "[Sample] The candy seller looking away",
    bodyKo: "왼쪽에 엿판을 멘 소년을 보세요. 모두가 씨름판을 보는데 이 소년만 다른 곳을 보고 있어요. 경기보다 장사가 더 궁금했던 걸까요?",
    bodyEn: "Everyone watches the match except the young candy seller. Maybe business mattered more than wrestling?",
  },
  {
    art: "danoh", x: 22, y: 30,
    titleKo: "[샘플] 바위 뒤의 훔쳐보는 소년들", titleEn: "[Sample] The peeking boys behind the rock",
    bodyKo: "왼쪽 위 바위틈에 동자승 둘이 숨어서 몰래 구경하고 있어요. 그림 속 사람들은 모르는 '두 번째 관람객'이에요.",
    bodyEn: "Two young monks hide behind the rock at top left, secretly watching — the painting's 'second audience'.",
  },
  {
    art: "seodang", x: 80, y: 60,
    titleKo: "[샘플] 웃음 참는 친구들", titleEn: "[Sample] Friends holding back laughter",
    bodyKo: "오른쪽 아이들은 혼나는 친구를 보며 웃음을 참지 못하고 있어요. 지금 교실 풍경과 똑같죠?",
    bodyEn: "On the right, the other students grin as their friend gets scolded. Just like a classroom today.",
  },
  {
    art: "seodang", x: 32, y: 43,
    titleKo: "[샘플] 눈물 닦는 아이", titleEn: "[Sample] The boy wiping tears",
    bodyKo: "훈장님 앞에 앉은 아이가 눈물을 훔치고 있어요. 숙제를 안 해 왔을까요, 외우기를 틀렸을까요?",
    bodyEn: "The boy in front of the teacher wipes his tears. Forgot his homework, or failed a recitation?",
  },
  {
    art: "wolha", x: 22, y: 14,
    titleKo: "[샘플] 위가 볼록한 달", titleEn: "[Sample] A moon bulging upward",
    bodyKo: "보통 초승달과 달리 위쪽이 볼록해요. 월식을 그린 것이라는 해석도 있어요.",
    bodyEn: "Unlike a usual crescent, it bulges upward. Some read it as a lunar eclipse.",
  },
  {
    art: "wolha", x: 12, y: 40, source: "official",
    titleKo: "[샘플] 담벼락의 글귀", titleEn: "[Sample] The words on the wall",
    bodyKo: "'달빛 침침한 한밤중, 두 사람의 마음은 두 사람만 안다'는 뜻의 글귀가 적혀 있어요.",
    bodyEn: "It reads roughly: 'Deep at night under a dim moon, only the two know their hearts.'",
  },
  {
    art: "miindo", x: 50, y: 62,
    titleKo: "[샘플] 노리개를 만지는 손", titleEn: "[Sample] Fingers on the norigae",
    bodyKo: "여인이 치마끈의 노리개를 살짝 만지고 있어요. 수줍은 마음을 손끝으로 표현했다는 해석이 있어요.",
    bodyEn: "She lightly touches the norigae on her skirt string — some say it shows her shyness.",
  },
  {
    art: "inwang", x: 40, y: 58,
    titleKo: "[샘플] 비 갠 뒤의 안개", titleEn: "[Sample] Mist after the rain",
    bodyKo: "산허리에 낀 하얀 안개는 비가 막 그친 뒤의 모습이래요. 그래서 바위가 더 젖은 듯 진하게 보여요.",
    bodyEn: "The white mist around the mountain shows the moment right after rain, which makes the rocks look darker and wet.",
  },
  {
    art: "sehan", x: 83, y: 63,
    titleKo: "[샘플] 오래도록 잊지 말자", titleEn: "[Sample] Let us never forget each other",
    bodyKo: "그림 한쪽에 '오래도록 서로 잊지 말자'는 뜻의 도장이 찍혀 있다고 해요. 귀양 간 스승이 제자에게 보낸 마음이에요.",
    bodyEn: "A seal on the painting is said to mean 'Let us never forget each other' — a message from an exiled teacher to his student.",
  },
  {
    art: "chaekgeori", x: 50, y: 35,
    titleKo: "[샘플] 뒤틀린 책장", titleEn: "[Sample] The twisted bookshelf",
    bodyKo: "책장 칸마다 보는 방향이 달라요. 서양식 원근법과 우리식 표현이 섞여서 묘하게 입체적으로 보여요.",
    bodyEn: "Each shelf seems seen from a different angle — a mix of Western perspective and Korean style.",
  },
  {
    art: "hwangso", x: 38, y: 32,
    titleKo: "[샘플] 소의 눈빛", titleEn: "[Sample] The bull's eyes",
    bodyKo: "고개를 든 소의 눈을 보세요. 힘들어도 지지 않겠다는 듯한 눈빛이 화가 자신의 모습 같다고들 해요.",
    bodyEn: "Look at the raised head and eyes — many say the defiant gaze is the painter himself.",
  },
];

export const quizzes = [
  {
    art: "ssireum",
    questionKo: "[샘플] 씨름판의 엿장수 소년은 어디를 보고 있을까?",
    questionEn: "[Sample] Where is the young candy seller looking?",
    optionsKo: ["씨름판 한가운데", "씨름판이 아닌 다른 곳", "하늘의 새", "자기 엿판"],
    optionsEn: ["The center of the match", "Somewhere else, not the match", "A bird in the sky", "His candy tray"],
    answer: 1,
    explainKo: "모두가 씨름을 볼 때 엿장수만 다른 곳을 보고 있어요. 전시실 1의 〈씨름〉 액자에서 직접 찾아보세요!",
    explainEn: "While everyone watches, only the candy seller looks away. Find him in Room 1's 'Ssireum'!",
  },
  {
    art: "wolha",
    questionKo: "[샘플] 〈월하정인〉 속 달의 특징은?",
    questionEn: "[Sample] What's special about the moon in 'Lovers Under the Moon'?",
    optionsKo: ["둥근 보름달", "위쪽이 볼록한 달", "달이 두 개", "해와 달이 함께"],
    optionsEn: ["A full moon", "It bulges upward", "There are two moons", "Sun and moon together"],
    answer: 1,
    explainKo: "위쪽이 볼록한 달이라 월식을 그렸다는 해석도 있어요.",
    explainEn: "It bulges upward, so some think it shows a lunar eclipse.",
  },
  {
    art: "sehan",
    questionKo: "[샘플] 〈세한도〉에 찍힌 도장 '장무상망'의 뜻은?",
    questionEn: "[Sample] What does the seal on 'Sehando' mean?",
    optionsKo: ["오래도록 서로 잊지 말자", "겨울을 이겨 내자", "학문을 사랑하자", "집으로 돌아가자"],
    optionsEn: ["Let us never forget each other", "Endure the winter", "Love learning", "Let's go home"],
    answer: 0,
    explainKo: "귀양 간 스승 김정희가 변치 않은 제자에게 건넨 마음이 담겨 있어요.",
    explainEn: "It carries the exiled Kim Jeong-hui's gratitude to his loyal student.",
  },
  {
    art: "parksookeun",
    questionKo: "[샘플] ARTVERSE에서 박수근 작품 이미지를 볼 수 없는 이유는?",
    questionEn: "[Sample] Why can't you see Park Soo-keun's images on ARTVERSE?",
    optionsKo: ["작품이 사라져서", "저작권 보호 기간(사후 70년)이 남아서", "색이 바래서", "미술관이 문을 닫아서"],
    optionsEn: ["The works are lost", "Copyright still applies (70 years after death)", "The colors faded", "The museum closed"],
    answer: 1,
    explainKo: "박수근은 1965년에 세상을 떠나 2035년까지 저작권이 보호돼요. 그래서 이야기만 전하고, 실물은 미술관에서 만나요.",
    explainEn: "He died in 1965, so his works are protected until 2035. We share the stories; see the real works at the museum.",
  },
] as const;
