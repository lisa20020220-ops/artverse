/**
 * 비하인드 아틀리에 전시실 구성
 * 각 전시실에 걸 작품(시드 key → id "art_<key>")과 액자 위에 띄우는 호기심 해시태그.
 * 해시태그는 이스터에그로 이끄는 '미끼' 문구라 사실 정보가 아니다. 전시실 이름도 샘플 기획이다.
 */
export type RoomDef = {
  id: string;
  no: number;
  titleKo: string;
  titleEn: string;
  artworks: { key: string; tagKo: string; tagEn: string }[];
};

export const ROOMS: RoomDef[] = [
  {
    id: "genre",
    no: 1,
    titleKo: "조선 풍속화의 비밀",
    titleEn: "Secrets of Joseon Genre Painting",
    artworks: [
      { key: "ssireum", tagKo: "#원조_틀린그림찾기 #오른손이_두개?", tagEn: "#SpotTheDifference #TwoRightHands?" },
      { key: "seodang", tagKo: "#우는_아이 #웃음참기_실패", tagEn: "#CryingBoy #TryingNotToLaugh" },
      { key: "wolha", tagKo: "#달이_이상해 #조선의_밀회", tagEn: "#StrangeMoon #SecretDate" },
      { key: "miindo", tagKo: "#조선의_셀카? #노리개", tagEn: "#JoseonSelfie? #Norigae" },
      { key: "danoh", tagKo: "#몰래_훔쳐보기 #단오_축제", tagEn: "#SecretPeek #DanoFestival" },
    ],
  },
  {
    id: "landscape",
    no: 2,
    titleKo: "붓으로 걷는 산수",
    titleEn: "Walking Through Ink Landscapes",
    artworks: [
      { key: "inwang", tagKo: "#비_갠_뒤 #서촌_산책", tagEn: "#AfterTheRain #SeochonWalk" },
      { key: "sehan", tagKo: "#겨울_우정 #도장의_비밀", tagEn: "#WinterFriendship #SecretSeal" },
      { key: "heoryeon", tagKo: "#남도의_붓", tagEn: "#BrushOfTheSouth" },
      { key: "chochung", tagKo: "#작은_벌레_찾기", tagEn: "#FindTheTinyBugs" },
    ],
  },
  {
    id: "modern",
    no: 3,
    titleKo: "서울 밖, 그리고 근대",
    titleEn: "Beyond Seoul, Into the Modern",
    artworks: [
      { key: "chaekgeori", tagKo: "#원근법이_이상해", tagEn: "#WeirdPerspective" },
      { key: "hwangso", tagKo: "#소의_눈빛", tagEn: "#TheBullsEyes" },
      { key: "parksookeun", tagKo: "#돌처럼_거친_화면", tagEn: "#RoughAsStone" },
    ],
  },
];

export const roomById = (id: string) => ROOMS.find((r) => r.id === id);
export const artworkIdOf = (key: string) => `art_${key}`;

/** 작품이 걸린 전시실 id (없으면 undefined) */
export const roomOfArtwork = (artworkId: string) => ROOMS.find((r) => r.artworks.some((a) => artworkIdOf(a.key) === artworkId))?.id;
