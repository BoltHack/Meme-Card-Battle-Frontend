import { useEffect, useState } from "react";

import styles from "../AdminPanel/Card.AdminPanel.module.css";

import useContentRender from "../../../tools/ContentRender.ts";
import { ErrorPage } from "../../../components/ErrorPage/Error.tsx";
import { ContentLoading } from "../../../components/LoadingPage/ContentLoading.tsx";

interface UserData {
  id: string;
  name: string;
  image: string;
  role: string;
}

import { Pagination } from "../../../components/Pagination/Pagination.tsx";

export const UserListPage = () => {  
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  const [users, setusers] = useState<UserData[]>([]);
  const [actionsMenu, setActionsMenu] = useState<string | null>(null);

  const { contentData, contentLoading, contentError } = useContentRender(
    `/admin/user/list?page=${currentPage}`,
  );

  const toggleActionsMenu = (e: MouseEvent, userId: string) => {
    e.stopPropagation();
    setActionsMenu((prev) => (prev === userId ? null : userId));
  };

  useEffect(() => {
    if (!actionsMenu) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      if (target.closest("[data-actions-menu]")) return;

      setActionsMenu(null);
    };

    document.addEventListener("click", handleOutsideClick);

    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, [actionsMenu]);

  useEffect(() => {
    if (!contentData || !Array.isArray(contentData.renderData.userList)) {
      console.log(
        "Данные еще не загрузились или структура не совпадает:",
        contentData,
      );
      return;
    }

    setusers(contentData?.renderData.userList);
    setTotalPages(contentData.renderData.totalPages);

    console.log("users", contentData?.renderData);
    // if (contentData && contentData?.renderData.userList) {
    //   setTimeout(() => {
        
    //   }, 0);
    // }
  }, [contentData]);

  if (contentLoading) return <ContentLoading />;
  if (contentError) return <ErrorPage error={contentError} />;

  return (
    <div
      id="user-list-page"
      className={`${styles["page"]} ${styles["active"]}`}
    >
      <header className={styles["header"]}>
        <h1>Список пользователей</h1>
        <p>Список пользователей и их данные.</p>
      </header>

      <div className={`${styles["container-grid"]} ${styles["team-grid"]}`}>
        {users && users.length > 0 ? (
          users.map((user) => {
            return (
              <div
                key={user.id}
                className={`${styles["team-card"]} ${styles["admin"]}`}
              >
                {user.image.length > 0 ? (
                  <img
                    src={`/${user.image}`}
                    className={styles["team-avatar"]}
                  />
                ) : (
                  <div className={styles["team-avatar"]}>
                    {user.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className={styles["team-info"]}>
                  <h3 className={styles["team-name"]}>
                    {user.name}{" "}
                    <span style={{ fontSize: "16px" }}>
                      {user.id === contentData?.id && " (Вы)"}
                    </span>
                  </h3>
                  <span
                    className={`${styles["role-badge"]} ${styles["admin-tag"]}`}
                  >
                    {user.role}
                  </span>
                </div>
                {user.id !== contentData?.id && (
                  <button
                    className={`${styles["action-btn"]} ${styles[user.id === actionsMenu ? "active" : ""]}`}
                    title="Настройки"
                    onClick={(e) => toggleActionsMenu(e, user.id)}
                  >
                    <svg viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="1" />
                      <circle cx="19" cy="12" r="1" />
                      <circle cx="5" cy="12" r="1" />
                    </svg>
                  </button>
                )}
                {user.id === actionsMenu && (
                  <div className={styles["actions-menu"]} data-actions-menu>
                    <div className={styles["actions-content"]}>
                      <ul>
                        <li>Выдать опыт</li>
                        <li>Заблокировать</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <p>Пусто</p>
        )}
      </div>

      <Pagination
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
      />
    </div>
  );
};
