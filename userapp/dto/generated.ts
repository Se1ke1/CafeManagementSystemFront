// Generated from the Spring OpenAPI contract. Refresh with npm run dto:generate.
export interface paths {
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 서버 및 DB 연결 상태 */
        get: operations["health"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/csrf": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 현재 세션의 CSRF 토큰 */
        get: operations["issueCsrf"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 현재 역할 및 계정 */
        get: operations["getCurrentAccount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 일반 회원 가입 */
        post: operations["registerCustomer"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 고객 로그인 */
        post: operations["loginCustomer"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/manager/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 직원 로그인 */
        post: operations["loginEmployee"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 관리자 로그인 */
        post: operations["loginAdmin"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 현재 세션 종료 */
        post: operations["logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * 활성 직원·관리자 목록
         * @description 활성 직원과 관리자를 계정 UUID 오름차순으로 반환한다.
         */
        get: operations["listStaffAccounts"];
        put?: never;
        /** 직원 또는 관리자 등록 */
        post: operations["registerStaffAccount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/accounts/{accountId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** 직원 또는 관리자 비활성화 */
        delete: operations["deactivateStaffAccount"];
        options?: never;
        head?: never;
        /** 직원 또는 관리자 수정 */
        patch: operations["updateStaffAccount"];
        trace?: never;
    };
    "/category": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 카테고리 트리용 평면 목록 */
        get: operations["listCategories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/menu": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 고객 메뉴 목록 */
        get: operations["listMenus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/menu/popular": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 관리자가 지정한 인기 메뉴 */
        get: operations["listPopularMenus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/menu/stream": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 메뉴·카테고리 변경 알림 */
        get: operations["watchCatalog"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/menu/{menuId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 메뉴 및 옵션 상세 */
        get: operations["getMenu"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/category": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 카테고리 등록 */
        post: operations["createCategory"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/category/{categoryId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** 이름 및 상위 카테고리 변경 */
        put: operations["replaceCategory"];
        post?: never;
        /** 빈 카테고리 삭제 */
        delete: operations["deleteCategory"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/menu": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 숨김을 포함한 관리 목록 */
        get: operations["listAdminMenus"];
        put?: never;
        /**
         * 상품·옵션·선택지 등록
         * @description 유예 기간이 끝나 정리가 확정된 이미지나 다른 DB용 이미지를 새로 연결하면 409를 반환한다.
         */
        post: operations["createMenu"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/menu/{menuId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 숨김을 포함한 관리 상세 */
        get: operations["getAdminMenu"];
        /**
         * 상품·옵션·선택지 전체 수정
         * @description 정리 대상이 확정된 이미지의 재연결은 409 CATALOG_IMAGE_EXPIRED로 실패한다. 파일을 다시 올려 새 URL로 저장한다.
         */
        put: operations["replaceMenu"];
        post?: never;
        /** 메뉴 판매 종료 및 목록에서 제거 */
        delete: operations["withdrawMenu"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/menu/{menuId}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** 판매·품절·숨김 전환 */
        patch: operations["setMenuStatus"];
        trace?: never;
    };
    "/admin/menu/display-order": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** 카테고리 내 메뉴 표시 순서 저장 */
        put: operations["reorderMenus"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/images": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 상품·옵션 공용 이미지 업로드
         * @description 관리자 세션으로 JPEG·PNG·WebP 파일 한 장을 올린다. Spring이 실제 형식과 해상도를 검사하고 S3에 새 키로 저장한 뒤 브라우저용 URL을 반환한다. 메뉴 등록·수정 시 해당 상품, 옵션 그룹 또는 선택지의 imageUrl에 이 값을 넣는다. 메뉴 저장 트랜잭션이 커밋되면 카탈로그 변경 이벤트를 발행한다.
         */
        post: operations["uploadCatalogImage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/cart": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 로그인 회원의 서버 장바구니 */
        get: operations["getCart"];
        /** 담기·수량 변경·삭제·전체 비우기 */
        put: operations["replaceCart"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/orders/quote": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * 선택 항목의 현재 가격 확인
         * @description 비회원도 현재 세션으로 견적을 받을 수 있다. 견적은 5분 동안 유효하며 한 세션에 유효한 견적이 64개이면 다음 발급 요청에 429를 반환한다.
         */
        post: operations["quoteOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 회원 본인 주문 이력 */
        get: operations["listMyOrders"];
        put?: never;
        /** 주문 생성 및 모의 결제 */
        post: operations["createCustomerOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/orders/stream": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 로그인한 회원의 신규 주문 및 상태 변경 알림 */
        get: operations["watchCustomerOrders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/orders/{orderId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 본인 주문 상세 */
        get: operations["getCustomerOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/orders/{orderId}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 현재 주문 상태 */
        get: operations["getCustomerOrderStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/orders/{orderId}/receipt": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 영수증 재조회 */
        get: operations["getCustomerReceipt"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/orders/{orderId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 접수 상태의 본인 주문 취소 */
        post: operations["cancelCustomerOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/orders/{orderId}/stream": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 주문 상태 변경 구독 */
        get: operations["watchCustomerOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/kiosk/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 현장 주문 생성 및 모의 결제 */
        post: operations["createKioskOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/kiosk/orders/{orderId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 본인 주문 상세 */
        get: operations["getKioskOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/kiosk/orders/{orderId}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 현재 주문 상태 */
        get: operations["getKioskOrderStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/kiosk/orders/{orderId}/receipt": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 영수증 재조회 */
        get: operations["getKioskReceipt"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/kiosk/orders/{orderId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 접수 상태의 본인 주문 취소 */
        post: operations["cancelKioskOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/kiosk/orders/{orderId}/stream": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 주문 상태 변경 구독 */
        get: operations["watchKioskOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/manager/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 직원·관리자 진행 중 주문 보드 */
        get: operations["listKitchenOrders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/manager/orders/{orderId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 주방 주문 상세 */
        get: operations["getKitchenOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/manager/orders/{orderId}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** 제조·수령 단계 전환 */
        patch: operations["advanceKitchenOrder"];
        trace?: never;
    };
    "/manager/orders/{orderId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 직원·관리자 주문 취소 */
        post: operations["cancelKitchenOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/manager/orders/stream": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 신규 주문 및 상태 변경 알림 */
        get: operations["watchKitchen"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 백업 주기·감사 대상 조회 */
        get: operations["getOperationsSettings"];
        /** 백업 주기·감사 대상 전체 저장 */
        put: operations["setOperationsSettings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/audit-logs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 기록된 주요 동작 조회 */
        get: operations["browseAuditLogs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/admin/backups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** 자동 백업 실행 결과 조회 */
        get: operations["browseBackupRuns"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * Format: uuid
         * @description 리소스 식별자. Java UUID/String, TypeScript string.
         */
        Id: string;
        /** @description KRW 정수 금액. JSON에서 안전하게 표현 가능한 범위. */
        Money: number;
        /** @description 옵션 한 개의 원화 가격 증감분. 할인 선택지는 음수 가능. */
        PriceAdjustment: number;
        /**
         * Format: date-time
         * @description 시간대가 있는 ISO 8601 시각. 서버는 UTC Z를 반환한다.
         */
        Instant: string;
        /** @description 같은 상품·옵션 조합 한 줄의 수량. 99는 제안 상한이다. */
        Quantity: number;
        /**
         * Format: uri
         * @description 브라우저에서 접근할 수 있는 이미지 URL. 배포는 HTTPS, 로컬은 HTTP 허용.
         */
        ImageUrl: string;
        /** @enum {string} */
        MenuStatus: "ON_SALE" | "SOLD_OUT" | "HIDDEN";
        Health: {
            status: string;
        } & {
            [key: string]: unknown;
        };
        ApiError: {
            code: string;
            message: string;
        };
        CsrfToken: {
            headerName: string;
            parameterName: string;
            token: string;
        };
        /** @enum {string} */
        StaffRole: "EMPLOYEE" | "ADMIN";
        /**
         * @example {
         *       "id": "00000000-0000-4000-8000-000000000001",
         *       "username": "barista01",
         *       "name": "직원",
         *       "role": "EMPLOYEE"
         *     }
         */
        Account: {
            id: components["schemas"]["Id"];
            username: string;
            name: string;
            /** @enum {string} */
            role: "USER" | "EMPLOYEE" | "ADMIN";
        };
        /**
         * @example {
         *       "role": "GUEST"
         *     }
         */
        CurrentAccount: {
            /** @constant */
            role: "GUEST";
        } | components["schemas"]["Account"];
        LoginRequest: {
            /** @description 사용자가 입력하는 로그인명. 서버가 앞뒤 공백을 제거한 뒤 1~100자로 제한한다. */
            id: string;
            /**
             * Format: password
             * @description 공백만 입력할 수 없고 UTF-8 기준 최대 72바이트. 원문을 유지한다.
             */
            password: string;
        };
        CustomerRegistration: {
            /** @description 사용자가 입력하는 로그인명. 서버가 앞뒤 공백을 제거한 뒤 1~100자로 제한한다. */
            id: string;
            /**
             * Format: password
             * @description 공백만 입력할 수 없고 UTF-8 기준 최대 72바이트. 원문을 유지한다.
             */
            password: string;
            name: string;
        };
        StaffRegistration: {
            /** @description 사용자가 입력하는 로그인명. 서버가 앞뒤 공백을 제거한 뒤 1~100자로 제한한다. */
            id: string;
            /**
             * Format: password
             * @description 공백만 입력할 수 없고 UTF-8 기준 최대 72바이트. 원문을 유지한다.
             */
            password: string;
            name: string;
            role: components["schemas"]["StaffRole"];
        };
        /** @description 생략과 null은 기존 값 유지. 이름과 비밀번호만 수정 가능. */
        StaffUpdate: {
            name?: string | null;
            password?: string | null;
        };
        AccountPage: {
            items: components["schemas"]["Account"][];
            nextCursor: string | null;
        };
        /**
         * @example {
         *       "id": "00000000-0000-4000-8000-000000000005",
         *       "categoryName": "커피",
         *       "parentId": null
         *     }
         */
        Category: {
            id: components["schemas"]["Id"];
            categoryName: string;
            parentId: components["schemas"]["Id"] | null;
        };
        CategoryList: components["schemas"]["Category"][];
        CategoryWrite: {
            categoryName: string;
            parentId: components["schemas"]["Id"] | null;
        };
        OptionItem: {
            id: components["schemas"]["Id"];
            name: string;
            description: string | null;
            imageUrl: components["schemas"]["ImageUrl"] | null;
            basePrice: components["schemas"]["PriceAdjustment"];
            sellPrice: components["schemas"]["PriceAdjustment"];
        };
        /** @description id를 생략하면 신규 선택지. 수정 시 기존 id를 보낸다. */
        OptionItemWrite: {
            id?: components["schemas"]["Id"];
            name: string;
            description: string | null;
            imageUrl: components["schemas"]["ImageUrl"] | null;
            basePrice: components["schemas"]["PriceAdjustment"];
            sellPrice: components["schemas"]["PriceAdjustment"];
        };
        OptionGroup: {
            id: components["schemas"]["Id"];
            name: string;
            description: string | null;
            imageUrl: components["schemas"]["ImageUrl"] | null;
            required: boolean;
            multiple: boolean;
            items: components["schemas"]["OptionItem"][];
        };
        /** @description 기존 그룹은 id 유지. 배열 순서가 화면 표시 순서다. */
        OptionGroupWrite: {
            id?: components["schemas"]["Id"];
            name: string;
            description: string | null;
            imageUrl: components["schemas"]["ImageUrl"] | null;
            required: boolean;
            multiple: boolean;
            items: components["schemas"]["OptionItemWrite"][];
        };
        MenuSummary: {
            id: components["schemas"]["Id"];
            categoryId: components["schemas"]["Id"];
            name: string;
            imageUrl: components["schemas"]["ImageUrl"] | null;
            basePrice: components["schemas"]["Money"];
            sellPrice: components["schemas"]["Money"];
            status: components["schemas"]["MenuStatus"];
            isPopular: boolean;
            displayOrder: number;
        };
        /**
         * @example {
         *       "id": "00000000-0000-4000-8000-000000000010",
         *       "categoryId": "00000000-0000-4000-8000-000000000005",
         *       "name": "카페라테",
         *       "imageUrl": null,
         *       "basePrice": 5000,
         *       "sellPrice": 4500,
         *       "status": "ON_SALE",
         *       "isPopular": true,
         *       "displayOrder": 1,
         *       "description": "에스프레소와 우유",
         *       "optionGroups": [
         *         {
         *           "id": "00000000-0000-4000-8000-000000000011",
         *           "name": "우유",
         *           "description": null,
         *           "imageUrl": null,
         *           "required": true,
         *           "multiple": false,
         *           "items": [
         *             {
         *               "id": "00000000-0000-4000-8000-000000000012",
         *               "name": "귀리 우유",
         *               "description": null,
         *               "imageUrl": null,
         *               "basePrice": 500,
         *               "sellPrice": 300
         *             }
         *           ]
         *         },
         *         {
         *           "id": "00000000-0000-4000-8000-000000000013",
         *           "name": "샷",
         *           "description": null,
         *           "imageUrl": null,
         *           "required": false,
         *           "multiple": false,
         *           "items": [
         *             {
         *               "id": "00000000-0000-4000-8000-000000000014",
         *               "name": "샷 추가",
         *               "description": null,
         *               "imageUrl": null,
         *               "basePrice": 500,
         *               "sellPrice": 500
         *             }
         *           ]
         *         }
         *       ]
         *     }
         */
        MenuDetail: {
            id: components["schemas"]["Id"];
            categoryId: components["schemas"]["Id"];
            name: string;
            imageUrl: components["schemas"]["ImageUrl"] | null;
            basePrice: components["schemas"]["Money"];
            sellPrice: components["schemas"]["Money"];
            status: components["schemas"]["MenuStatus"];
            isPopular: boolean;
            displayOrder: number;
            description: string | null;
            optionGroups: components["schemas"]["OptionGroup"][];
        };
        MenuList: components["schemas"]["MenuSummary"][];
        MenuWrite: {
            categoryId: components["schemas"]["Id"];
            name: string;
            imageUrl: components["schemas"]["ImageUrl"] | null;
            basePrice: components["schemas"]["Money"];
            sellPrice: components["schemas"]["Money"];
            status: components["schemas"]["MenuStatus"];
            isPopular: boolean;
            description: string | null;
            optionGroups: components["schemas"]["OptionGroupWrite"][];
        };
        MenuStatusUpdate: {
            status: components["schemas"]["MenuStatus"];
        };
        /** @description 해당 카테고리의 삭제되지 않은 전체 메뉴 ID를 원하는 순서대로 전송한다. */
        MenuReorder: {
            categoryId: components["schemas"]["Id"];
            menuIds: components["schemas"]["Id"][];
        };
        ImageUpload: {
            /**
             * Format: binary
             * @description JPEG, PNG, WebP 파일 한 장. 5 MiB 이하, 가로×세로 16,000,000픽셀 이하.
             */
            file: Blob;
        };
        ImageUploadResult: {
            imageUrl: components["schemas"]["ImageUrl"];
        };
        CatalogChanged: {
            /** @enum {string} */
            scope: "MENU" | "CATEGORY";
            id: components["schemas"]["Id"];
            occurredAt: components["schemas"]["Instant"];
        };
        /** @enum {string} */
        OrderType: "DINE_IN" | "TAKE_OUT";
        /** @enum {string} */
        OrderStatus: "RECEIVED" | "PREPARING" | "READY" | "COMPLETED" | "CANCELLED";
        /** @enum {string} */
        NotificationChannel: "ORDER_NUMBER" | "SMS" | "KAKAO_ALIMTALK";
        NotificationChoice: {
            /** @constant */
            channel: "ORDER_NUMBER";
        } | {
            /** @enum {string} */
            channel: "SMS" | "KAKAO_ALIMTALK";
            /** @description 국가 번호를 포함한 전화번호. 예: +821012345678. */
            phoneNumber: string;
        };
        PaymentSelection: {
            /** @enum {string} */
            method: "CREDIT_CARD" | "DEBIT_CARD";
        } | {
            /** @constant */
            method: "MOBILE_PAY";
            /** @enum {string} */
            provider: "KAKAO_PAY" | "TOSS_PAY";
        };
        /** @description 같은 선택지를 한 줄에 중복 전송할 수 없다. 선택하지 않은 선택 그룹은 빈 선택으로 표현한다. */
        CartItemInput: {
            menuId: components["schemas"]["Id"];
            quantity: components["schemas"]["Quantity"];
            optionItemIds: components["schemas"]["Id"][];
        };
        OptionPriceSnapshot: {
            groupId: components["schemas"]["Id"];
            groupName: string;
            optionItemId: components["schemas"]["Id"];
            optionItemName: string;
            basePrice: components["schemas"]["PriceAdjustment"];
            sellPrice: components["schemas"]["PriceAdjustment"];
        };
        /** @description basePrice/sellPrice는 옵션을 더하기 전 한 개의 상품 가격이다. unit은 옵션 포함 단가, line은 수량을 곱한 금액. */
        PricedLine: {
            menuId: components["schemas"]["Id"];
            menuName: string;
            quantity: components["schemas"]["Quantity"];
            basePrice: components["schemas"]["Money"];
            sellPrice: components["schemas"]["Money"];
            selectedOptions: components["schemas"]["OptionPriceSnapshot"][];
            unitBaseAmount: components["schemas"]["Money"];
            unitSellAmount: components["schemas"]["Money"];
            lineBaseAmount: components["schemas"]["Money"];
            lineSellAmount: components["schemas"]["Money"];
        };
        CartLine: {
            selection: components["schemas"]["CartItemInput"];
            /** @constant */
            availability: "AVAILABLE";
            pricing: components["schemas"]["PricedLine"];
        } | {
            selection: components["schemas"]["CartItemInput"];
            /** @enum {string} */
            availability: "SOLD_OUT" | "UNAVAILABLE" | "OPTIONS_CHANGED";
            pricing: null;
            /** @description 마지막 저장 시점의 상품명과 선택지명. 구매 불가 항목을 다른 기기에서도 식별할 수 있다. */
            lastSelectionLabel: string;
        };
        /**
         * @description 구매 불가 항목이 하나라도 있으면 두 합계는 null, 빈 장바구니면 둘 다 0.
         * @example {
         *       "version": 3,
         *       "items": [
         *         {
         *           "selection": {
         *             "menuId": "00000000-0000-4000-8000-000000000010",
         *             "quantity": 2,
         *             "optionItemIds": [
         *               "00000000-0000-4000-8000-000000000012",
         *               "00000000-0000-4000-8000-000000000014"
         *             ]
         *           },
         *           "availability": "AVAILABLE",
         *           "pricing": {
         *             "menuId": "00000000-0000-4000-8000-000000000010",
         *             "menuName": "카페라테",
         *             "quantity": 2,
         *             "basePrice": 5000,
         *             "sellPrice": 4500,
         *             "selectedOptions": [
         *               {
         *                 "groupId": "00000000-0000-4000-8000-000000000011",
         *                 "groupName": "우유",
         *                 "optionItemId": "00000000-0000-4000-8000-000000000012",
         *                 "optionItemName": "귀리 우유",
         *                 "basePrice": 500,
         *                 "sellPrice": 300
         *               },
         *               {
         *                 "groupId": "00000000-0000-4000-8000-000000000013",
         *                 "groupName": "샷",
         *                 "optionItemId": "00000000-0000-4000-8000-000000000014",
         *                 "optionItemName": "샷 추가",
         *                 "basePrice": 500,
         *                 "sellPrice": 500
         *               }
         *             ],
         *             "unitBaseAmount": 6000,
         *             "unitSellAmount": 5300,
         *             "lineBaseAmount": 12000,
         *             "lineSellAmount": 10600
         *           }
         *         },
         *         {
         *           "selection": {
         *             "menuId": "00000000-0000-4000-8000-000000000020",
         *             "quantity": 1,
         *             "optionItemIds": []
         *           },
         *           "availability": "AVAILABLE",
         *           "pricing": {
         *             "menuId": "00000000-0000-4000-8000-000000000020",
         *             "menuName": "쿠키",
         *             "quantity": 1,
         *             "basePrice": 3000,
         *             "sellPrice": 2800,
         *             "selectedOptions": [],
         *             "unitBaseAmount": 3000,
         *             "unitSellAmount": 2800,
         *             "lineBaseAmount": 3000,
         *             "lineSellAmount": 2800
         *           }
         *         }
         *       ],
         *       "totalBaseAmount": 15000,
         *       "totalSellAmount": 13400
         *     }
         */
        CartView: {
            version: number;
            items: components["schemas"]["CartLine"][];
            totalBaseAmount: components["schemas"]["Money"] | null;
            totalSellAmount: components["schemas"]["Money"] | null;
        };
        /**
         * @example {
         *       "expectedVersion": 2,
         *       "items": [
         *         {
         *           "menuId": "00000000-0000-4000-8000-000000000010",
         *           "quantity": 2,
         *           "optionItemIds": [
         *             "00000000-0000-4000-8000-000000000012",
         *             "00000000-0000-4000-8000-000000000014"
         *           ]
         *         },
         *         {
         *           "menuId": "00000000-0000-4000-8000-000000000020",
         *           "quantity": 1,
         *           "optionItemIds": []
         *         }
         *       ]
         *     }
         */
        CartReplace: {
            expectedVersion: number;
            items: components["schemas"]["CartItemInput"][];
        };
        /**
         * @description 회원의 저장된 전체 장바구니로 결제할 때만 cartVersion을 보낸다.
         * @example {
         *       "items": [
         *         {
         *           "menuId": "00000000-0000-4000-8000-000000000010",
         *           "quantity": 2,
         *           "optionItemIds": [
         *             "00000000-0000-4000-8000-000000000012",
         *             "00000000-0000-4000-8000-000000000014"
         *           ]
         *         },
         *         {
         *           "menuId": "00000000-0000-4000-8000-000000000020",
         *           "quantity": 1,
         *           "optionItemIds": []
         *         }
         *       ],
         *       "cartVersion": 3
         *     }
         */
        QuoteRequest: {
            items: components["schemas"]["CartItemInput"][];
            cartVersion?: number;
        };
        /**
         * @example {
         *       "quoteId": "00000000-0000-4000-8000-000000000030",
         *       "expiresAt": "2026-12-04T05:15:00Z",
         *       "items": [
         *         {
         *           "menuId": "00000000-0000-4000-8000-000000000010",
         *           "menuName": "카페라테",
         *           "quantity": 2,
         *           "basePrice": 5000,
         *           "sellPrice": 4500,
         *           "selectedOptions": [
         *             {
         *               "groupId": "00000000-0000-4000-8000-000000000011",
         *               "groupName": "우유",
         *               "optionItemId": "00000000-0000-4000-8000-000000000012",
         *               "optionItemName": "귀리 우유",
         *               "basePrice": 500,
         *               "sellPrice": 300
         *             },
         *             {
         *               "groupId": "00000000-0000-4000-8000-000000000013",
         *               "groupName": "샷",
         *               "optionItemId": "00000000-0000-4000-8000-000000000014",
         *               "optionItemName": "샷 추가",
         *               "basePrice": 500,
         *               "sellPrice": 500
         *             }
         *           ],
         *           "unitBaseAmount": 6000,
         *           "unitSellAmount": 5300,
         *           "lineBaseAmount": 12000,
         *           "lineSellAmount": 10600
         *         },
         *         {
         *           "menuId": "00000000-0000-4000-8000-000000000020",
         *           "menuName": "쿠키",
         *           "quantity": 1,
         *           "basePrice": 3000,
         *           "sellPrice": 2800,
         *           "selectedOptions": [],
         *           "unitBaseAmount": 3000,
         *           "unitSellAmount": 2800,
         *           "lineBaseAmount": 3000,
         *           "lineSellAmount": 2800
         *         }
         *       ],
         *       "totalBaseAmount": 15000,
         *       "totalSellAmount": 13400
         *     }
         */
        PriceQuote: {
            quoteId: components["schemas"]["Id"];
            expiresAt: components["schemas"]["Instant"];
            items: components["schemas"]["PricedLine"][];
            totalBaseAmount: components["schemas"]["Money"];
            totalSellAmount: components["schemas"]["Money"];
        };
        /**
         * @example {
         *       "quoteId": "00000000-0000-4000-8000-000000000030",
         *       "orderType": "TAKE_OUT",
         *       "payment": {
         *         "method": "MOBILE_PAY",
         *         "provider": "KAKAO_PAY"
         *       },
         *       "notification": {
         *         "channel": "ORDER_NUMBER"
         *       }
         *     }
         */
        CreateOrder: {
            quoteId: components["schemas"]["Id"];
            orderType: components["schemas"]["OrderType"];
            payment: components["schemas"]["PaymentSelection"];
            notification: components["schemas"]["NotificationChoice"];
            /**
             * @description 가짜 결제 전용 입력. 생략 시 승인 시뮬레이션.
             * @default APPROVED
             * @enum {string}
             */
            mockResult?: "APPROVED" | "DECLINED";
        };
        PaymentView: {
            id: components["schemas"]["Id"];
            selection: components["schemas"]["PaymentSelection"];
            /** @enum {string} */
            status: "PAID" | "REFUNDED";
            amount: components["schemas"]["Money"];
            paidAt: components["schemas"]["Instant"];
            refundedAt: components["schemas"]["Instant"] | null;
        };
        /** @description 회원 이력에서 각 주문의 상품·선택지와 결제 당시 가격을 바로 표시한다. */
        OrderSummary: {
            id: components["schemas"]["Id"];
            /** @description 화면·호출판에 표시하는 주문번호. 권한 확인 및 데이터베이스 키로 사용하지 않는다. */
            orderNo: string;
            orderType: components["schemas"]["OrderType"];
            status: components["schemas"]["OrderStatus"];
            version: number;
            createdAt: components["schemas"]["Instant"];
            updatedAt: components["schemas"]["Instant"];
            totalBaseAmount: components["schemas"]["Money"];
            totalSellAmount: components["schemas"]["Money"];
            items: components["schemas"]["PricedLine"][];
        };
        /**
         * @example {
         *       "id": "00000000-0000-4000-8000-000000000040",
         *       "orderNo": "A017",
         *       "orderType": "TAKE_OUT",
         *       "status": "RECEIVED",
         *       "version": 1,
         *       "createdAt": "2026-12-04T05:11:00Z",
         *       "updatedAt": "2026-12-04T05:11:00Z",
         *       "totalBaseAmount": 15000,
         *       "totalSellAmount": 13400,
         *       "items": [
         *         {
         *           "menuId": "00000000-0000-4000-8000-000000000010",
         *           "menuName": "카페라테",
         *           "quantity": 2,
         *           "basePrice": 5000,
         *           "sellPrice": 4500,
         *           "selectedOptions": [
         *             {
         *               "groupId": "00000000-0000-4000-8000-000000000011",
         *               "groupName": "우유",
         *               "optionItemId": "00000000-0000-4000-8000-000000000012",
         *               "optionItemName": "귀리 우유",
         *               "basePrice": 500,
         *               "sellPrice": 300
         *             },
         *             {
         *               "groupId": "00000000-0000-4000-8000-000000000013",
         *               "groupName": "샷",
         *               "optionItemId": "00000000-0000-4000-8000-000000000014",
         *               "optionItemName": "샷 추가",
         *               "basePrice": 500,
         *               "sellPrice": 500
         *             }
         *           ],
         *           "unitBaseAmount": 6000,
         *           "unitSellAmount": 5300,
         *           "lineBaseAmount": 12000,
         *           "lineSellAmount": 10600
         *         },
         *         {
         *           "menuId": "00000000-0000-4000-8000-000000000020",
         *           "menuName": "쿠키",
         *           "quantity": 1,
         *           "basePrice": 3000,
         *           "sellPrice": 2800,
         *           "selectedOptions": [],
         *           "unitBaseAmount": 3000,
         *           "unitSellAmount": 2800,
         *           "lineBaseAmount": 3000,
         *           "lineSellAmount": 2800
         *         }
         *       ],
         *       "payment": {
         *         "id": "00000000-0000-4000-8000-000000000041",
         *         "selection": {
         *           "method": "MOBILE_PAY",
         *           "provider": "KAKAO_PAY"
         *         },
         *         "status": "PAID",
         *         "amount": 13400,
         *         "paidAt": "2026-12-04T05:11:00Z",
         *         "refundedAt": null
         *       },
         *       "notificationChannel": "ORDER_NUMBER"
         *     }
         */
        OrderDetail: {
            id: components["schemas"]["Id"];
            /** @description 화면·호출판에 표시하는 주문번호. 권한 확인 및 데이터베이스 키로 사용하지 않는다. */
            orderNo: string;
            orderType: components["schemas"]["OrderType"];
            status: components["schemas"]["OrderStatus"];
            version: number;
            createdAt: components["schemas"]["Instant"];
            updatedAt: components["schemas"]["Instant"];
            totalBaseAmount: components["schemas"]["Money"];
            totalSellAmount: components["schemas"]["Money"];
            items: components["schemas"]["PricedLine"][];
            payment: components["schemas"]["PaymentView"];
            notificationChannel: components["schemas"]["NotificationChannel"];
        };
        OrderHistory: {
            items: components["schemas"]["OrderSummary"][];
            nextCursor: string | null;
        };
        KitchenBoard: {
            items: components["schemas"]["KitchenTicket"][];
            nextCursor: string | null;
        };
        KitchenTicket: {
            id: components["schemas"]["Id"];
            createdAt: components["schemas"]["Instant"];
            status: components["schemas"]["OrderStatus"];
            version: number;
            totalSellAmount: components["schemas"]["Money"];
            items: {
                menuName: string;
                quantity: number;
                optionSummary: string | null;
            }[];
        };
        KitchenOrderState: {
            orderId: components["schemas"]["Id"];
            status: components["schemas"]["OrderStatus"];
            version: number;
            updatedAt: components["schemas"]["Instant"];
        };
        /**
         * @example {
         *       "orderId": "00000000-0000-4000-8000-000000000040",
         *       "orderNo": "A017",
         *       "status": "PREPARING",
         *       "version": 2,
         *       "updatedAt": "2026-12-04T05:12:00Z",
         *       "message": "제조를 시작했습니다."
         *     }
         */
        OrderState: {
            orderId: components["schemas"]["Id"];
            orderNo: string;
            status: components["schemas"]["OrderStatus"];
            version: number;
            updatedAt: components["schemas"]["Instant"];
            message: string;
        };
        /**
         * @description 같은 주문의 재조회에서 receiptId, issuedAt 및 결제 당시 가격은 고정된다. 취소 후 주문·결제 상태는 최신 값을 표시한다.
         * @example {
         *       "receiptId": "00000000-0000-4000-8000-000000000042",
         *       "issuedAt": "2026-12-04T05:11:00Z",
         *       "order": {
         *         "id": "00000000-0000-4000-8000-000000000040",
         *         "orderNo": "A017",
         *         "orderType": "TAKE_OUT",
         *         "status": "RECEIVED",
         *         "version": 1,
         *         "createdAt": "2026-12-04T05:11:00Z",
         *         "updatedAt": "2026-12-04T05:11:00Z",
         *         "totalBaseAmount": 15000,
         *         "totalSellAmount": 13400,
         *         "items": [
         *           {
         *             "menuId": "00000000-0000-4000-8000-000000000010",
         *             "menuName": "카페라테",
         *             "quantity": 2,
         *             "basePrice": 5000,
         *             "sellPrice": 4500,
         *             "selectedOptions": [
         *               {
         *                 "groupId": "00000000-0000-4000-8000-000000000011",
         *                 "groupName": "우유",
         *                 "optionItemId": "00000000-0000-4000-8000-000000000012",
         *                 "optionItemName": "귀리 우유",
         *                 "basePrice": 500,
         *                 "sellPrice": 300
         *               },
         *               {
         *                 "groupId": "00000000-0000-4000-8000-000000000013",
         *                 "groupName": "샷",
         *                 "optionItemId": "00000000-0000-4000-8000-000000000014",
         *                 "optionItemName": "샷 추가",
         *                 "basePrice": 500,
         *                 "sellPrice": 500
         *               }
         *             ],
         *             "unitBaseAmount": 6000,
         *             "unitSellAmount": 5300,
         *             "lineBaseAmount": 12000,
         *             "lineSellAmount": 10600
         *           },
         *           {
         *             "menuId": "00000000-0000-4000-8000-000000000020",
         *             "menuName": "쿠키",
         *             "quantity": 1,
         *             "basePrice": 3000,
         *             "sellPrice": 2800,
         *             "selectedOptions": [],
         *             "unitBaseAmount": 3000,
         *             "unitSellAmount": 2800,
         *             "lineBaseAmount": 3000,
         *             "lineSellAmount": 2800
         *           }
         *         ],
         *         "payment": {
         *           "id": "00000000-0000-4000-8000-000000000041",
         *           "selection": {
         *             "method": "MOBILE_PAY",
         *             "provider": "KAKAO_PAY"
         *           },
         *           "status": "PAID",
         *           "amount": 13400,
         *           "paidAt": "2026-12-04T05:11:00Z",
         *           "refundedAt": null
         *         },
         *         "notificationChannel": "ORDER_NUMBER"
         *       }
         *     }
         */
        OrderReceipt: {
            receiptId: components["schemas"]["Id"];
            issuedAt: components["schemas"]["Instant"];
            order: components["schemas"]["OrderDetail"];
        };
        /**
         * @example {
         *       "expectedVersion": 1,
         *       "status": "PREPARING"
         *     }
         */
        ChangeOrderStatus: {
            expectedVersion: number;
            /** @enum {string} */
            status: "PREPARING" | "READY" | "COMPLETED";
        };
        CancelOrder: {
            expectedVersion: number;
            /** @description 선택한 취소 사유 */
            reason?: string;
        };
        /**
         * @example {
         *       "orderId": "00000000-0000-4000-8000-000000000040",
         *       "orderNo": "A017",
         *       "status": "PREPARING",
         *       "version": 2,
         *       "occurredAt": "2026-12-04T05:12:00Z"
         *     }
         */
        OrderChanged: {
            orderId: components["schemas"]["Id"];
            orderNo: string;
            status: components["schemas"]["OrderStatus"];
            version: number;
            occurredAt: components["schemas"]["Instant"];
        };
        /** @enum {string} */
        AuditAction: "ACCOUNT_MANAGED" | "CATALOG_CHANGED" | "ORDER_CREATED" | "ORDER_STATUS_CHANGED" | "ORDER_CANCELLED" | "SETTINGS_CHANGED" | "BACKUP_COMPLETED" | "BACKUP_FAILED";
        /**
         * @example {
         *       "version": 1,
         *       "backupIntervalHours": 24,
         *       "auditActions": [
         *         "ACCOUNT_MANAGED",
         *         "CATALOG_CHANGED",
         *         "ORDER_CANCELLED",
         *         "SETTINGS_CHANGED"
         *       ]
         *     }
         */
        OperationsSettings: {
            version: number;
            /** @default 24 */
            backupIntervalHours: number;
            auditActions: components["schemas"]["AuditAction"][];
        };
        SettingsUpdate: {
            expectedVersion: number;
            backupIntervalHours: number;
            auditActions: components["schemas"]["AuditAction"][];
        };
        AuditEntry: {
            id: components["schemas"]["Id"];
            occurredAt: components["schemas"]["Instant"];
            action: components["schemas"]["AuditAction"];
            /** @enum {string} */
            actorType: "USER" | "EMPLOYEE" | "ADMIN" | "GUEST" | "SYSTEM";
            actorId: components["schemas"]["Id"] | null;
            resourceType: string;
            resourceId: components["schemas"]["Id"] | null;
        };
        AuditPage: {
            items: components["schemas"]["AuditEntry"][];
            nextCursor: string | null;
        };
        BackupRun: {
            id: components["schemas"]["Id"];
            /** @enum {string} */
            status: "RUNNING" | "SUCCEEDED" | "FAILED";
            startedAt: components["schemas"]["Instant"];
            finishedAt: components["schemas"]["Instant"] | null;
        };
        BackupPage: {
            items: components["schemas"]["BackupRun"][];
            nextCursor: string | null;
        };
        /** @description 신규 등록용. 리소스 ID는 서버가 발급한다. */
        NewOptionItem: {
            name: string;
            description: string | null;
            imageUrl: components["schemas"]["ImageUrl"] | null;
            basePrice: components["schemas"]["PriceAdjustment"];
            sellPrice: components["schemas"]["PriceAdjustment"];
        };
        /** @description 신규 등록용. 리소스 ID는 서버가 발급한다. */
        NewOptionGroup: {
            name: string;
            description: string | null;
            imageUrl: components["schemas"]["ImageUrl"] | null;
            required: boolean;
            multiple: boolean;
            items: components["schemas"]["NewOptionItem"][];
        };
        /** @description 신규 등록용. 리소스 ID는 서버가 발급한다. */
        MenuCreate: {
            categoryId: components["schemas"]["Id"];
            name: string;
            imageUrl: components["schemas"]["ImageUrl"] | null;
            basePrice: components["schemas"]["Money"];
            sellPrice: components["schemas"]["Money"];
            status: components["schemas"]["MenuStatus"];
            isPopular: boolean;
            description: string | null;
            optionGroups: components["schemas"]["NewOptionGroup"][];
        };
    };
    responses: {
        /** @description 실패. HTTP 상태와 error.code를 함께 사용한다. data는 null이다. */
        Failure: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: false;
                    data: null;
                    error: components["schemas"]["ApiError"];
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        HealthSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["Health"];
                    error: null;
                };
                "application/vnd.spring-boot.actuator.v3+json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["Health"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        CsrfTokenSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["CsrfToken"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        CurrentAccountSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["CurrentAccount"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        AccountSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["Account"];
                    error: null;
                };
            };
        };
        /** @description 성공. data는 null. */
        NullSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: null;
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        AccountPageSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["AccountPage"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        CategoryListSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["CategoryList"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        MenuListSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["MenuList"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        MenuDetailSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["MenuDetail"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        CategorySuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["Category"];
                    error: null;
                };
            };
        };
        /** @description S3에 파일이 저장됐다. data.imageUrl은 이 업로드에만 쓰이는 새 주소다. */
        ImageUploadResultSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["ImageUploadResult"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        CartViewSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["CartView"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        PriceQuoteSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["PriceQuote"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        OrderDetailSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                /**
                 * @example {
                 *       "success": true,
                 *       "data": {
                 *         "id": "00000000-0000-4000-8000-000000000040",
                 *         "orderNo": "A017",
                 *         "orderType": "TAKE_OUT",
                 *         "status": "RECEIVED",
                 *         "version": 1,
                 *         "createdAt": "2026-12-04T05:11:00Z",
                 *         "updatedAt": "2026-12-04T05:11:00Z",
                 *         "totalBaseAmount": 15000,
                 *         "totalSellAmount": 13400,
                 *         "items": [
                 *           {
                 *             "menuId": "00000000-0000-4000-8000-000000000010",
                 *             "menuName": "카페라테",
                 *             "quantity": 2,
                 *             "basePrice": 5000,
                 *             "sellPrice": 4500,
                 *             "selectedOptions": [
                 *               {
                 *                 "groupId": "00000000-0000-4000-8000-000000000011",
                 *                 "groupName": "우유",
                 *                 "optionItemId": "00000000-0000-4000-8000-000000000012",
                 *                 "optionItemName": "귀리 우유",
                 *                 "basePrice": 500,
                 *                 "sellPrice": 300
                 *               },
                 *               {
                 *                 "groupId": "00000000-0000-4000-8000-000000000013",
                 *                 "groupName": "샷",
                 *                 "optionItemId": "00000000-0000-4000-8000-000000000014",
                 *                 "optionItemName": "샷 추가",
                 *                 "basePrice": 500,
                 *                 "sellPrice": 500
                 *               }
                 *             ],
                 *             "unitBaseAmount": 6000,
                 *             "unitSellAmount": 5300,
                 *             "lineBaseAmount": 12000,
                 *             "lineSellAmount": 10600
                 *           },
                 *           {
                 *             "menuId": "00000000-0000-4000-8000-000000000020",
                 *             "menuName": "쿠키",
                 *             "quantity": 1,
                 *             "basePrice": 3000,
                 *             "sellPrice": 2800,
                 *             "selectedOptions": [],
                 *             "unitBaseAmount": 3000,
                 *             "unitSellAmount": 2800,
                 *             "lineBaseAmount": 3000,
                 *             "lineSellAmount": 2800
                 *           }
                 *         ],
                 *         "payment": {
                 *           "id": "00000000-0000-4000-8000-000000000041",
                 *           "selection": {
                 *             "method": "MOBILE_PAY",
                 *             "provider": "KAKAO_PAY"
                 *           },
                 *           "status": "PAID",
                 *           "amount": 13400,
                 *           "paidAt": "2026-12-04T05:11:00Z",
                 *           "refundedAt": null
                 *         },
                 *         "notificationChannel": "ORDER_NUMBER"
                 *       },
                 *       "error": null
                 *     }
                 */
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["OrderDetail"];
                    error: null;
                };
            };
        };
        /** @description 저장한 주방 주문 상태와 버전 */
        KitchenOrderStateSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["KitchenOrderState"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        OrderStateSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["OrderState"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        OrderReceiptSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["OrderReceipt"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        OrderHistorySuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["OrderHistory"];
                    error: null;
                };
            };
        };
        /** @description 회원 주문은 결제 시점의 상세를 반환한다. 결제 기록이 없는 기존 주방 주문은 저장된 티켓을 반환한다. */
        KitchenOrderDetailSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["OrderDetail"] | components["schemas"]["KitchenTicket"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        KitchenBoardSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["KitchenBoard"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        OperationsSettingsSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["OperationsSettings"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        AuditPageSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["AuditPage"];
                    error: null;
                };
            };
        };
        /** @description 성공. data의 스키마를 참조한다. */
        BackupPageSuccess: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": {
                    /** @constant */
                    success: true;
                    data: components["schemas"]["BackupPage"];
                    error: null;
                };
            };
        };
    };
    parameters: {
        /** @description 키오스크에서 회원으로 시작한 주문에 로그인 당시 고객 UUID를 보낸다. 실제 로그인 세션이 그 회원과 일치해야 하며, 만료되거나 계정이 바뀌면 401 SESSION_ENDED를 반환한다. 비회원은 생략한다. */
        ExpectedMemberId: string;
        /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
        CsrfHeader: string;
        /** @description 결제 시도당 한 개. 네트워크 재시도는 같은 키로 보낸다. */
        IdempotencyKey: string;
    };
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    health: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["HealthSuccess"];
            /** @description 상태 확인 불가 */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "success": false,
                     *       "data": null,
                     *       "error": {
                     *         "code": "SERVICE_UNAVAILABLE",
                     *         "message": "Service Unavailable"
                     *       }
                     *     }
                     */
                    "application/json": {
                        /** @constant */
                        success: false;
                        data: null;
                        error: components["schemas"]["ApiError"];
                    };
                    /**
                     * @example {
                     *       "success": false,
                     *       "data": null,
                     *       "error": {
                     *         "code": "SERVICE_UNAVAILABLE",
                     *         "message": "Service Unavailable"
                     *       }
                     *     }
                     */
                    "application/vnd.spring-boot.actuator.v3+json": {
                        /** @constant */
                        success: false;
                        data: null;
                        error: components["schemas"]["ApiError"];
                    };
                };
            };
            default: components["responses"]["Failure"];
        };
    };
    issueCsrf: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["CsrfTokenSuccess"];
            default: components["responses"]["Failure"];
        };
    };
    getCurrentAccount: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["CurrentAccountSuccess"];
            default: components["responses"]["Failure"];
        };
    };
    registerCustomer: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CustomerRegistration"];
            };
        };
        responses: {
            201: components["responses"]["AccountSuccess"];
            400: components["responses"]["Failure"];
            403: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    loginCustomer: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            200: components["responses"]["AccountSuccess"];
            401: components["responses"]["Failure"];
            403: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    loginEmployee: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            200: components["responses"]["AccountSuccess"];
            401: components["responses"]["Failure"];
            403: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    loginAdmin: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            200: components["responses"]["AccountSuccess"];
            401: components["responses"]["Failure"];
            403: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    logout: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["NullSuccess"];
            403: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    listStaffAccounts: {
        parameters: {
            query?: {
                /** @description 직전 응답의 nextCursor. 첫 요청에서는 생략한다. */
                cursor?: string;
                /** @description 한 번에 받을 최대 건수 */
                limit?: number;
                /** @description 역할 필터 */
                role?: components["schemas"]["StaffRole"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["AccountPageSuccess"];
            400: components["responses"]["Failure"];
            401: components["responses"]["Failure"];
            403: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    registerStaffAccount: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StaffRegistration"];
            };
        };
        responses: {
            201: components["responses"]["AccountSuccess"];
            400: components["responses"]["Failure"];
            403: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    deactivateStaffAccount: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path: {
                /** @description 리소스의 내부 UUID */
                accountId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["NullSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    updateStaffAccount: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path: {
                /** @description 리소스의 내부 UUID */
                accountId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StaffUpdate"];
            };
        };
        responses: {
            200: components["responses"]["AccountSuccess"];
            400: components["responses"]["Failure"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    listCategories: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["CategoryListSuccess"];
            default: components["responses"]["Failure"];
        };
    };
    listMenus: {
        parameters: {
            query?: {
                /** @description 지정한 카테고리의 메뉴만 조회한다. */
                categoryId?: components["schemas"]["Id"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["MenuListSuccess"];
            default: components["responses"]["Failure"];
        };
    };
    listPopularMenus: {
        parameters: {
            query?: {
                /** @description 최대 반환 건수 */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["MenuListSuccess"];
            default: components["responses"]["Failure"];
        };
    };
    watchCatalog: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 연결 뒤 각 SSE 프레임의 data는 아래 스키마를 따르는 JSON 문자열이다. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/event-stream": string;
                };
            };
            default: components["responses"]["Failure"];
        };
    };
    getMenu: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 리소스의 내부 UUID */
                menuId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["MenuDetailSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    createCategory: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoryWrite"];
            };
        };
        responses: {
            201: components["responses"]["CategorySuccess"];
            400: components["responses"]["Failure"];
            404: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    replaceCategory: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path: {
                /** @description 리소스의 내부 UUID */
                categoryId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoryWrite"];
            };
        };
        responses: {
            200: components["responses"]["CategorySuccess"];
            400: components["responses"]["Failure"];
            404: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    deleteCategory: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path: {
                /** @description 리소스의 내부 UUID */
                categoryId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["NullSuccess"];
            404: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    listAdminMenus: {
        parameters: {
            query?: {
                /** @description 카테고리 필터 */
                categoryId?: components["schemas"]["Id"];
                /** @description 판매 상태 필터 */
                status?: components["schemas"]["MenuStatus"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["MenuListSuccess"];
            default: components["responses"]["Failure"];
        };
    };
    createMenu: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MenuCreate"];
            };
        };
        responses: {
            201: components["responses"]["MenuDetailSuccess"];
            400: components["responses"]["Failure"];
            404: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    getAdminMenu: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 리소스의 내부 UUID */
                menuId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["MenuDetailSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    replaceMenu: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path: {
                /** @description 리소스의 내부 UUID */
                menuId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MenuWrite"];
            };
        };
        responses: {
            200: components["responses"]["MenuDetailSuccess"];
            400: components["responses"]["Failure"];
            404: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    withdrawMenu: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path: {
                /** @description 리소스의 내부 UUID */
                menuId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["NullSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    setMenuStatus: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path: {
                /** @description 리소스의 내부 UUID */
                menuId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MenuStatusUpdate"];
            };
        };
        responses: {
            200: components["responses"]["MenuDetailSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    reorderMenus: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MenuReorder"];
            };
        };
        responses: {
            200: components["responses"]["MenuListSuccess"];
            400: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    uploadCatalogImage: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["ImageUpload"];
            };
        };
        responses: {
            201: components["responses"]["ImageUploadResultSuccess"];
            400: components["responses"]["Failure"];
            401: components["responses"]["Failure"];
            403: components["responses"]["Failure"];
            413: components["responses"]["Failure"];
            415: components["responses"]["Failure"];
            503: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    getCart: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["CartViewSuccess"];
            default: components["responses"]["Failure"];
        };
    };
    replaceCart: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CartReplace"];
            };
        };
        responses: {
            200: components["responses"]["CartViewSuccess"];
            400: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            422: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    quoteOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
                /** @description 키오스크에서 회원으로 시작한 주문에 로그인 당시 고객 UUID를 보낸다. 실제 로그인 세션이 그 회원과 일치해야 하며, 만료되거나 계정이 바뀌면 401 SESSION_ENDED를 반환한다. 비회원은 생략한다. */
                "X-Expected-Member-Id"?: components["parameters"]["ExpectedMemberId"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["QuoteRequest"];
            };
        };
        responses: {
            200: components["responses"]["PriceQuoteSuccess"];
            400: components["responses"]["Failure"];
            401: components["responses"]["Failure"];
            403: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            422: components["responses"]["Failure"];
            429: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    listMyOrders: {
        parameters: {
            query?: {
                /** @description 직전 응답의 nextCursor. 첫 요청에서는 생략한다. */
                cursor?: string;
                /** @description 한 번에 받을 최대 건수 */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["OrderHistorySuccess"];
            default: components["responses"]["Failure"];
        };
    };
    createCustomerOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
                /** @description 결제 시도당 한 개. 네트워크 재시도는 같은 키로 보낸다. */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
                /** @description 키오스크에서 회원으로 시작한 주문에 로그인 당시 고객 UUID를 보낸다. 실제 로그인 세션이 그 회원과 일치해야 하며, 만료되거나 계정이 바뀌면 401 SESSION_ENDED를 반환한다. 비회원은 생략한다. */
                "X-Expected-Member-Id"?: components["parameters"]["ExpectedMemberId"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOrder"];
            };
        };
        responses: {
            201: components["responses"]["OrderDetailSuccess"];
            400: components["responses"]["Failure"];
            401: components["responses"]["Failure"];
            403: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            422: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    watchCustomerOrders: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 본인의 주문이 생성되거나 상태가 변경된 뒤 이벤트를 전달한다. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/event-stream": string;
                };
            };
            default: components["responses"]["Failure"];
        };
    };
    getCustomerOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["OrderDetailSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    getCustomerOrderStatus: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["OrderStateSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    getCustomerReceipt: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["OrderReceiptSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    cancelCustomerOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CancelOrder"];
            };
        };
        responses: {
            200: components["responses"]["OrderStateSuccess"];
            404: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    watchCustomerOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 연결 뒤 각 SSE 프레임의 data는 아래 스키마를 따르는 JSON 문자열이다. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/event-stream": string;
                };
            };
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    createKioskOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
                /** @description 결제 시도당 한 개. 네트워크 재시도는 같은 키로 보낸다. */
                "Idempotency-Key": components["parameters"]["IdempotencyKey"];
                /** @description 키오스크에서 회원으로 시작한 주문에 로그인 당시 고객 UUID를 보낸다. 실제 로그인 세션이 그 회원과 일치해야 하며, 만료되거나 계정이 바뀌면 401 SESSION_ENDED를 반환한다. 비회원은 생략한다. */
                "X-Expected-Member-Id"?: components["parameters"]["ExpectedMemberId"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOrder"];
            };
        };
        responses: {
            201: components["responses"]["OrderDetailSuccess"];
            400: components["responses"]["Failure"];
            401: components["responses"]["Failure"];
            403: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            422: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    getKioskOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["OrderDetailSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    getKioskOrderStatus: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["OrderStateSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    getKioskReceipt: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["OrderReceiptSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    cancelKioskOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CancelOrder"];
            };
        };
        responses: {
            200: components["responses"]["OrderStateSuccess"];
            404: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    watchKioskOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 연결 뒤 각 SSE 프레임의 data는 아래 스키마를 따르는 JSON 문자열이다. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/event-stream": string;
                };
            };
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    listKitchenOrders: {
        parameters: {
            query?: {
                /** @description 직전 응답의 nextCursor. 첫 요청에서는 생략한다. */
                cursor?: string;
                /** @description 한 번에 받을 최대 건수 */
                limit?: number;
                /** @description 생략하면 진행 중인 세 상태 모두 포함. */
                status?: "RECEIVED" | "PREPARING" | "READY";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["KitchenBoardSuccess"];
            default: components["responses"]["Failure"];
        };
    };
    getKitchenOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["KitchenOrderDetailSuccess"];
            404: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    advanceKitchenOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangeOrderStatus"];
            };
        };
        responses: {
            200: components["responses"]["KitchenOrderStateSuccess"];
            404: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    cancelKitchenOrder: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path: {
                /** @description 리소스의 내부 UUID */
                orderId: components["schemas"]["Id"];
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CancelOrder"];
            };
        };
        responses: {
            200: components["responses"]["KitchenOrderStateSuccess"];
            404: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    watchKitchen: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description 연결 뒤 각 SSE 프레임의 data는 아래 스키마를 따르는 JSON 문자열이다. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/event-stream": string;
                };
            };
            default: components["responses"]["Failure"];
        };
    };
    getOperationsSettings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["OperationsSettingsSuccess"];
            default: components["responses"]["Failure"];
        };
    };
    setOperationsSettings: {
        parameters: {
            query?: never;
            header: {
                /** @description Spring 기본 헤더명. 실제 명칭과 값은 같은 세션의 GET /csrf 응답 data.headerName, data.token을 사용한다. */
                "X-CSRF-TOKEN": components["parameters"]["CsrfHeader"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SettingsUpdate"];
            };
        };
        responses: {
            200: components["responses"]["OperationsSettingsSuccess"];
            400: components["responses"]["Failure"];
            409: components["responses"]["Failure"];
            default: components["responses"]["Failure"];
        };
    };
    browseAuditLogs: {
        parameters: {
            query?: {
                /** @description 직전 응답의 nextCursor. 첫 요청에서는 생략한다. */
                cursor?: string;
                /** @description 한 번에 받을 최대 건수 */
                limit?: number;
                /** @description 기록 종류 필터 */
                action?: components["schemas"]["AuditAction"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["AuditPageSuccess"];
            default: components["responses"]["Failure"];
        };
    };
    browseBackupRuns: {
        parameters: {
            query?: {
                /** @description 직전 응답의 nextCursor. 첫 요청에서는 생략한다. */
                cursor?: string;
                /** @description 한 번에 받을 최대 건수 */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: components["responses"]["BackupPageSuccess"];
            default: components["responses"]["Failure"];
        };
    };
}
