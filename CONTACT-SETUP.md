# OneBridge Seoul — 문의 채널 연결 / 운영 메모

사이트: https://skidangel00-design.github.io/onebridge-seoul/
저장소: https://github.com/skidangel00-design/onebridge-seoul
배포: GitHub Pages 가 **`gh-pages` 브랜치**를 바라보고 있습니다. (`main` 과 내용은 동일)

## 1. 문의 창구 연결 (한 파일만 고치면 6개 언어 전체 반영)

`assets/js/config.js`

```js
window.ONEBRIDGE = {
  lineId: "@450vkjeg",         // LINE 공식계정 — 친구추가: https://line.me/R/ti/p/%40450vkjeg
  telegramId: "onebridge0001", // 텔레그램 사용자명 (@ 제외) — 연결됨: https://t.me/onebridge0001
  email: ""                    // 문의 수신 메일 주소 — 미개설, "준비 중" 표시
};
```

- LINE은 공식계정 `@450vkjeg`로 연결되어 있습니다. 친구추가 링크는 `https://line.me/R/ti/p/%40450vkjeg`입니다.
- 이메일 주소를 채우면 그 칸이 "준비 중"에서 메일 연결로 바뀝니다. 그 전까지 양식은 입력 내용을 복사해 줍니다.
  (방문자에게 되지 않은 일을 약속하지 않기 위한 장치입니다.)
- GitHub 화면에서 직접 고칠 경우 **`gh-pages` 브랜치**에서 고쳐야 사이트에 반영됩니다.
  ID만 알려주시면 두 브랜치에 함께 반영해 드립니다.

## 2. 문의 양식 동작

- 방문자가 "단기 방문객" 확인란을 체크해야 전송됩니다.
- 전송하면 **방문자의 메일 앱**이 열립니다. 서버에 저장되는 정보는 없습니다.
- 수신 메일 주소가 없으면 입력 내용을 클립보드로 복사하고, LINE · 텔레그램으로 보내 달라는 안내를 보여 줍니다.

## 3. 언어 자동 인식

- `/` 는 방문자 휴대폰 언어를 읽어 `ja`·`ru`·`ko`·`en`·`zh-hans`·`zh-hant` 중 하나로 보냅니다.
- 중국어는 `zh-CN`·`zh-SG` 등 간체 → `/zh-hans/`, `zh-TW`·`zh-HK`·`zh-MO` 등 번체 → `/zh-hant/`로 보냅니다.
- 그 외 언어(베트남어·태국어·스페인어 등)는 `/en/` 으로 보내고 `googtrans` 쿠키 + Google 번역 위젯으로
  그 언어로 자동 번역되게 했습니다. 번역 상단 바는 CSS로 숨겼습니다.
- 크롤러(Googlebot·Yandex 등)와 `?stay=1`, 수동 선택(`localStorage ob-lang-manual`)에는 리다이렉트하지 않습니다.
- 영어 페이지 하단에 "Other languages" 선택 상자를 두어 직접 언어를 고를 수도 있습니다.
- `ja`·`ru`·`ko` 페이지는 원문 유지(번역 쿠키 삭제)로 동작합니다.

## 4. 앞으로 문의 창구가 열리면

1. `config.js`의 `lineId` · `email`을 채우면 그 칸이 "준비 중"에서 바로 연결 상태로 바뀝니다.
2. 6개 언어 문구는 `c_en.py` · `c_ja.py` · `c_ru.py` · `c_ko.py` · `c_zh_hans.py` · `c_zh_hant.py`를 고친 뒤 `python3 build.py`로 한 번에 다시 만듭니다.
3. 로고·파비콘·공유 썸네일은 `src_img/onebridge-logo.png`(확정 로고)에서 빌드할 때 자동으로 만들어집니다.
4. 받은 편지함이 열리면 문의 폼으로 들어온 내용이 그 주소로 접수됩니다.
