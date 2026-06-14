"use client";

import { Menu } from "lucide-react";
import { useState } from "react";

export default function FloatingMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="h-14 w-14 rounded-2xl bg-white shadow-md flex items-center justify-center"
      >
        <Menu size={24} />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 bg-black/30 z-40"
            onClick={() => setOpen(false)}
          />

          <aside className="fixed left-0 top-0 z-50 h-screen w-72 bg-white shadow-xl">
            <div className="p-6">
              <h2 className="text-xl font-bold">
                메뉴
              </h2>

              <nav className="mt-8">
                <ul className="space-y-5">
                  <li>
                    <button className="font-medium">
                      맞춤 추천받기
                    </button>
                  </li>

                  <li>
                    <button className="font-medium">
                      비교하기
                    </button>
                  </li>

                  <li>
                    <button className="font-medium">
                      전체 랭킹
                    </button>
                  </li>

                  <li>
                    <button className="font-medium">
                      로그인
                    </button>
                  </li>

                  <li>
                    <button className="font-medium">
                      캐시 삭제
                    </button>
                  </li>

                  <li>
                    <button className="font-medium">
                      고객센터
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          </aside>
        </>
      )}
    </>
  );
}