# 사회생활 로그아웃 — 생활 소음 4종 출처 및 라이선스

저장 위치: `downloads/social-logout-audio/` · 최종 형식: MP3 128 kbps, 44.1 kHz · ffmpeg로 무음 트리밍 + 페이드 + 라우드니스 정규화(목표 −18 LUFS, TP −1.5 dB)

| 파일 | 길이 | 크기 | 출처 | 제작자 / 제목 | 라이선스 |
|---|---|---|---|---|---|
| `crinkle.mp3` | 3.196 s | 52,287 B | Pixabay | ryanharding95 (Freesound), "Closing a Bag of Chips" | Pixabay Content License |
| `cough.mp3` | 1.080 s | 18,433 B | Mixkit (#2226) | "Male clearing the throat" | Mixkit Sound Effects Free License |
| `ice.mp3` | 1.340 s | 22,612 B | Mixkit (#2834) | "Dropping ice into a glass" | Mixkit Sound Effects Free License |
| `excuse_me.mp3` | 1.420 s | 23,866 B | Pixabay | Mrstokes302, "Attitude Sigh SFX @MRSTOKES302" | Pixabay Content License |

---

## 1. `crinkle.mp3` — 과자 봉지 바스락

- 출처 페이지: https://pixabay.com/sound-effects/film-special-effects-closing-a-bag-of-chips-103921/
- 제목/설명: "Closing a Bag of Chips" / "Closing a bag of chips crinkling packaging sound effect"
- 제작자: ryanharding95 (Freesound) · Pixabay 업로더 freesound_community · 게시 2022-09-06
- 라이선스: 페이지에 "Free for use under the Pixabay Content License" 명시
  - Pixabay Content License 요약: https://pixabay.com/service/license-summary/
  - Pixabay 약관(제5조 Content License): 상업·비상업 목적 사용, 복제·수정·배포 허용, 출처 표시 불필요 — https://pixabay.com/service/terms/
  - 금지: 파일 자체를 독립 상품으로 재판매·배포하는 행위(게임에 넣어 쓰는 것은 해당 없음)
- 원본 다운로드(로그인 없이 200 OK): https://cdn.pixabay.com/download/audio/2022/03/24/audio_b1ecf4d1ad.mp3?filename=freesound_community-closing-a-bag-of-chips-103921.mp3
- 원본: 3.456 s, 110,592 B, 256 kbps, 48 kHz, mono
- 가공: 앞 무음 0.26 s 제거, 20 ms 페이드인, 90 ms 페이드아웃, loudnorm(−18 LUFS / TP −1.5), 44.1 kHz mono 128 kbps MP3
- 결과: 3.196 s, 52,287 B, −20.8 LUFS, peak −1.4 dBFS, sha256 `4143f6a750d0e158a42536770fb6f29ea798e1db32961456d0160a81d99e00c3`
- 참고: 원본 음원은 Freesound의 "Closing a Bag of Chips.wav" by ryanharding95 (2015-04-30)이며, 제3자 미러(SFX Free)에는 CC0 1.0으로 표기되어 있음. 이번에 받은 파일은 Pixabay 페이지의 Pixabay Content License 기준.

## 2. `cough.mp3` — 짧은 헛기침

- 출처 페이지: https://mixkit.co/free-sound-effects/cough/ — 항목 "Male clearing the throat" (item id 2226, 0:01)
- 제작자: Mixkit (Envato)
- 라이선스: 페이지에 "under the Mixkit License" 명시 · Mixkit Sound Effects Free License
  - 라이선스 원문: https://mixkit.co/license/#sfxFree (모달: https://mixkit.co/license/modal/sfxFree/)
  - 내용: "Items under the Mixkit Sound Effects Free License can be used in your commercial and non-commercial projects for free." 상업 프로젝트, 비디오 게임, 수정·배포 허용. 단, 항목 자체를 스톡/템플릿으로 재배포하는 것은 금지. 가입·로그인 불필요, 출처 표시 불필요.
  - Mixkit FAQ: "Yes, you can use Mixkit Sound Effects for commercial and personal projects."
- 원본 다운로드(로그인 없이 200 OK): https://assets.mixkit.co/active_storage/sfx/2226/2226.wav (다운로드 모달: https://mixkit.co/free-sound-effects/download/2226/)
- 원본: 1.483 s, 262,196 B, WAV PCM 16-bit, 44.1 kHz, stereo
- 가공: 뒤 무음을 잘라 1.08 s로 트림(소리 구간 약 0.98 s), 70 ms 페이드아웃, loudnorm(−18 LUFS / TP −1.5), 44.1 kHz stereo 128 kbps MP3
- 결과: 1.080 s, 18,433 B, −18.4 LUFS, peak −4.2 dBFS, sha256 `90439b57df793f2d33c0a85312c0b4480b671ec79433cda00614089e7f4fcab6`

## 3. `ice.mp3` — 유리컵 얼음 달그락

- 출처 페이지: https://mixkit.co/free-sound-effects/glass/ — 항목 "Dropping ice into a glass" (item id 2834, 0:02). 같은 항목이 Drink/Kitchen 카테고리에도 있음: https://mixkit.co/free-sound-effects/drink/
- 제작자: Mixkit (Envato)
- 라이선스: Mixkit Sound Effects Free License (위 `cough.mp3`와 동일) — https://mixkit.co/license/#sfxFree
- 원본 다운로드(로그인 없이 200 OK): https://assets.mixkit.co/active_storage/sfx/2834/2834.wav (다운로드 모달: https://mixkit.co/free-sound-effects/download/2834/)
- 원본: 2.042 s, 360,280 B, WAV PCM 16-bit, 44.1 kHz, stereo (원본 피크 +0.4 dBFS로 약간 클리핑되어 있음)
- 가공: 뒤 무음을 잘라 1.34 s로 트림(소리 구간 약 1.2 s), 5 ms 페이드인, 80 ms 페이드아웃, loudnorm(−18 LUFS / TP −1.5), 44.1 kHz stereo 128 kbps MP3
- 결과: 1.340 s, 22,612 B, −17.6 LUFS, peak −7.0 dBFS, sha256 `fe9f0ee755e70f2a7e1f0e984060a2a27c9fada04856d99c019017b191913390`

## 4. `excuse_me.mp3` — 짧고 마른 짜증 섞인 반응 (혀 차는 소리 + 짧은 숨)

- 출처 페이지: https://pixabay.com/sound-effects/people-attitude-sigh-sfx-mrstokes302-447844/
- 제목/설명: "Attitude Sigh SFX @MRSTOKES302" / 페이지 제목 "Suck, Teeth, Sigh sound effect" · 태그: Sigh, Annoyed, Upset, Reaction, Suck Teeth, Breath, People
- 제작자: Mrstokes302 (Pixabay 직접 업로드) · 게시 2025-12-13
- 라이선스: 페이지에 "Free for use under the Pixabay Content License" 명시 — https://pixabay.com/service/license-summary/ · https://pixabay.com/service/terms/
- 원본 다운로드(로그인 없이 200 OK): https://cdn.pixabay.com/download/audio/2025/12/12/audio_61b5df3528.mp3?filename=mrstokes302-attitude-sigh-sfx-mrstokes302-447844.mp3
- 원본: 2.952 s, 94,464 B, 256 kbps, 48 kHz, stereo. 내용: 약 0.70~0.82 s의 혀 차는 소리("쯧", teeth suck) + 약 1.50~2.03 s의 성대 진동 없는 짧은 숨소리(한숨), 그 사이 정적.
- 가공: 0.66~2.08 s 구간만 트림(1.42 s), 20 ms 페이드인, 80 ms 페이드아웃. 혀 차는 소리 트랜지언트가 커서(+0 dBFS급) 짧은 숨소리가 묻히지 않도록 +9 dB 게인 후 리미터(limit 0.8, attack 1 ms, release 50 ms)로 눌러 주고, loudnorm(−18 LUFS / TP −1.5), 44.1 kHz stereo 128 kbps MP3
- 결과: 1.420 s, 23,866 B, −18.3 LUFS, peak −2.3 dBFS, sha256 `f1cb353f177eb076eecdccf69d938b7a9992bbfdc26f811c82768d84381ae56a`
- 선정 이유: Pixabay "annoyed sigh" 검색 1순위. 태그에 Annoyed/Upset/Suck Teeth가 있고, 스펙트로그램상 혀 차는 소리 뒤 숨소리 구간에 성대 하모닉이 거의 없는 마른 소리(voiced energy 4.7%)여서 "건조하고 짧은 짜증 한숨" 조건에 가장 가깝다고 판단.
- 비교 후보(채택 안 함):
  - MendozaaSigh_mixdown — alex6100 (Freesound) / Pixabay https://pixabay.com/sound-effects/people-mendozaasigh-mixdown-46362/ (2.088 s, 태그 Sigh/Annoyed/Tired). 한숨 자체는 깔끔하지만 성대 진동이 뚜렷한(voiced) 목소리 톤이 있고 "쯧" 없이 1.5 s 이어지는 소리라서 제외.
  - sigh (Human sigh) — Kiyoshiakira (Freesound) / Pixabay https://pixabay.com/sound-effects/people-sigh-100452/ (1.992 s, 원본 설명 "An outward satisfied exhale"). 마른 숨소리지만 '만족/안도' 느낌이라 제외.
  - exasperated sigh — Reitanna (Freesound) / Pixabay https://pixabay.com/sound-effects/people-exasperated-sigh-85927/ (0.72 s, 태그 Sigh/Frustrated). 짜증 한숨이지만 소리 구간이 0.44 s로 너무 짧음.
