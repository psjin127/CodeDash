// CodeDash 꾸미기 - 타이핑 사운드 매니저
// 꾸미기 시스템 게임 연동 단계에서 신설.
//
// Audio 풀링으로 빠른 연타에도 끊김 최소화. 파일이 없거나 자동재생 정책에
// 막히면 조용히 무시(throw 없음). 실제 .wav 는 public/sounds/ 에 채워 넣는다.

const SOUND_PACKS = {
  keyboard_basic: [
    "/sounds/keyboard/main.wav",
    "/sounds/keyboard/var1.wav",
    "/sounds/keyboard/var2.wav",
    "/sounds/keyboard/var3.wav",
  ],
  // duck/rain 은 실변형 3개(var3 없음) → 3개 안에서만 랜덤 재생
  duck_steps: [
    "/sounds/duck/main.wav",
    "/sounds/duck/var1.wav",
    "/sounds/duck/var2.wav",
  ],
  raindrops: [
    "/sounds/rain/main.wav",
    "/sounds/rain/var1.wav",
    "/sounds/rain/var2.wav",
  ],
  spaceship_console: [
    "/sounds/spaceship/main.wav",
    "/sounds/spaceship/var1.wav",
    "/sounds/spaceship/var2.wav",
    "/sounds/spaceship/var3.wav",
  ],
};

class SoundManager {
  constructor() {
    this.pool = [];
    this.poolSize = 8;
    this.volume = 0.4;
  }

  /**
   * @param {string} packIdOrSlug 팩 id/slug
   * @param {string} [variant] 특정 변형("main"/"var1"...) 지정 시 그 파일,
   *   미지정이면 변형 중 랜덤(타이핑용). 미리듣기는 변형을 지정한다.
   */
  play(packIdOrSlug, variant) {
    if (!packIdOrSlug) return;

    // slug("keyboard_basic") / 카탈로그 id("sound_keyboard_basic") 둘 다 지원
    const slug = String(packIdOrSlug).replace(/^sound_/, "");
    const variants = SOUND_PACKS[slug];
    if (!variants || variants.length === 0) return;

    const src = variant
      ? variants.find((p) => p.endsWith(`/${variant}.wav`)) ?? variants[0]
      : variants[Math.floor(Math.random() * variants.length)];

    let audio = this.pool.find((a) => a.paused || a.ended);
    if (!audio) {
      if (this.pool.length < this.poolSize) {
        audio = new Audio();
        this.pool.push(audio);
      } else {
        audio = this.pool[0];
      }
    }

    audio.src = src;
    audio.volume = this.volume;
    audio.currentTime = 0;
    audio.play().catch(() => {
      // 자동재생 정책 차단 / 파일 없음 - 조용히 무시
    });
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
  }
}

export const soundManager = new SoundManager();

/**
 * 해당 사운드 팩의 변형 라벨 목록. SOUND_PACKS 를 단일 소스로 삼아
 * 파일 경로에서 파일명(확장자 제외)을 뽑는다. (예: duck_steps → ["main","var1","var2"])
 * UI(미리듣기 버튼 등)가 팩별 실제 변형 개수에 맞춰지도록 한다.
 * @param {string} packIdOrSlug 카탈로그 id("sound_duck_steps") 또는 slug("duck_steps")
 * @returns {string[]}
 */
export const getSoundVariants = (packIdOrSlug) => {
  if (!packIdOrSlug) return [];
  const slug = String(packIdOrSlug).replace(/^sound_/, "");
  const variants = SOUND_PACKS[slug];
  return variants
    ? variants.map((p) => p.split("/").pop().replace(/\.wav$/, ""))
    : [];
};
