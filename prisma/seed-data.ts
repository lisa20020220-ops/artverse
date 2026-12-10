/**
 * ARTVERSE 시드 데이터
 *
 * ⚠️ 여기 있는 작품 세부 정보, 스토리, 전시 일정, 운영 시간, 주소는 모두 "샘플"입니다.
 *    사실과 다를 수 있으니 팀이 확인 후 고쳐 주세요.
 *    - 스토리 카드 제목에는 [샘플]이 붙어 있습니다.
 *    - Institution / Artwork / Exhibition 의 isSample=true 이면 화면에 '샘플' 표시가 붙습니다.
 *    - 작품 이미지는 public/artworks/ 아래의 자리 표시(placeholder) 이미지입니다.
 *      저작권 만료 작품이나 공공누리 이미지를 직접 받아 같은 파일 이름으로 교체하면 됩니다.
 */

export const institutions = [
  {
    key: "nmk",
    nameKo: "국립중앙박물관",
    nameEn: "National Museum of Korea",
    address: "서울 용산구 서빙고로 137",
    lat: 37.524,
    lng: 126.9804,
    hours: "10:00–18:00 (수·토 21:00까지), 1월 1일·설날·추석 휴관",
    homepage: "https://www.museum.go.kr",
    region: "서울",
    regionEn: "Seoul",
    addressEn: "137 Seobinggo-ro, Yongsan-gu, Seoul",
    hoursEn: "10:00–18:00 (until 21:00 Wed & Sat). Closed Jan 1, Seollal, Chuseok",
    isRegional: false,
  },
  {
    key: "kansong",
    nameKo: "간송미술관",
    nameEn: "Kansong Art Museum",
    address: "서울 성북구 성북로 102-11",
    lat: 37.5937,
    lng: 126.9947,
    hours: "10:00–18:00, 월요일 휴관 (전시 기간에만 개방)",
    homepage: "https://kansong.org",
    region: "서울",
    regionEn: "Seoul",
    addressEn: "102-11 Seongbuk-ro, Seongbuk-gu, Seoul",
    hoursEn: "10:00–18:00, closed Mondays (open only during exhibitions)",
    isRegional: false,
  },
  {
    key: "mmca",
    nameKo: "국립현대미술관 서울관",
    nameEn: "MMCA Seoul",
    address: "서울 종로구 삼청로 30",
    lat: 37.5788,
    lng: 126.9802,
    hours: "10:00–18:00 (수·토 21:00까지), 1월 1일·설날·추석 휴관",
    homepage: "https://www.mmca.go.kr",
    region: "서울",
    regionEn: "Seoul",
    addressEn: "30 Samcheong-ro, Jongno-gu, Seoul",
    hoursEn: "10:00–18:00 (until 21:00 Wed & Sat). Closed Jan 1, Seollal, Chuseok",
    isRegional: false,
  },
  {
    key: "gwangju",
    nameKo: "국립광주박물관",
    nameEn: "Gwangju National Museum",
    address: "광주 북구 하서로 110",
    lat: 35.189,
    lng: 126.884,
    hours: "10:00–18:00, 1월 1일·설날·추석 휴관",
    homepage: "https://gwangju.museum.go.kr",
    region: "광주",
    regionEn: "Gwangju",
    addressEn: "110 Haseo-ro, Buk-gu, Gwangju",
    hoursEn: "10:00–18:00. Closed Jan 1, Seollal, Chuseok",
    isRegional: true,
  },
  {
    key: "jeonju",
    nameKo: "국립전주박물관",
    nameEn: "Jeonju National Museum",
    address: "전북 전주시 완산구 쑥고개로 249",
    lat: 35.8023,
    lng: 127.0889,
    hours: "10:00–18:00, 1월 1일·설날·추석 휴관",
    homepage: "https://jeonju.museum.go.kr",
    region: "전주",
    regionEn: "Jeonju",
    addressEn: "249 Ssukgogae-ro, Wansan-gu, Jeonju",
    hoursEn: "10:00–18:00. Closed Jan 1, Seollal, Chuseok",
    isRegional: true,
  },
  {
    key: "yanggu",
    nameKo: "박수근미술관",
    nameEn: "Park Soo Keun Museum",
    address: "강원 양구군 양구읍 박수근로 265-15",
    lat: 38.106,
    lng: 127.989,
    hours: "09:00–18:00, 월요일 휴관",
    homepage: "https://www.parksookeun.or.kr",
    region: "양구",
    regionEn: "Yanggu",
    addressEn: "265-15 Parksookeun-ro, Yanggu-eup, Yanggu-gun, Gangwon",
    hoursEn: "09:00–18:00, closed Mondays",
    isRegional: true,
  },
] as const;

export type InstitutionKey = (typeof institutions)[number]["key"];

export const tags = [
  ["조선후기", "LateJoseon"],
  ["조선전기", "EarlyJoseon"],
  ["풍속화", "GenrePainting"],
  ["단오", "Dano"],
  ["산수화", "Landscape"],
  ["진경산수", "TrueViewLandscape"],
  ["문인화", "LiteratiPainting"],
  ["미인도", "Beauty"],
  ["초충도", "InsectsAndPlants"],
  ["민화", "FolkPainting"],
  ["근현대", "Modern"],
  ["사랑", "Love"],
  ["우정", "Friendship"],
  ["일상", "EverydayLife"],
  ["지역미술관", "RegionalMuseum"],
] as const;

type Card = { kind: "behind" | "artist" | "making" | "era"; title: string; body: string; source?: "official" | "curated" | "user" };

export type SeedArtwork = {
  key: string;
  titleKo: string;
  titleEn?: string;
  artist: string;
  artistEn?: string;
  year: string;
  yearEn?: string;
  medium: string;
  mediumEn?: string;
  era: "조선 전기" | "조선 후기" | "근현대";
  institution: InstitutionKey;
  copyrightStatus: "expired" | "kogl" | "protected" | "checking";
  tags: string[];
  /** 자리 표시 이미지 설정 */
  placeholder: { bg: string; fg: string; w: number; h: number };
  /**
   * 실제 이미지로 교체할 때 채운다. 예:
   *   image: { file: "wolha.jpg", source: "간송미술관 제공 (공공누리 제1유형)" },
   * 파일은 public/artworks/ 에 넣는다. 비워 두면 자리 표시 이미지(<key>.svg)를 쓴다.
   */
  image?: { file: string; source: string };
  storyKo: Card[];
  storyEn?: Card[];
};

export const artworks: SeedArtwork[] = [
  {
    key: "wolha",
    titleKo: "월하정인",
    titleEn: "Lovers Under the Moon",
    artist: "신윤복",
    artistEn: "Shin Yun-bok",
    year: "18세기 말~19세기 초",
    medium: "종이에 수묵 채색",
    yearEn: "Late 18th–early 19th century",
    mediumEn: "Ink and color on paper",
    era: "조선 후기",
    institution: "kansong",
    copyrightStatus: "expired",
    tags: ["조선후기", "풍속화", "사랑"],
    placeholder: { bg: "#2E3440", fg: "#F1EBDD", w: 800, h: 1000 },
    storyKo: [
      { kind: "behind", title: "[샘플] 그림 속 달은 왜 이상하게 생겼을까?", body: "그림 속 달은 보통의 초승달과 달리 위쪽이 볼록해요. 한 천문학자는 이것이 월식 장면을 그린 것일 수 있다고 보고, 실제 월식이 있었던 날짜를 찾아내기도 했어요. 정답은 없지만, 그림을 '날짜를 가진 사건'으로 보게 만드는 재미있는 해석이에요." },
      { kind: "artist", title: "[샘플] 도화서에서 쫓겨났다는 화가", body: "신윤복은 양반 남녀의 연애나 기생의 모습처럼, 당시로서는 아슬아슬한 장면을 즐겨 그렸어요. 그래서 궁중 화가 조직인 도화서에서 쫓겨났다는 이야기가 전해지지만, 확실한 기록은 남아 있지 않아요." },
      { kind: "making", title: "[샘플] 두 사람 마음은 두 사람만 안다", body: "그림 왼쪽 담벼락에는 '달빛 침침한 한밤중, 두 사람의 마음은 두 사람만 안다'는 뜻의 글귀가 적혀 있어요. 등불 하나와 두 사람의 시선만으로 비밀스러운 분위기를 만들어 냈죠.", source: "curated" },
      { kind: "era", title: "[샘플] 밤에 몰래 만나야 했던 시대", body: "조선 후기에는 남녀가 자유롭게 만나기 어려웠어요. 그래서 밤, 담장 모퉁이, 쓰개치마로 얼굴을 가린 여인 같은 장치가 당시 사람들에게는 훨씬 더 두근거리는 장면으로 읽혔을 거예요.", source: "official" },
    ],
    storyEn: [
      { kind: "behind", title: "[Sample] Why does the moon look strange?", body: "Unlike a usual crescent, the moon in this painting bulges upward. One astronomer suggested it may show a lunar eclipse and even tried to match it to a real date. It's only one theory, but it turns the painting into a moment in history." },
      { kind: "artist", title: "[Sample] The painter with a risky reputation", body: "Shin Yun-bok loved painting romance and the lives of gisaeng, which was quite daring at the time. Stories say he was expelled from the royal painting bureau, but there is no clear record." },
      { kind: "making", title: "[Sample] Only the two of them know", body: "The inscription on the wall reads roughly: 'Under the dim moon at midnight, only two hearts know what they hold.' A single lantern and two glances create the whole secret mood.", source: "curated" },
      { kind: "era", title: "[Sample] A time of secret meetings", body: "In late Joseon, men and women could not meet freely. A dark night, a corner of a wall, and a woman hiding her face would have made this scene thrilling for viewers back then.", source: "official" },
    ],
  },
  {
    key: "ssireum",
    titleKo: "씨름",
    titleEn: "Ssireum (Korean Wrestling)",
    artist: "김홍도",
    artistEn: "Kim Hong-do",
    year: "18세기 후반",
    medium: "종이에 수묵 담채",
    yearEn: "Late 18th century",
    mediumEn: "Ink and light color on paper",
    era: "조선 후기",
    institution: "nmk",
    copyrightStatus: "expired",
    tags: ["조선후기", "풍속화", "일상"],
    image: { file: "ssireum.jpg", source: "이용자 제공 이미지 (소장처·공공누리 유형 확인 중)" },
    placeholder: { bg: "#B9A27A", fg: "#1F1E1C", w: 900, h: 1050 },
    storyKo: [
      { kind: "behind", title: "[샘플] 손이 바뀐 구경꾼을 찾아보세요", body: "그림 오른쪽 아래 구경꾼 중 한 사람은 왼손과 오른손이 뒤바뀌어 그려져 있어요. 실수였는지 일부러 장난을 친 건지는 알 수 없지만, 지금은 이 그림을 보는 사람들의 '숨은그림찾기'가 되었어요." },
      { kind: "artist", title: "[샘플] 왕이 아낀 화가, 김홍도", body: "김홍도는 정조 임금이 특히 아낀 궁중 화가예요. 왕의 초상화를 그리는 일에도 참여했지만, 우리에게는 서민들의 일상을 생생하게 담은 풍속화로 더 친숙하죠." },
      { kind: "making", title: "[샘플] 둥글게 둘러앉은 구도", body: "구경꾼들이 원을 그리며 둘러앉아 있어서, 눈길이 자연스럽게 가운데 씨름꾼에게 모여요. 배경을 과감히 지우고 사람에게만 집중한 것도 이 그림의 특징이에요.", source: "curated" },
      { kind: "era", title: "[샘플] 단오날의 최고 인기 경기", body: "씨름은 단오 같은 명절에 마을 사람들이 모여 즐기던 큰 구경거리였어요. 그림 한쪽에는 엿을 파는 소년도 보여서, 축제 같은 분위기를 짐작할 수 있어요.", source: "official" },
    ],
    storyEn: [
      { kind: "behind", title: "[Sample] Find the spectator with swapped hands", body: "One spectator in the lower right has his left and right hands drawn the wrong way around. Mistake or joke? No one knows, but it has become a fun 'spot the difference' for viewers." },
      { kind: "artist", title: "[Sample] The king's favorite painter", body: "Kim Hong-do was a court painter especially valued by King Jeongjo. He even helped paint the royal portrait, but today he is best loved for lively scenes of ordinary people." },
      { kind: "making", title: "[Sample] A circle of eyes", body: "The crowd sits in a circle, so your eyes naturally move to the wrestlers in the middle. He boldly removed the background to focus only on people.", source: "curated" },
      { kind: "era", title: "[Sample] The star event of Dano festival", body: "Wrestling was a highlight of festivals like Dano. A boy selling taffy appears in the corner, hinting at the festive mood.", source: "official" },
    ],
  },
  {
    key: "seodang",
    titleKo: "서당",
    titleEn: "Village School",
    artist: "김홍도",
    artistEn: "Kim Hong-do",
    year: "18세기 후반",
    medium: "종이에 수묵 담채",
    yearEn: "Late 18th century",
    mediumEn: "Ink and light color on paper",
    era: "조선 후기",
    institution: "nmk",
    copyrightStatus: "expired",
    tags: ["조선후기", "풍속화", "일상"],
    image: { file: "seodang.jpg", source: "이용자 제공 이미지 (소장처·공공누리 유형 확인 중)" },
    placeholder: { bg: "#D8C9A8", fg: "#1F1E1C", w: 900, h: 1050 },
    storyKo: [
      { kind: "behind", title: "[샘플] 울고 있는 아이는 왜 울까?", body: "가운데 아이는 훈장님께 등을 돌린 채 눈물을 닦고 있어요. 외워 오라던 글을 못 외워서 혼난 것으로 보여요. 그런데 주변 친구들은 키득키득 웃고 있죠." },
      { kind: "artist", title: "[샘플] 표정의 달인", body: "김홍도는 몇 번의 붓질만으로 웃음, 울음, 당황한 표정을 살려 냈어요. 얼굴을 크게 그리지 않았는데도 감정이 전해지는 게 신기하죠." },
      { kind: "making", title: "[샘플] 훈장님도 웃고 있다?", body: "자세히 보면 훈장님의 표정도 마냥 화난 얼굴은 아니에요. 엄하면서도 어딘가 난처한 얼굴이라, 교실 전체가 따뜻하게 느껴져요.", source: "curated" },
      { kind: "era", title: "[샘플] 조선의 동네 학교, 서당", body: "서당은 마을 아이들이 한자와 기초 예절을 배우던 곳이에요. 나이가 다른 아이들이 한방에 모여 공부했답니다.", source: "official" },
    ],
  },
  {
    key: "inwang",
    titleKo: "인왕제색도",
    titleEn: "Clearing After Rain on Mount Inwang",
    artist: "정선",
    artistEn: "Jeong Seon",
    year: "1751년",
    medium: "종이에 수묵",
    yearEn: "1751",
    mediumEn: "Ink on paper",
    era: "조선 후기",
    institution: "nmk",
    copyrightStatus: "expired",
    tags: ["조선후기", "산수화", "진경산수", "우정"],
    image: { file: "inwang.jpg", source: "이용자 제공 이미지 (소장처·공공누리 유형 확인 중)" },
    placeholder: { bg: "#3B3F3A", fg: "#EDE6D6", w: 1200, h: 800 },
    storyKo: [
      { kind: "behind", title: "[샘플] 비 갠 뒤, 친구를 위해 그린 산", body: "이 그림은 큰비가 그친 뒤 인왕산의 모습을 담았어요. 정선이 병으로 누운 오랜 친구 이병연이 낫기를 바라며 그렸다는 해석이 널리 알려져 있어요." },
      { kind: "artist", title: "[샘플] 76세 화가의 힘찬 붓질", body: "정선은 이 그림을 70대 중반에 그렸어요. 그런데도 바위를 먹으로 시원하게 쓸어내린 붓질에는 젊은 화가 못지않은 힘이 느껴져요." },
      { kind: "making", title: "[샘플] 진짜 우리 산을 그리다", body: "그 전까지 많은 화가는 중국 그림 속 산을 따라 그렸어요. 정선은 직접 보고 걸은 우리 산천을 그렸고, 이런 그림을 '진경산수화'라고 불러요.", source: "official" },
      { kind: "era", title: "[샘플] 서울 사람들이 매일 보던 산", body: "인왕산은 지금의 서울 서촌 뒤편에 있는 산이에요. 정선도 이 근처에 살았기 때문에, 그림 속 풍경은 그에게 아주 익숙한 동네 풍경이었어요.", source: "curated" },
    ],
    storyEn: [
      { kind: "behind", title: "[Sample] A mountain painted for a friend", body: "This shows Mount Inwang right after heavy rain. A popular reading is that Jeong Seon painted it hoping his sick old friend Yi Byeong-yeon would recover." },
      { kind: "artist", title: "[Sample] Bold strokes at 76", body: "Jeong Seon painted this in his mid-seventies, yet the sweeping ink strokes on the rocks feel as powerful as a young artist's." },
      { kind: "making", title: "[Sample] Painting Korea's real mountains", body: "Many painters before him copied mountains from Chinese paintings. Jeong Seon painted the landscapes he actually walked through, a style called 'true-view landscape'.", source: "official" },
      { kind: "era", title: "[Sample] Seoul's everyday mountain", body: "Mount Inwang rises behind today's Seochon neighborhood in Seoul. Jeong Seon lived nearby, so this was his own neighborhood view.", source: "curated" },
    ],
  },
  {
    key: "sehan",
    titleKo: "세한도",
    titleEn: "Winter Scene",
    artist: "김정희",
    artistEn: "Kim Jeong-hui",
    year: "1844년",
    medium: "종이에 수묵",
    yearEn: "1844",
    mediumEn: "Ink on paper",
    era: "조선 후기",
    institution: "nmk",
    copyrightStatus: "expired",
    tags: ["조선후기", "문인화", "우정"],
    image: { file: "sehan.jpg", source: "이용자 제공 이미지 (소장처·공공누리 유형 확인 중)" },
    placeholder: { bg: "#EAE3D2", fg: "#2B2A27", w: 1200, h: 560 },
    storyKo: [
      { kind: "behind", title: "[샘플] 먼 유배지로 책을 보내 준 제자", body: "김정희는 제주도로 유배를 가 힘든 시간을 보냈어요. 그런데 제자 이상적은 귀한 책을 구해 바다 건너까지 보내 주었죠. 세한도는 그 마음에 대한 고마움을 담은 그림이에요." },
      { kind: "artist", title: "[샘플] 추사체로 유명한 학자", body: "김정희는 '추사체'라는 개성 있는 글씨로 유명한 학자이자 예술가예요. 그림도 글씨처럼 꼭 필요한 것만 남기고 덜어 내는 방식으로 그렸어요." },
      { kind: "making", title: "[샘플] 날이 추워진 뒤에야 알게 되는 것", body: "그림 제목 '세한'은 한겨울 추위를 뜻해요. '날이 추워진 뒤에야 소나무와 잣나무가 늦게 시든다는 것을 안다'는 옛말처럼, 힘들 때 곁에 남는 사람이 진짜 친구라는 뜻을 담았어요.", source: "curated" },
      { kind: "era", title: "[샘플] 그림이 걸어온 긴 여행", body: "세한도는 여러 사람의 손을 거쳐 일본까지 건너갔다가 다시 돌아온 그림이에요. 그림 옆에 이어 붙은 긴 감상글들도 그 여정을 보여 줘요.", source: "official" },
    ],
    storyEn: [
      { kind: "behind", title: "[Sample] A student who sent books to exile", body: "Kim Jeong-hui was exiled to Jeju Island. His student Yi Sang-jeok still found rare books and sent them across the sea. This painting is a thank-you for that loyalty." },
      { kind: "artist", title: "[Sample] Scholar of the famous 'Chusa' script", body: "Kim Jeong-hui is famous for his unique calligraphy. He painted the same way he wrote: keeping only what is truly needed." },
      { kind: "making", title: "[Sample] What winter reveals", body: "'Sehan' means the cold of deep winter. An old saying goes: only when it turns cold do we see that pines stay green. True friends remain in hard times.", source: "curated" },
      { kind: "era", title: "[Sample] The painting's long journey", body: "Sehando passed through many hands, even traveling to Japan before coming back. The long notes attached beside it record that journey.", source: "official" },
    ],
  },
  {
    key: "miindo",
    titleKo: "미인도",
    titleEn: "Portrait of a Beauty",
    artist: "신윤복",
    artistEn: "Shin Yun-bok",
    year: "18세기 말~19세기 초",
    medium: "비단에 채색",
    yearEn: "Late 18th–early 19th century",
    mediumEn: "Color on silk",
    era: "조선 후기",
    institution: "kansong",
    copyrightStatus: "expired",
    tags: ["조선후기", "미인도", "풍속화"],
    placeholder: { bg: "#7A4E45", fg: "#F6E3DC", w: 700, h: 1100 },
    storyKo: [
      { kind: "behind", title: "[샘플] 노리개를 만지작거리는 손", body: "그림 속 여인은 옷고름에 달린 노리개를 살짝 만지고 있어요. 수줍은 듯, 무언가를 기다리는 듯한 이 작은 동작이 그림 전체의 분위기를 만들어요." },
      { kind: "artist", title: "[샘플] 여성을 주인공으로 세운 화가", body: "조선의 초상화는 대부분 왕이나 선비 같은 남성을 그렸어요. 신윤복은 한 여성을 화면 가득 단독으로 그려, 그 자체로 아주 새로운 시도를 했어요." },
      { kind: "making", title: "[샘플] 화가의 마음을 적은 글귀", body: "그림 옆에는 '화가의 가슴속에 봄기운이 가득하니, 붓끝이 사람의 마음까지 전한다'는 뜻의 글이 적혀 있어요.", source: "curated" },
      { kind: "era", title: "[샘플] 조선 후기의 패션 트렌드", body: "크게 부풀린 트레머리, 짧은 저고리와 풍성한 치마는 당시 유행하던 차림이에요. 이 그림은 조선 후기 패션 화보처럼 읽히기도 해요.", source: "user" },
    ],
  },  {
    key: "danoh",
    titleKo: "단오풍정",
    titleEn: "Dano Festival Scene",
    artist: "신윤복",
    artistEn: "Shin Yun-bok",
    year: "18세기 말~19세기 초",
    medium: "종이에 채색",
    yearEn: "Late 18th–early 19th century",
    mediumEn: "Color on paper",
    era: "조선 후기",
    institution: "kansong",
    copyrightStatus: "expired",
    tags: ["조선후기", "풍속화", "단오"],
    placeholder: { bg: "#5E7D62", fg: "#F3EBD8", w: 1000, h: 860 },
    storyKo: [
      { kind: "behind", title: "[샘플] 바위 뒤에 숨은 두 소년", body: "그네 타고 머리 감는 여인들 뒤쪽 바위틈을 보세요. 몰래 훔쳐보는 동자승 둘이 숨어 있어요. 화가가 그림 속에 심어 둔 작은 장난이에요." },
      { kind: "era", title: "[샘플] 단오는 여름맞이 축제", body: "음력 5월 5일 단오에는 창포물에 머리를 감고 그네를 뛰며 더위를 쫓았어요. 이 그림은 그날의 들뜬 분위기를 그대로 담았어요." },
    ],
  },

  {
    key: "chochung",
    titleKo: "초충도",
    titleEn: "Plants and Insects",
    artist: "전 신사임당",
    artistEn: "Attributed to Sin Saimdang",
    year: "16세기",
    medium: "종이에 채색",
    yearEn: "16th century",
    mediumEn: "Color on paper",
    era: "조선 전기",
    institution: "nmk",
    copyrightStatus: "expired",
    tags: ["조선전기", "초충도"],
    placeholder: { bg: "#8C9A6E", fg: "#1F1E1C", w: 800, h: 1000 },
    storyKo: [
      { kind: "behind", title: "[샘플] 닭이 진짜 벌레인 줄 알았다고?", body: "초충도를 마당에 말리려고 내놓았더니 닭이 그림 속 벌레를 진짜인 줄 알고 쪼았다는 이야기가 전해져요. 그만큼 생생하게 그렸다는 뜻이겠죠." },
      { kind: "artist", title: "[샘플] '전(傳)'이 붙은 이유", body: "작가 이름 앞의 '전'은 '그렇게 전해진다'는 뜻이에요. 신사임당이 그렸다고 오랫동안 알려졌지만, 확실한 증거는 부족하다는 의미예요." },
      { kind: "making", title: "[샘플] 작은 생명들의 정원", body: "가지, 수박, 맨드라미 같은 식물 사이로 나비, 벌, 메뚜기가 오가요. 작은 생명들을 따뜻한 눈으로 관찰한 그림이에요.", source: "curated" },
      { kind: "era", title: "[샘플] 조선 전기 여성 예술가", body: "조선 전기에는 여성이 이름을 남기며 예술 활동을 하기 쉽지 않았어요. 그래서 신사임당의 이름이 붙은 그림들은 더 특별하게 여겨져 왔어요.", source: "official" },
    ],
  },
  {
    key: "heoryeon",
    titleKo: "산수도",
    titleEn: "Landscape",
    artist: "허련",
    artistEn: "Heo Ryeon",
    year: "19세기",
    medium: "종이에 수묵 담채",
    yearEn: "19th century",
    mediumEn: "Ink and light color on paper",
    era: "조선 후기",
    institution: "gwangju",
    copyrightStatus: "expired",
    tags: ["조선후기", "산수화", "문인화", "지역미술관"],
    placeholder: { bg: "#5E6B64", fg: "#EDE6D6", w: 700, h: 1100 },
    storyKo: [
      { kind: "behind", title: "[샘플] 추사 김정희가 아낀 남도의 제자", body: "허련은 김정희에게 그림을 배운 제자로, 스승에게 큰 칭찬을 받았다고 해요. 세한도의 이야기와도 이어지는 화가예요." },
      { kind: "artist", title: "[샘플] 고향 진도로 돌아간 화가", body: "허련은 서울에서 활동한 뒤 고향 진도로 돌아가 화실을 열었어요. 그의 그림 전통은 집안 대대로 이어져 '남도 화풍'의 뿌리가 되었어요." },
      { kind: "making", title: "[샘플] 덜어 내서 더 깊은 풍경", body: "넓은 여백과 담백한 먹빛으로 산과 물을 그렸어요. 자세히 그리기보다 마음속 풍경을 옮긴 문인화의 느낌이 강해요.", source: "curated" },
      { kind: "era", title: "[샘플] 서울 밖에서 꽃핀 그림", body: "조선 후기에는 서울뿐 아니라 지방에서도 개성 있는 화가들이 활동했어요. 지역 박물관을 찾으면 이런 그림을 가까이서 만날 수 있어요.", source: "official" },
    ],
  },
  {
    key: "chaekgeori",
    titleKo: "책거리도",
    titleEn: "Chaekgeori (Books and Things)",
    artist: "작자 미상",
    artistEn: "Unknown",
    year: "19세기",
    medium: "종이에 채색",
    yearEn: "19th century",
    mediumEn: "Color on paper",
    era: "조선 후기",
    institution: "jeonju",
    copyrightStatus: "expired",
    tags: ["조선후기", "민화", "지역미술관"],
    placeholder: { bg: "#C8553D", fg: "#FAF7F0", w: 700, h: 1100 },
    storyKo: [
      { kind: "behind", title: "[샘플] 책장을 그린 그림", body: "책거리도는 책과 붓, 도자기, 과일 같은 물건을 책장에 가득 쌓아 그린 그림이에요. 공부와 출세, 복을 바라는 마음을 담았어요." },
      { kind: "artist", title: "[샘플] 이름 없는 화가들", body: "민화를 그린 화가 대부분은 이름이 남아 있지 않아요. 그래서 오히려 자유롭고 개성 있는 표현이 많아요." },
      { kind: "making", title: "[샘플] 원근법이 이상하다?", body: "책장이 앞뒤로 비틀려 보이는 것은 서양식 원근법과 우리식 표현이 섞였기 때문이라고 해요. 그래서 묘하게 입체적이고 재미있어 보여요.", source: "curated" },
      { kind: "era", title: "[샘플] 왕실에서 서민 집까지", body: "책거리 그림은 궁중에서 먼저 사랑받았고, 점점 양반과 서민 집에도 퍼졌어요. 누구나 공부와 복을 바랐던 시대의 모습이에요.", source: "user" },
    ],
  },
  {
    key: "hwangso",
    titleKo: "황소",
    titleEn: "Bull",
    artist: "이중섭",
    artistEn: "Lee Jung-seob",
    year: "1950년대",
    medium: "종이에 유채",
    yearEn: "1950s",
    mediumEn: "Oil on paper",
    era: "근현대",
    institution: "mmca",
    // 이중섭은 1956년에 세상을 떠나 저작권 보호 기간이 끝났다 (기획서 Ⅵ-1)
    copyrightStatus: "expired",
    tags: ["근현대"],
    placeholder: { bg: "#7D3B2A", fg: "#FAF7F0", w: 1000, h: 800 },
    storyKo: [
      { kind: "behind", title: "[샘플] 근대 작품인데 이미지를 볼 수 있는 이유", body: "이중섭은 1956년에 세상을 떠났어요. 그래서 이 작품은 저작권 보호 기간이 끝나 누구나 이미지를 볼 수 있어요. 같은 근대 화가라도 박수근의 작품은 아직 보호 기간이라 이미지를 보여 주지 않아요." },
      { kind: "artist", title: "[샘플] 소를 사랑한 화가", body: "이중섭은 소를 정말 많이 그렸어요. 힘차게 고개를 든 소는 어려운 시대를 견디는 우리 자신의 모습처럼 읽히기도 해요." },
      { kind: "making", title: "[샘플] 거친 붓질에 담긴 힘", body: "굵고 빠른 붓질로 소의 근육과 움직임을 표현했어요. 가까이서 보면 붓 자국 하나하나가 살아 있는 듯해요.", source: "curated" },
      { kind: "era", title: "[샘플] 전쟁과 피란의 시대", body: "이중섭은 한국전쟁 때 피란을 다니며 가족과 떨어져 지냈어요. 그 시절의 그리움과 힘든 마음이 작품 곳곳에 담겨 있어요.", source: "official" },
    ],
  },
  {
    key: "parksookeun",
    titleKo: "아기 업은 소녀",
    titleEn: "Girl Carrying a Baby",
    artist: "박수근",
    artistEn: "Park Soo-keun",
    year: "1950년대",
    yearEn: "1950s",
    medium: "캔버스에 유채",
    mediumEn: "Oil on canvas",
    era: "근현대",
    institution: "yanggu",
    // 박수근은 1965년에 세상을 떠나 2035년까지 저작권이 보호된다 → 이미지 없이 정보·이야기만 (기획서 Ⅵ-1)
    copyrightStatus: "protected",
    tags: ["근현대", "일상", "지역미술관"],
    placeholder: { bg: "#A89880", fg: "#2B2620", w: 800, h: 1000 },
    storyKo: [
      { kind: "behind", title: "[샘플] 왜 이 작품은 이미지가 없나요?", body: "박수근은 1965년에 세상을 떠났어요. 저작권은 작가가 세상을 떠난 뒤 70년 동안 보호되기 때문에, 이 작품은 2035년까지 보호돼요. 그래서 ARTVERSE에서는 이미지 대신 이야기만 전하고, 실제 작품은 미술관에서 만나도록 안내해요." },
      { kind: "artist", title: "[샘플] 가장 서민적인 화가", body: "박수근은 거창한 영웅 대신 빨래하는 여인, 아이를 업은 소녀, 길가의 노인처럼 평범한 이웃을 그렸어요. 그래서 '서민의 화가'라고 불려요." },
      { kind: "making", title: "[샘플] 돌처럼 거친 화면", body: "물감을 여러 겹 두껍게 쌓아 화면이 화강암처럼 오돌토돌해요. 가까이서 보면 그림이 아니라 돌에 새긴 것처럼 느껴져요.", source: "curated" },
      { kind: "era", title: "[샘플] 전쟁 뒤의 가난한 시절", body: "1950년대는 전쟁이 끝난 뒤 모두가 어렵던 때예요. 동생을 업고 집안일을 돕는 소녀의 모습은 그 시절 아이들의 흔한 하루였어요.", source: "official" },
    ],
  },
];

export const users = [
  { key: "admin", nickname: "아트버스 운영진", locale: "ko", bio: "ARTVERSE 스토리를 검수하고 있어요.", badge: "운영진", role: "admin", color: "#1F1E1C" },
  { key: "moon", nickname: "달빛산책", locale: "ko", bio: "월하정인을 보고 미술관에 빠졌어요.", badge: "시민 큐레이터", role: "user", color: "#2F5D8A" },
  { key: "brush", nickname: "붓끝여행자", locale: "ko", bio: "주말마다 지역 박물관 투어 중", badge: "시민 큐레이터", role: "user", color: "#5B7F4B" },
  { key: "danwon", nickname: "단원팬", locale: "ko", bio: "김홍도 풍속화를 제일 좋아해요.", badge: null, role: "user", color: "#B9A27A" },
  { key: "newbie", nickname: "초보관람객", locale: "ko", bio: "미술은 잘 몰라요. 이야기가 재밌어서 왔어요!", badge: null, role: "user", color: "#C8553D" },
  { key: "emma", nickname: "Emma", locale: "en", bio: "Exchange student in Seoul. Learning about Korean art!", badge: null, role: "user", color: "#7A4E45" },
] as const;

export type UserKey = (typeof users)[number]["key"];

// 이용자–작품 좋아요 (이분 네트워크의 연결선)
export const likes: Record<UserKey, string[]> = {
  admin: [],
  moon: ["wolha", "miindo", "inwang", "sehan", "chaekgeori"],
  brush: ["inwang", "sehan", "heoryeon", "chochung", "wolha"],
  danwon: ["ssireum", "seodang", "wolha", "miindo"],
  newbie: ["wolha", "ssireum"],
  emma: ["wolha", "ssireum", "inwang", "sehan"],
};

export const saved: Record<UserKey, string[]> = {
  admin: [],
  moon: ["heoryeon"],
  brush: [],
  danwon: [],
  newbie: ["inwang", "sehan"],
  emma: ["wolha"],
};

// 공동 테마 큐레이션 (기획서 Ⅴ-4): 여러 기관의 작품을 하나의 이야기로 엮는다. 모두 샘플
export const themes = [
  {
    key: "genre",
    titleKo: "[샘플] 조선의 풍속화 따라가기",
    titleEn: "[Sample] Following Joseon Genre Paintings",
    descKo: "씨름판, 서당, 달밤의 데이트까지. 조선 사람들의 하루를 세 기관에 흩어진 그림으로 따라가 봐요.",
    descEn: "From wrestling matches to a moonlit date — follow a day in Joseon through paintings held by three museums.",
    items: [
      { art: "ssireum", noteKo: "낮: 마을 씨름판의 떠들썩한 구경꾼들", noteEn: "Daytime: the noisy crowd at a village wrestling match" },
      { art: "seodang", noteKo: "낮: 훈장님 앞에서 울고 있는 아이", noteEn: "Daytime: a boy crying in front of his teacher" },
      { art: "wolha", noteKo: "밤: 달빛 아래 몰래 만난 연인", noteEn: "Night: lovers meeting secretly under the moon" },
      { art: "chaekgeori", noteKo: "집 안: 책과 복을 바라는 마음", noteEn: "At home: wishing for books and good fortune" },
    ],
  },
  {
    key: "regional",
    titleKo: "[샘플] 서울 밖 미술관 여행",
    titleEn: "[Sample] A Trip to Museums Outside Seoul",
    descKo: "광주, 전주, 양구. 서울에서 조금 벗어나면 만날 수 있는 작품과 미술관을 소개해요.",
    descEn: "Gwangju, Jeonju, Yanggu — artworks and museums waiting just outside Seoul.",
    items: [
      { art: "heoryeon", noteKo: "광주: 남도의 화가 허련의 산수", noteEn: "Gwangju: landscapes by Heo Ryeon of the south" },
      { art: "chaekgeori", noteKo: "전주: 이름 없는 화가의 책거리", noteEn: "Jeonju: a chaekgeori by an unknown painter" },
      { art: "parksookeun", noteKo: "양구: 박수근이 그린 이웃의 얼굴", noteEn: "Yanggu: the neighbors Park Soo-keun painted" },
    ],
  },
] as const;
