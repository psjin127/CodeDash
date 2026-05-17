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
  duck_steps: [
    "/sounds/duck/main.wav",
    "/sounds/duck/var1.wav",
    "/sounds/duck/var2.wav",
    "/sounds/duck/var3.wav",
  ],
  raindrops: [
    "/sounds/rain/main.wav",
    "/sounds/rain/var1.wav",
    "/sounds/rain/var2.wav",
    "/sounds/rain/var3.wav",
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

  play(packIdOrSlug) {
    if (!packIdOrSlug) return;

    // slug("keyboard_basic") / 카탈로그 id("sound_keyboard_basic") 둘 다 지원
    const slug = packIdOrSlug.replace(/^sound_/, "");
    const variants = SOUND_PACKS[slug];
    if (!variants) return;

    const src = variants[Math.floor(Math.random() * variants.length)];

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
