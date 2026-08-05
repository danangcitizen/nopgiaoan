import React, { useState } from "react";

import { getUserActivityStatus } from "../../utils/online";

interface ActiveUser {
  id: number | string;
  username: string;
  lastActiveAt?: string;
  lastLoginAt?: string;
  unit?: {
    name?: string;
  };
}

interface Props {
  users: ActiveUser[];
}

const ActiveUsersCard: React.FC<Props> = ({ users }) => {
  const [showAll, setShowAll] = useState(false);

  const sortedUsers = [...users].sort((a, b) => {
    const ta = new Date(a.lastActiveAt || a.lastLoginAt || 0).getTime();

    const tb = new Date(b.lastActiveAt || b.lastLoginAt || 0).getTime();

    return tb - ta;
  });

  const displayUsers = sortedUsers.slice(0, 10);

  return (
    <div
      className="
        rounded-xl
        border
        border-slate-200
        dark:border-gray-700
        bg-white
        dark:bg-gray-800
        p-4
        transition-colors
      "
    >
      <h2
        className="
          mb-3
          text-sm
          font-semibold
          text-slate-700
          dark:text-gray-200
        "
      >
        🟢 Tài khoản đang hoạt động
      </h2>

      {displayUsers.length === 0 ? (
        <p
          className="
            text-sm
            text-slate-400
            dark:text-gray-400
          "
        >
          Chưa có dữ liệu tài khoản.
        </p>
      ) : (
        <>
          <ul
            className="
              space-y-2
              text-xs
            "
          >
            {displayUsers.map((user) => {
              const status = getUserActivityStatus(user.lastActiveAt, user.lastLoginAt);

              return (
                <li
                  key={user.id}
                  className="
                    flex
                    items-center
                    justify-between
                    gap-3
                  "
                >
                  <div
                    className={`
                      flex
                      items-center
                      gap-2
                      ${status.color}
                    `}
                  >
                    <span>{status.icon}</span>

                    <span>{user.unit?.name || user.username}</span>
                  </div>

                  <span
                    className="
                      text-slate-400
                      dark:text-gray-400
                    "
                  >
                    {status.text}
                  </span>
                </li>
              );
            })}
          </ul>

          {users.length > 10 && (
            <button
              onClick={() => setShowAll(true)}
              className="
                mt-4
                text-xs
                text-blue-600
                dark:text-blue-400
                hover:underline
              "
            >
              Xem tất cả ({users.length})
            </button>
          )}
        </>
      )}

      {showAll && (
        <div
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/60
            p-4
          "
        >
          <div
            className="
              w-full
              max-w-[520px]
              max-h-[80vh]
              overflow-y-auto
              rounded-xl
              border
              border-slate-200
              dark:border-gray-700
              bg-white
              dark:bg-gray-900
              p-4
            "
          >
            <div
              className="
                mb-4
                flex
                items-center
                justify-between
              "
            >
              <h3
                className="
                  text-sm
                  font-semibold
                  text-slate-800
                  dark:text-white
                "
              >
                🟢 Tất cả tài khoản đang hoạt động ({users.length})
              </h3>

              <button
                onClick={() => setShowAll(false)}
                className="
                  text-slate-400
                  hover:text-slate-700
                  dark:hover:text-white
                "
              >
                ✕
              </button>
            </div>

            <ul
              className="
                space-y-3
                text-xs
              "
            >
              {sortedUsers.map((user) => {
                const status = getUserActivityStatus(user.lastActiveAt, user.lastLoginAt);

                return (
                  <li
                    key={user.id}
                    className="
                      flex
                      items-center
                      justify-between
                    "
                  >
                    <div
                      className={`
                        flex
                        items-center
                        gap-2
                        ${status.color}
                      `}
                    >
                      <span>{status.icon}</span>

                      <span>{user.unit?.name || user.username}</span>
                    </div>

                    <span
                      className="
                        text-slate-400
                        dark:text-gray-400
                      "
                    >
                      {status.text}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(ActiveUsersCard);
