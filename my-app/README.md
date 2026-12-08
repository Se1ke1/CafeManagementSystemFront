This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

키오스크 화면은 [127.0.0.1:3002](http://127.0.0.1:3002)에서 열립니다.

## Spring Boot 연결

Spring과 이 앱 서버에 같은 `CAFE_KIOSK_KEY`를 설정합니다. 이 앱에서는 `.env.local`을 사용합니다. Spring의 기본 `rds` 프로필에서는 서버 저장소의 `.env`, `local` 프로필에서는 실행 환경 변수 또는 명시적으로 가져온 `.env`를 사용합니다. 두 서버를 다시 시작하면 적용됩니다.

키오스크는 현재 페이지와 같은 출처의 `/api/*`로 요청합니다. 단말의 Next.js 서버가 Spring의 `/app/kiosk/orders`와 하위 경로에만 기기 키를 추가합니다. 주문·견적·CSRF는 단말 전용 세션 쿠키를 공유합니다. Spring 기본 주소는 `http://127.0.0.1:18080`이며 바꾸려면 `BACKEND_URL`을 지정하고 다시 빌드합니다. 이 앱은 매장 단말에서 실행하며 기본 수신 주소는 루프백입니다.

언어를 선택한 뒤 **회원 로그인**에서 기존 고객 계정으로 로그인하거나, 바로 매장·포장을 선택해 비회원으로 주문합니다. 메뉴와 옵션을 담아 모의 결제하면 직원 주문 보드에 접수됩니다. 회원은 userapp의 **내 주문 → 영수증 보기**에서도 같은 주문을 확인할 수 있습니다. 키오스크에서 고른 품목만 결제되며 웹에 저장한 장바구니는 유지됩니다.

직원이 상태를 바꾸면 주문과 영수증 화면이 자동으로 갱신됩니다. **처음으로**를 누르면 단말의 손님 세션을 종료하고 다음 주문을 시작합니다. 기존 MySQL에는 [키오스크 주문 마이그레이션](../../CafeManagementSystem/db/migrations/007_add_kiosk_checkout.sql)을 적용합니다.

연결 상태는 `/api/health`의 `data.status`로 확인합니다. 엔드포인트별 DTO 차이와 미구현 API는 [API 연동 현황](../docs/api-integration.md)에 정리했습니다.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
