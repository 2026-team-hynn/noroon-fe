# noroon-fe

## 🛠 Stack

| **역할** | **종류** |
| --- | --- |
| Framework | <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=Next.js&logoColor=white" /> |
| Programming Language | <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" /> |
| Routing | <img src="https://img.shields.io/badge/APP%20ROUTER-000000?style=for-the-badge" /> |
| Styling | <img src="https://img.shields.io/badge/Tailwind%20CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" /> |
| Formatting | <img src="https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" /> <img src="https://img.shields.io/badge/Prettier-000000?style=for-the-badge&logo=prettier&logoColor=F7B93E" /> |
| Package Manager | <img src="https://img.shields.io/badge/Yarn-2C8EBB?style=for-the-badge&logo=yarn&logoColor=white" /> |
| Bundler | <img src="https://img.shields.io/badge/Turbopack-000000?style=for-the-badge" /> |

<br>

## 🔗 Git Convention

### 💫 Git Flow

```
- main ← 배포 브랜치
- develop ← 개발 브랜치
- feat/#이슈번호/기능명 ← 작업 브랜치
```

<br>

### 🔥 Commit Message

```
- 🎉 Init : 프로젝트 세팅
- ✨ Feat : 새로운 기능 추가
- 🐛 Fix : 버그 수정
- 💄 Design : UI(CSS) 수정
- ✏️ Style : 기능 수정 없는 코드 스타일 변경
- 📝 Docs : 문서 수정
- 🚚 Mod : 폴더 구조 이동
- 💡 Add : 파일 추가
- 🔥 Del : 파일 삭제
- ♻️ Refactor : 코드 리펙토링

→  커밋유형 : 설명 (#이슈번호)
```

<br>

## 📝 Comments

TSDoc 스타일 주석 작성

```
/**
 * @function [함수명]              // 함수 또는 훅일 경우
 * @component [컴포넌트명]         // 컴포넌트일 경우
 *
 * @param {[타입]} [파라미터명] - [파라미터 설명]
 * @returns {[타입]} - [리턴값 설명]
 * @example [사용 예시]
 * @note [참고 사항]
 * @author [작성자]
 */
```

<br>

## 📂 프로젝트 구조

```txt
noroon-fe
├─ app                         # Next.js App Router 페이지 라우트
│  ├─ compare                  # 지역 비교 결과
│  ├─ custom                   # 맞춤 동네 찾기
│  │  ├─ loading               # 맞춤 동네 찾기 로딩
│  │  ├─ results               # 맞춤 동네 찾기 결과
│  │  └─ settings              # 맞춤 동네 찾기 설정
│  ├─ home                     # 지도 기반 메인 홈
│  ├─ onboarding               # 온보딩
│  ├─ rankings                 # 전체 랭킹
│  ├─ regions/[regionId]       # 지역 상세
│  ├─ search                   # 검색
│  ├─ setup                    # 초기 조건 설정
│  │  └─ edit                  # 내 조건 수정
│  ├─ globals.css              # 전역 스타일, 컬러/타이포그래피 토큰
│  ├─ layout.tsx               # 루트 레이아웃, 메타데이터, 폰트 설정
│  └─ page.tsx                 # 스플래시 진입 페이지
├─ components                  # 공통 UI 컴포넌트
│  ├─ common                   # 공통 레이아웃/내비게이션
│  └─ splash                   # 스플래시 화면
├─ public
│  ├─ favicons                 # 파비콘, 웹앱 매니페스트
│  └─ fonts                    # Pretendard 폰트 파일
└─ src
   ├─ assets                   # 로고, 아이콘, 캐릭터 등 이미지 에셋
   ├─ lib                      # 라우트, 컬러, 타이포그래피 상수
   └─ types                    # 전역 타입
```
