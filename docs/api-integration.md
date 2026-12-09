# Spring Boot API 연동 현황

## 수령 알림 (2026-12-09)

`my-app`과 `userapp`의 결제 화면에서 호출번호·문자·카카오 알림톡 중 한 가지를 고른다. 문자와 알림톡은 국가번호를 포함한 전화번호를 입력한다. 결제 응답을 잃어 재시도할 때는 최초 주문의 채널과 수신 번호를 그대로 사용한다.

직원이 주문 보드에서 **제조 완료**를 누르면 호출번호를 선택한 고객의 주문 화면에는 해당 번호가 뜬다. 문자·카카오 알림톡을 선택한 주문은 Spring의 가상 메시징 API가 한 번 접수하며, 고객은 화면에서 주문 상태도 계속 확인할 수 있다. [수령 알림 계약](../../CafeManagementSystem/docs/api-dto-contract.md)

## 직원 계정 관리 (2026-12-09)

관리자는 staffapp의 메뉴 관리 화면에서 **직원 계정 관리**를 열어 활성 직원과 관리자 목록을 조회한다. 역할로 필터링하거나 다음 페이지를 불러올 수 있다. 등록할 때는 아이디·이름·비밀번호·역할을 입력한다. 수정할 때 새 비밀번호를 비워 두면 기존 비밀번호가 유지된다. 비활성화를 확정하면 계정이 활성 목록에서 빠진다.

Spring은 주문 목록·상세·상태 변경 요청마다 계정의 활성 상태를 확인한다. 이미 열린 주문 보드의 실시간 연결도 주문 이벤트를 보내기 전과 12초 주기의 연결 확인 시점에 권한을 검사한다. 연결이 종료되면 staffapp이 권한을 재확인하고, 접근 권한을 잃은 직원의 주문 보드와 상세를 닫고 로그인 화면으로 이동한다. [Spring 계정 계약](../../CafeManagementSystem/docs/api-dto-contract.md)

## 관리자 카테고리 관리 (2026-12-09)

staffapp의 **메뉴 → 카테고리 관리**에서 최상위 분류와 하위 분류를 만든다. 기존 분류를 편집하면 이름과 상위 분류를 함께 바꿀 수 있다. 각 분류에서 **메뉴 등록**을 열면 그 분류가 선택된다. 활성 하위 분류나 상품이 남아 있으면 Spring이 삭제를 거절한다. `CategoryWrite {categoryName, parentId}`에서 최상위 분류는 `parentId: null`로 저장한다.

userapp과 키오스크는 열린 메뉴에서 분류 경로를 갱신한다. 이름 변경·이동 시 선택한 분류의 UUID를 유지하며, 삭제된 분류를 보고 있으면 전체 메뉴로 돌아간다. [Spring 카탈로그 계약](../../CafeManagementSystem/docs/api-dto-contract.md)

## 관리자 메뉴·옵션 이미지 (2026-12-09)

1. staffapp에 관리자로 로그인해 메뉴 등록 또는 편집 화면을 연다. **메뉴 이미지**, **옵션 그룹 이미지**, **선택지 이미지**에서 각각 JPEG·PNG·WebP 한 장을 선택한다. 각 파일은 5 MiB 이하, 가로×세로 16,000,000픽셀 이하여야 한다.
2. 직원 앱은 관리자 세션과 CSRF 헤더를 사용해 `POST /api/admin/images`로 `FormData`의 `file` 필드 한 개를 전송한다. Spring의 HTTP 201 응답 `data.imageUrl`이 해당 입력의 미리보기에 표시된다.
3. 메뉴를 저장하면 상품·그룹·선택지별 `imageUrl`이 반영된다. 교체할 때는 원하는 항목에서 한 장만 다시 선택하고 저장한다. 사진을 없애려면 해당 **이미지 제거**를 누른 뒤 저장한다.
4. userapp과 키오스크에서 같은 메뉴를 열어 둔다. 저장 후 `/api/menu/stream`의 `changed` 이벤트를 받으면 대표 사진은 일반·인기 목록과 옵션창 상단에, 그룹·선택지 사진은 열린 옵션창의 해당 항목에 반영된다. 다른 사진과 선택 상태는 유지된다.

교체마다 고유 URL을 받으므로 기존 사진의 브라우저·CDN 캐시와 새 사진을 구분할 수 있다. AWS 자격 증명과 버킷·CloudFront 설정은 Spring에서 관리한다. [Spring 저장소 연결 방법](../../CafeManagementSystem/docs/catalog-images.md)

## 관리자 메뉴 등록·삭제·진열 순서 (2026-12-09)

staffapp의 **메뉴 등록**에서 카테고리와 가격을 지정하고 옵션 그룹·선택지를 함께 저장한다. `POST /api/admin/menu`는 생성한 메뉴와 옵션 UUID를 반환하고 카테고리 끝에 메뉴를 추가한다. 카테고리별 목록에서 순서를 조정하고 **진열 순서 저장**을 누르면 `PUT /api/admin/menu/display-order`로 숨김 상품까지 포함한 전체 순서를 저장한다.

등록 요청의 FE 타입은 `MenuCreate`이고 Spring은 `MenuWrite`를 재사용한다. 등록 시 기존 그룹·선택지 ID를 보내면 Spring이 400을 반환한다. staffapp과 Spring의 요청·응답 JSON 필드는 일치한다. 정렬 중 다른 관리자가 메뉴를 등록하거나 삭제해 카테고리 구성이 달라지면 `409 CATALOG_CHANGED`를 반환하고 staffapp은 최신 목록을 다시 불러온다.

상세의 **메뉴 삭제 → 삭제 확정**은 `DELETE /api/admin/menu/{menuId}`를 호출한다. userapp과 키오스크는 카탈로그 변경 이벤트를 받아 목록을 다시 읽는다. 삭제 이후에도 회원 주문 이력과 키오스크 영수증은 결제 당시의 상품과 옵션, 수량, 단가를 표시한다. [Spring 계약](../../CafeManagementSystem/docs/api-contract.openapi.yaml)

## 관리자 메뉴 편집 (2026-12-09)

staffapp에서 **관리자**로 로그인하면 `/menus`에서 숨김을 포함한 메뉴를 열 수 있다. 가격·옵션은 `PUT /api/admin/menu/{id}`, 판매 상태만 바꾸면 `PATCH /api/admin/menu/{id}/status`로 저장한다. 기존 그룹과 선택지는 UUID를 유지하고, 새 선택지의 UUID는 Spring이 발급한다.

Spring은 저장을 커밋한 뒤 `GET /api/menu/stream` 구독자에게 `changed` 이벤트를 전달한다. userapp과 키오스크는 열린 메뉴 목록·옵션창·장바구니의 가격과 구매 가능 여부를 다시 조회한다. 결제 전에도 Spring이 현재 판매 상태와 가격을 확인한다. 삭제한 선택지가 있는 주문은 옵션을 다시 골라야 하고, 결제를 마친 영수증에는 결제 당시 가격·옵션이 남는다.

메뉴 편집에는 기존 `MenuWrite`, `MenuStatusUpdate`, `MenuDetail` 계약을 사용한다. [Spring 계약](../../CafeManagementSystem/docs/api-contract.openapi.yaml)

## 키오스크 회원 주문 (2026-12-09)

`my-app`은 기존 고객 계정으로 `POST /api/users/login`을 호출하고 `GET /api/me`에서 회원 UUID를 확인한다. 회원 주문의 견적과 결제 요청에 `X-Expected-Member-Id`를 보내므로 세션이 만료되거나 다른 고객으로 바뀌면 Spring이 처리를 중단한다. 단말은 자체 장바구니로 주문해 userapp에 저장된 회원 장바구니를 보존한다.

승인된 주문은 staffapp의 **주문 보드**에 접수된다. 티켓의 **주문 상세**를 열면 userapp의 **내 주문**과 같은 주문번호를 확인할 수 있다. userapp은 `GET /api/users/orders/{orderId}/receipt`, 키오스크는 `GET /api/kiosk/orders/{orderId}/receipt`로 같은 영수증을 읽는다. 단말에서 **처음으로**를 눌러 이용을 마친 뒤에도 회원은 웹에서 다시 로그인해 조회할 수 있다.

## 키오스크 비회원 주문 (2026-12-09)

`my-app`은 공개 카탈로그에서 받은 메뉴·옵션 UUID로 `POST /api/orders/quote`에 견적을 요청한다. 모의 결제는 견적 ID와 `Idempotency-Key`로 `POST /api/kiosk/orders`를 호출한다. 승인된 주문은 직원 보드에 접수되고, 주문 상태와 영수증은 `/api/kiosk/orders/{orderId}/stream`의 변경 이벤트를 받아 다시 조회한다. 단말의 **처음으로**는 Spring 세션을 종료하고 장바구니와 결제 재시도 정보를 비운다.

이전 단말 모델의 숫자 ID·단일 가격·현금 결제 선택은 Spring 계약과 차이가 있었다. 단말은 UUID·상품별 정가와 판매가·옵션별 금액을 사용하고, 결제는 체크카드·신용카드·간편결제로 전송한다. 영수증은 서버 가격과 결제 당시 품목을 사용한다. [키오스크 DTO](../my-app/dto/kiosk.ts)

## 고객 메뉴 조회 (2026-12-09)

`userapp`은 `GET /api/category`에서 받은 UUID로 `GET /api/menu?categoryId=…`를 호출한다. 전체 탭은 `GET /api/menu`, 인기 탭은 `GET /api/menu/popular?limit=5`, 상품 선택은 `GET /api/menu/{menuId}`를 사용한다. 상세의 `optionGroups[].items[]`에서 필수·복수 선택 여부와 선택지별 두 가격을 읽는다. 품절은 표시하고 숨김은 조회에서 제외한다. 별도 키오스크 `my-app`에는 이 변경을 적용하지 않았다. [메뉴 DTO](../userapp/dto/catalog.ts) · [로컬 예시 카탈로그](../../CafeManagementSystem/db/samples/catalog-local.sql)

## 직원 주문 보드 (2026-12-09)

회원의 모의 결제가 승인되면 직원 보드에 주문이 접수된다. 티켓의 **주문 상세**를 열면 `GET /api/manager/orders/{id}`에서 받은 메뉴·옵션·수량·금액을 볼 수 있다. 회원 주문은 결제 당시 정보를 담은 `OrderDetail`을 반환한다. 결제 기록이 없는 기존 주방 주문은 `KitchenTicket`의 품목별 옵션 요약·수량과 주문 합계를 표시한다. 두 경우 모두 기존 DTO를 사용한다.

직원은 보드와 상세에서 **제조 시작 → 제조 완료 → 수령 완료**를 처리한다. 상태 변경은 `PATCH /api/manager/orders/{id}/status`에 현재 버전과 CSRF 토큰을 보낸다. 회원과 직원은 접수 단계에서만 취소할 수 있으며, 제조 시작 뒤의 취소 요청은 HTTP 409를 반환한다. 수령 완료 티켓은 보드에서 빠지고, 회원 영수증에는 원래 결제 정보가 남는다.

직원 보드는 `/api/manager/orders/stream`, 회원의 **내 주문**은 `/api/users/orders/stream`, **영수증**은 `/api/users/orders/{orderId}/stream`을 구독한다. Spring이 주문 변경을 저장한 뒤 `order-changed` 이벤트를 보내면 화면이 최신 데이터를 읽는다. 회원 스트림에는 본인 주문만 전달된다. 연결이 끊긴 동안에는 주기 조회를 사용하고, 재연결되면 최신 상태를 다시 읽는다.

아래는 이전 연동 기록이다.

2026-12-04 4주차 재검토. 서버는 `feat/user-and-auth`의 `3734d90`에 로컬 주문 엔티티 3종과 `db/init_full.sql` 수정을 포함한 상태다. 프런트는 `main`의 `f4a4659`에 기존 프록시 수정을 적용한 작업 트리다. 고객용 `userapp`, 직원용 `staffapp`, 별도 키오스크 `my-app`을 검토했다. 요구사항 출처는 `20261204_팀프로젝트_4주차.md` 1~3절과 4절의 시스템 설명이다.

## 최초 연동 점검 기록

이 절과 아래 표는 최초 프록시 점검 당시의 결과다. 이후 연결한 카테고리·메뉴·주문 기능은 문서 앞부분의 기능별 기록에서 확인할 수 있다.

- **주문 엔티티 등록 오류는 해결됐다.** `Order`, `OrderItem`, `OrderOptionItem`에 `@Entity`와 관계 매핑이 추가돼 `Not a managed type` 오류가 사라졌다. 기본 로컬 H2 설정에서 새로 빌드한 JAR이 기동했고 세 Next.js 앱을 통해 실제 HTTP 요청을 받았다. [주문 엔티티](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/order/entity/Order.java)
- **기본 로컬 H2에서 주문 테이블 생성은 여전히 실패한다.** Hibernate가 예약어 `order`를 인용하지 않고 `create table order (...)`를 실행한다. H2가 이를 거부하고, `order_item.order_id`에서 주문을 참조하는 외래 키 생성도 실패한다. 현재 로컬 설정은 예약어 예외에 `USER`만 포함한다. [로컬 설정](../../CafeManagementSystem/src/main/resources/application-local.properties)
- **주문 금액을 저장할 구조가 추가됐다.** 주문 총액, 상품 단가, 선택지 단가를 각각 정가와 판매가로 보관할 필드와 주문 수량·연관 키가 있다. 주문 서비스와 HTTP DTO는 그대로여서 주문 시점에 값을 저장하고 응답하는 흐름은 미구현이다. [주문 항목](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/order/entity/OrderItem.java) · [주문 선택지](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/order/entity/OrderOptionItem.java)
- **기존 FE 호출 중 대응 HTTP 매핑이 없는 기능은 11종이다.** 메뉴 상세와 관리자 주문 목록은 GET 매핑이 있으나, 권한·경로·응답 형식이 화면과 맞지 않는다.
- Java 컴파일과 `bootJar`는 성공했다. Spring 테스트는 36개 중 **13개 통과, 23개 실패**다. 7개는 테스트 SQL이 실제 `user` 테이블 대신 `cafe_users`를 참조해 실패했다. 16개는 MVC 테스트 컨텍스트에서 JPA 메타모델이 비어 초기화에 실패한 두 테스트 클래스에 속한다. 고객 앱의 모의 API 계약 테스트 5개와 세 앱의 rewrite 설정 확인은 통과했다.

## 실제 프록시 검증

세 앱의 Next.js 프로덕션 빌드를 각각 로컬에서 실행해 Spring과 연결했다. 직원 계정과 상품 데이터를 일회용 H2에 넣고 다음 결과를 확인했다.

| 요청 | 실제 응답 |
| --- | --- |
| 세 앱 `GET /api/health`, 비로그인 `GET /api/me` | 각각 HTTP 200, `data.status = UP`과 `data.role = GUEST`. 주문 테이블 DDL 오류가 발생한 상태에서도 이 요청들은 성공했다. |
| 고객·키오스크 `GET /api/category` | HTTP 200. Spring은 문자열 UUID `id`, `categoryName`, `upperCategory`를 반환했다. 이후 `userapp`에 이 응답을 읽는 변환기를 적용했다. 별도 키오스크 `my-app`은 기존 숫자 ID 형식을 사용한다. |
| 고객·키오스크 `GET /api/menu`, `GET /api/menus/1`, `GET /api/menus/popular?limit=5` | 목록은 401, 프런트가 사용하는 복수형 상세와 인기 메뉴 경로는 각각 404였다. |
| 키오스크 메뉴 스트림·주문 조회 | `GET /api/menus/stream`은 404, 비로그인 주문번호 조회는 401이었다. 고객 주문 HTTP 매핑 유무는 아래 컨트롤러 코드에서 별도로 확인했다. |
| 직원 로그인 → 현재 세션 조회 → 로그아웃 | CSRF 헤더와 세션 쿠키를 사용해 `GUEST → EMPLOYEE → GUEST` 전환을 확인했다. 로그인·로그아웃은 모두 HTTP 200이었다. |
| 직원 로그인 후 주문 보드 조회 | 화면이 쓰는 `GET /api/staff/orders`는 403, 직원 권한 규칙과 일치하는 `GET /api/manager/orders`는 404였다. |

## 프록시와 주요 API

세 앱은 같은 출처의 `/api/*`를 서버 환경 변수 `BACKEND_URL`의 `/app/*`로 전달한다. 기본 주소는 `http://127.0.0.1:18080`이고 `GET /api/health`만 `/actuator/health`로 연결한다. 아래 표에는 최초 점검 당시의 권한과 응답을 기록했다.

| 기능 | 현재 경로와 구현 | 화면에 미치는 영향 |
| --- | --- | --- |
| 카테고리 목록 | FE `GET /api/category` → Spring `GET /app/category`. 공개 조회이며 `findAll()` 결과를 반환한다. | `userapp`은 `upperCategory.id` 또는 계약의 `parentId`를 읽어 `{id, categoryName, parentId}`를 만들고 UUID로 탭을 선택한다. `my-app`에는 기존 불일치가 남아 있다. [고객 카탈로그 DTO](../userapp/dto/catalog.ts) |
| 메뉴 목록·상세 | Spring에 `GET /app/menu`, `GET /app/menu/{id}`가 있다. 공개 규칙은 복수형 `/app/menus/**`이고, 서비스는 필드 없는 `MenuList`·`MenuDetail`을 생성한다. | FE 목록은 단수 경로에 도달하지만 권한과 응답이 맞지 않는다. 상세는 FE가 복수형 `/api/menus/{id}`를 사용하며, 기대하는 가격·상태·옵션 그룹도 받을 수 없다. [컨트롤러](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/menu/controller/MenuController.java) · [서비스](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/menu/service/MenuService.java) |
| 고객 주문 생성·조회 | `OrderController`에 클래스 경로 `/app/order`와 자바 메서드가 생겼다. 생성·조회 메서드에 HTTP 매핑이 없고, 생성 서비스는 `false`, 조회 메서드는 `null`을 반환한다. | FE의 `POST /api/orders`, `GET /api/orders/{orderNo}`를 연결할 수 없다. 생성 메서드의 선언도 불리언이어서 FE가 다음 화면에 필요한 `orderNo`를 얻을 수 없다. [고객 주문 컨트롤러](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/order/controller/OrderController.java) |
| 직원 주문 목록·상태 변경·취소 | 관리자 컨트롤러에 `GET /admin/order`가 있다. 서비스 결과는 `null`이며 직원·관리자에게 허용된 경로는 `/app/manager/orders/**`다. 상태 변경·취소는 매핑이 없다. | 직원 앱은 `/api/staff/orders`를 호출한다. 일반 rewrite는 `/app`을 붙이므로 `/admin/order`에 도달하지 않는다. 전용 rewrite를 추가해도 현재 권한과 반환값으로는 보드를 채울 수 없다. [관리자 주문 컨트롤러](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/order/controller/AdminOrderController.java) · [보안 설정](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/common/security/AccountSecurityConfiguration.java) |
| 고객·직원·관리자 인증 | Spring에 `POST /app/users/register`, `/app/users/login`, `/app/manager/login`, `/app/admin/login`이 있고 역할별 로그인을 구분한다. 세 앱 프록시는 `/api/csrf`, `/api/me`, `/api/logout`도 전달한다. | 직원 폼은 직원용 로그인, 세션 쿠키, CSRF 헤더와 `data.role`을 사용한다. 관리자 계정은 별도 로그인 경로가 필요하다. 고객 앱에는 가입·로그인 호출 화면이 없다. [세션 컨트롤러](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/users/controller/SessionController.java) · [직원 API](../staffapp/lib/api.ts) |
| 관리자 카테고리·메뉴 관리 | `POST /admin/category/{new,update,delete}`는 서비스까지 연결된다. `POST /admin/menu/new`, `PATCH /admin/menu/update`는 요청 본문을 받지 않고 `null`을 반환한다. | 루트 `/admin/**`는 현재 프록시와 보안 허용 규칙에서 벗어난다. 관리자 상품 관리 화면도 없다. [카테고리 관리](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/menu/controller/AdminCategoryController.java) · [메뉴 관리](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/menu/controller/AdminMenuController.java) |

## 4주차 요구사항과 DTO 차이

| 요구사항 | 확인 결과 |
| --- | --- |
| 메뉴 진입 전 회원가입·로그인 또는 비회원 주문 | 고객 앱은 언어 → 매장/포장 → 메뉴로 이동한다. 가입·로그인 선택과 회원 주문 이력 조회 화면이 없다. 기존 요구사항은 비회원 주문을 현장 키오스크에 허용하고 모바일·웹 주문에는 로그인을 요구한다. 4주차의 비회원 선택을 제공할 채널은 구분해야 한다. 마이페이지는 4주차 문서에서 취소선으로 제외됐고, 회원이 웹에서 주문을 확인하는 요구는 남아 있다. [기존 채널 요구사항](../../CafeManagementSystem/Requirement.md) · [고객 첫 화면](../userapp/app/page.tsx) |
| 장바구니와 모의 결제 | 고객 화면에서 옵션을 고르고 수량을 조절하며 항목을 삭제할 수 있다. React 메모리의 장바구니는 결제 화면까지 이어지지만 새로고침하면 사라진다. 회원 계정별 저장·복원 API는 없다. 결제 수단을 선택해 주문을 요청하는 화면은 있지만, 주문번호를 받는 모의 결제 완료 흐름은 막혀 있다. [장바구니](../userapp/lib/store.tsx) · [결제 화면](../userapp/app/checkout/page.tsx) |
| 주문 내역과 정가·판매가 | 4주차 요구는 주문 ID, 상품별 ID·수량·두 단가, 선택지별 ID·두 단가, 주문의 정가·판매가 합계다. 각 합계는 상품별로 `(상품 단가 + 선택된 옵션 단가의 합) × 수량`을 구해 더한다. FE는 단일 `price + ΣextraPrice`로 한 총액을 계산하며 조회 DTO에는 `optionSummary`와 단일 `totalAmount`가 있다. Spring의 `OrderRequest`와 `OrderOptionItem` 레코드는 비어 있고 `OrderDetail`에는 `menuItemId`와 선택지 목록만 있다. `OrderList`는 목록을 `orders`로 감싸며 직원 FE는 배열을 기대한다. [Spring 주문 DTO](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/order/payload/OrderPayload.java) · [현재 고객 화면의 주문 DTO](../userapp/dto/legacy.ts) · [Spring 계약의 주문 DTO](../userapp/dto/order.ts) |
| 주문 직후 조회 | 고객 결제 성공 시 `/order/{orderNo}`로 이동하지만 실제 `userapp` 상태 화면은 `/oder/{orderNo}`에 있다. 주문 API가 완성돼도 이 경로를 맞춰야 한다. [결제 후 이동](../userapp/app/checkout/page.tsx) · [주문 상태 화면](../userapp/app/oder/%5BorderNo%5D/page.tsx) |
| 상품·옵션 그룹·선택지 이미지 등록과 표시 | Spring 등록 DTO와 서비스에는 각각 `imageUrl`, `optionImageUrl`, `itemImageUrl` 및 URL 저장 코드가 있다. 관리자 등록 HTTP 메서드가 서비스를 호출하지 않고, 고객 조회 DTO에는 이미지가 없다. 관리자 입력 화면과 고객의 세 단계 이미지 렌더링도 없다. [Spring 메뉴 DTO](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/domains/menu/payload/MenuPayload.java) · [고객 옵션 화면](../userapp/components/OptionSheet.tsx) |
| DB 초기화·시연 데이터 | `db/init_full.sql`에 주문 테이블 3종이 추가됐다. 이 스크립트는 주문 키를 `BINARY(16)`으로 정의하지만 JPA의 공통 ID는 길이 36의 문자열이다. 주문 총 정가·판매가는 스크립트에서 필수이고 JPA에서는 null을 허용한다. 상품 테이블에 JPA가 요구하는 `name` 열이 없고, 선택지의 `menu_option_id` 외래 키는 선택지 테이블 자신을 참조한다. 예시 상품 INSERT는 없다. 이 비교에는 저장소의 SQL을 사용했으며 실제 RDS의 스키마와 데이터는 확인하지 않았다. [초기화 SQL](../../CafeManagementSystem/db/init_full.sql) · [공통 ID](../../CafeManagementSystem/src/main/java/com/example/cafemanagementsystem/common/entity/BaseEntity.java) |
| 개발 문서·발표 | 요구사항 Markdown과 HWP 초안은 있다. HWP에는 카페 요구사항이 작성돼 있으나 상세 명세 표와 시스템 구조·클래스 그림에는 예제가 남아 있다. 확인한 세 작업 폴더에서 발표용 PPT는 찾지 못했다. 4주차 계획은 12월 7일 개발 종료, 이후 PPT 준비, 12월 11일 발표다. 시연 전 확인할 흐름은 고객 주문 생성 → 주문번호·두 금액 조회 → 직원 보드 상태 변경이다. [요구사항](../../CafeManagementSystem/Requirement.md) |

### 대응 HTTP 매핑이 없는 기존 FE 호출 11종

| 구분 | FE에 남아 있는 요청 |
| --- | --- |
| 메뉴 2종 | 인기 `GET /api/menus/popular`, 변경 스트림 `GET /api/menus/stream` |
| 고객 주문 7종 | 생성 `POST /api/orders`, 조회 `GET /api/orders/{orderNo}`, 취소 `POST /api/orders/{orderNo}/cancel`, 견적 `POST /api/orders/quote`, 상태·영수증·스트림 `GET /api/orders/{orderNo}/{status,receipt,stream}` |
| 직원 주문 2종 | 상태 변경 `PATCH /api/staff/orders/{id}/status`, 취소 `POST /api/staff/orders/{id}/cancel` |

견적·상태·영수증·주문 스트림은 별도 키오스크의 API 헬퍼까지 포함한 집계다. 회원 장바구니 저장·복원과 회원 주문 이력 목록은 4주차에서 확인해야 할 추가 요구로, 위의 기존 호출 수에는 포함되지 않는다.
