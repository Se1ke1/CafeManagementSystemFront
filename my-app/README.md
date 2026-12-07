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

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Spring Boot 연결

키오스크는 현재 페이지와 같은 출처의 `/api/*`로 요청합니다. Next.js 서버가 기본 주소 `http://127.0.0.1:18080`의 Spring Boot로 전달합니다. 서버 주소를 바꾸려면 이 앱의 `.env.local`에 `BACKEND_URL=http://호스트:포트`를 지정하고 개발 서버를 재시작합니다. 배포 빌드에는 빌드 시점의 값을 사용합니다.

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
