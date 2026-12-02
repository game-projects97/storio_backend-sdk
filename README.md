# Backend SDK

Backend SDK는 JavaScript·TypeScript 게임에서 백엔드 API를 호출하는 클라이언트다.

## 설치

SDK 저장소 루트에서 현재 소스를 패키지로 빌드해 게임에 설치한다. `game_root`를 게임의 `package.json`이 있는 폴더로 바꾼다.

```sh
game_root=/path/to/game
mkdir -p "$game_root/vendor"
npm ci
npm run pack:artifact -- "$game_root/vendor"
(cd "$game_root" && npm install --save-exact ./vendor/backend-sdk-0.3.0.tgz)
```

```ts
import { Backend, BackendError } from "backend-sdk";
```

기존 프로젝트를 0.3.0으로 올릴 때 의존성 이름을 `@storio/platform-sdk`에서 `backend-sdk`로 바꾼다. 코드에서 `PlatformClient`와 `PlatformError`를 각각 `Backend`와 `BackendError`로 바꾼다.

## 빌드와 설치 검사

SDK 저장소 루트에서 Node.js 24로 실행한다. 배포물은 지정한 폴더에 만든다.

```sh
npm ci
release_dir="$(mktemp -d)"
npm run pack:artifact -- "$release_dir"
npm run verify -- "$release_dir/backend-sdk-0.3.0.tgz"
```

`npm run verify`에 배포물 경로를 생략하면 임시 폴더에서 패키지를 생성하고 설치한다.

## Signature Key

백엔드는 모든 게임 API 요청에 해당 프로젝트의 활성 Signature Key를 요구한다.

새 키는 소문자 16진수 다섯 그룹을 하이픈으로 구분한다. 그룹 길이는 `8-4-4-4-17`이며 하이픈을 포함해 41자다. SDK는 기존의 구분자 없는 소문자 16진수 64자 형식도 지원한다.

- Node.js나 서버에서 백엔드에 직접 연결할 때는 콘솔에서 발급한 키를 `Backend`의 `projectSignatureKey`에 지정한다. SDK는 모든 게임 API 요청에 `X-Project-Signature-Key` 헤더를 붙인다.
- 브라우저에서 `baseUrl: "/api/v1"`을 사용할 때는 같은 출처의 프록시가 백엔드 요청에 헤더를 붙인다. 키는 프록시의 서버 설정에 저장하고 브라우저 번들에서는 제외한다.

백엔드는 키가 없거나 유효하지 않으면 `401 invalid_project_signature_key`를 반환한다. 진행 조회나 세션 갱신에서 이 응답을 받으면 SDK는 오류를 반환하고 기존 토큰은 유지한다.

## Game Data 행 읽기와 쓰기

콘솔에서 읽기와 쓰기를 허용한 컬렉션의 `id`를 사용한다. 게임에서는 해당 프로젝트의 `projectId`와 Signature Key로 로그인한 `Backend` 인스턴스에서 행을 읽고 쓴다.

```ts
const collection = await backend.readDataCollection(collectionId);
const created = await backend.createDataRow(collection.id, {
  request_id: crypto.randomUUID(),
  expected_collection_version: collection.version,
  data: { score: 10 },
});
const row = await backend.readDataRow(collection.id, created.id);
const updated = await backend.replaceDataRow(collection.id, row.id, {
  request_id: crypto.randomUUID(),
  expected_collection_version: collection.version,
  expected_version: row.version,
  data: { score: 20 },
});
await backend.deleteDataRow(collection.id, updated.id, {
  request_id: crypto.randomUUID(),
  expected_collection_version: collection.version,
  expected_version: updated.version,
  acknowledge: true,
});
```

`replaceDataRow`는 행 데이터 전체를 바꾼다. `deleteDataRow`는 삭제 시각이 있는 행을 반환한다. 서버가 버전 충돌을 반환하면 컬렉션이나 행을 다시 읽어 최신 버전을 확인한다. 같은 쓰기 요청을 다시 보낼 때는 동일한 본문과 `request_id`를 사용한다.
