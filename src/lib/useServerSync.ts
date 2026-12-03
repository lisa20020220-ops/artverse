"use client";

import { useRef } from "react";

/**
 * 버튼을 누르면 화면은 바로 바뀌고(낙관적 업데이트), 서버 저장은 뒤에서 차례대로 처리한다.
 * - 저장 중에도 버튼을 잠그지 않는다 → 느린 컴퓨터에서도 클릭이 무시되지 않는다
 * - 요청을 한 줄로 세워 보내므로 순서가 꼬이지 않는다
 * - 마지막 요청의 결과만 화면에 반영한다
 */
export function useServerSync() {
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const pending = useRef(0);
  return function run<T>(task: () => Promise<T>, onLatest: (result: T) => void) {
    pending.current += 1;
    chain.current = chain.current
      .then(task)
      .then((result) => {
        pending.current -= 1;
        if (pending.current === 0) onLatest(result);
      })
      .catch(() => {
        pending.current -= 1;
      });
  };
}
