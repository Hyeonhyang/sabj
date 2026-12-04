# 시참대내 (시뮬레이션 참여 대기)

게임 내전 팀 편성 시스템

## 기능

- 내전 룰 작성
- 참가자 명단 관리 (띄어쓰기로 구분해서 입력)
- 티어 시스템 (1~5티어, 상/중/하, .5티어 포함)
- 1팀(드군) / 2팀(므방) 자동 배정
- 대기 명단 관리

## 기술 스택

- Next.js 15
- TypeScript
- Tailwind CSS
- LocalStorage (클라이언트 사이드만)

## 개발 서버 실행

```bash
npm install
npm run dev
```

http://localhost:3000 에서 확인

## 배포

Vercel에 배포 가능

```bash
npm run build
```
