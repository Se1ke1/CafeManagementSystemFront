# 카페 관리 시스템 프론트엔드

고객용 화면, 매장 키오스크와 직원용 화면을 각각 독립적인 Next.js·TypeScript 앱으로 실행합니다. 세 앱은 하나의 Spring Boot 서버를 공유합니다.

| 앱 | 폴더 | 개발 주소 |
| --- | --- | --- |
| 고객용 주문 화면 | [userapp](./userapp/) | http://localhost:3000 |
| 직원용 관리 화면 | [staffapp](./staffapp/) | http://localhost:3001 |
| 매장 키오스크 | [my-app](./my-app/) | http://127.0.0.1:3002 |

## 시작하기

1. Node.js 24 LTS와 npm을 준비합니다. Volta를 사용하면 각 앱 폴더에서 Node.js 24.17.0을 자동으로 선택합니다. 별도 서버 저장소에서 Spring Boot를 18080번 포트로 실행합니다. RDS 계정 발급 전에는 `local` 프로필로 연동할 수 있습니다.
2. 사용할 앱의 폴더에 터미널을 열고 각각 실행합니다. 키오스크는 먼저 Spring과 같은 기기 키를 설정합니다. [키오스크 연결 설정](./my-app/README.md)

   ```sh
   npm ci
   npm run dev
   ```

3. [고객 앱 연결 확인](http://localhost:3000/api/health)과 [직원 앱 연결 확인](http://localhost:3001/api/health)을 엽니다. 응답의 `data.status`가 `UP`이면 해당 Next.js 앱을 거쳐 Spring Boot와 DB까지 연결된 상태입니다.

각 앱은 브라우저의 `/api/*` 요청을 Spring Boot의 `/app/*`로 전달합니다. 연결 확인 주소 `/api/health`는 Spring Boot의 `/actuator/health`로 연결됩니다. 백엔드 주소를 바꾸려면 해당 앱의 `.env.example`을 `.env.local`로 복사하고 `BACKEND_URL`을 지정합니다. 개발 서버를 다시 시작하고, 배포용으로는 바뀐 주소로 다시 빌드합니다. RDS 접속 정보는 Spring Boot에서 관리합니다.

현재 연결한 경로와 DTO 차이, Spring에 구현되지 않은 API는 [API 연동 현황](./docs/api-integration.md)에서 확인할 수 있습니다.

메뉴·옵션 사진은 staffapp에서 관리자로 로그인해 등록합니다. 로컬과 공용 환경 모두 Spring이 S3에 업로드하고 세 앱이 응답으로 받은 CloudFront URL을 표시합니다. AWS 프로필·버킷 설정은 Spring 실행 환경에 둡니다. [관리자 이미지 등록·교체 방법](./docs/api-integration.md#관리자-메뉴옵션-이미지-2026-12-09)

## Spring 계약에서 DTO 갱신하기

`userapp/dto/`, `staffapp/dto/`, `my-app/dto/`는 각 앱이 사용하는 API 타입을 업무별로 제공합니다. 각 앱의 `generated.ts`는 백엔드의 `docs/api-contract.openapi.yaml`에서 함께 생성합니다. 생성 파일을 저장소에 포함하므로 각 앱을 단독으로 빌드할 때는 백엔드 저장소나 생성 도구가 필요하지 않습니다.

백엔드와 프론트엔드를 같은 상위 폴더에 체크아웃한 뒤, 프론트엔드 **루트**에서 실행합니다.

```sh
npm ci
npm run dto:generate
npm run dto:check
```

`dto:check`는 파일을 수정하지 않고 생성 결과가 명세와 다른 경우 실패합니다. 백엔드 경로가 다르면 두 명령 모두 `-- --schema "<명세 파일 경로>"`를 덧붙일 수 있습니다. 화면과 API 함수에서는 각 앱의 업무별 DTO 모듈에서 `import type`으로 가져옵니다. 새 계약을 적용할 때는 응답 검증기도 함께 갱신합니다.

## 검사와 빌드

각 앱 폴더에서 `npm run lint`, `npm run build` 순서로 실행합니다. 빌드 결과는 같은 폴더에서 `npm start`로 확인할 수 있습니다.
