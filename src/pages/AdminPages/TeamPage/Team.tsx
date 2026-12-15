import { useEffect, useState } from "react";

import styles from "../AdminPanel/Card.AdminPanel.module.css";

import useContentRender from "../../../tools/ContentRender.ts";
import { ErrorPage } from "../../../components/ErrorPage/Error.tsx";
import { ContentLoading } from "../../../components/LoadingPage/ContentLoading.tsx";

interface TeamData {
  id: string;
  name: string;
  image: string;
  role: string;
}

import { Pagination } from "../../../components/Pagination/Pagination.tsx";

export const TeamPage = () => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  const [team, setTeam] = useState<TeamData[]>([]);
  const [actionsMenu, setActionsMenu] = useState<string | null>(null);

  const { contentData, contentLoading, contentError } = useContentRender(
    `/admin/team?page=${currentPage}`,
  );

  const toggleActionsMenu = (userId: string) => {
    if (actionsMenu === userId) {
      setActionsMenu(null);
      return;
    }
    setActionsMenu(userId);
  };

  useEffect(() => {
    if (!contentData || !Array.isArray(contentData.renderData.staffList)) {
      console.log(
        "Данные еще не загрузились или структура не совпадает:",
        contentData,
      );
      return;
    }

    setTeam(contentData?.renderData.staffList);
    setTotalPages(contentData.renderData.totalPages);

    console.log("team", contentData?.renderData);
  }, [contentData]);

  if (contentLoading) return <ContentLoading />;
  if (contentError) return <ErrorPage error={contentError} />;

  return (
    <div id="team-page" className={`${styles["page"]} ${styles["active"]}`}>
      <header className={styles["header"]}>
        <h1>Состав администрации</h1>
        <p>Управление уровнями доступа и модераторами проекта.</p>
      </header>

      <div className={`${styles["container-grid"]} ${styles["team-grid"]}`}>
        {team && team.length > 0 ? (
          team.map((tm) => {
            return (
              <div
                key={tm.id}
                className={`${styles["team-card"]} ${styles["admin"]}`}
              >
                {tm.image.length > 0 ? (
                  <img src={`/${tm.image}`} className={styles["team-avatar"]} />
                ) : (
                  <div className={styles["team-avatar"]}>
                    {tm.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className={styles["team-info"]}>
                  <h3 className={styles["team-name"]}>
                    {tm.name}{" "}
                    <span style={{ fontSize: "16px" }}>
                      {tm.id === contentData?.id && " (Вы)"}
                    </span>
                  </h3>
                  <span
                    className={`${styles["role-badge"]} ${styles["admin-tag"]}`}
                  >
                    {tm.role}
                  </span>
                </div>
                {tm.id !== contentData?.id && (
                  <button
                    className={`${styles["action-btn"]} ${styles[tm.id === actionsMenu ? "active" : ""]}`}
                    title="Настройки"
                    onClick={() => toggleActionsMenu(tm.id)}
                  >
                    <svg viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="1" />
                      <circle cx="19" cy="12" r="1" />
                      <circle cx="5" cy="12" r="1" />
                    </svg>
                  </button>
                )}
                {tm.id === actionsMenu && (
                  <div className={styles["actions-menu"]}>
                    <div className={styles["actions-content"]}>
                      <ul>
                        <li>test 1</li>
                        <li>test 2</li>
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

        {/*<div className={`${styles["team-card"]} ${styles["admin"]}`}>*/}
        {/*    <div className={styles["team-avatar"]}>A</div>*/}
        {/*    <div className={styles["team-info"]}>*/}
        {/*        <h3 className={styles["team-name"]}>Alex_Creator</h3>*/}
        {/*        <span className={`${styles["role-badge"]} ${styles["admin-tag"]}`}>Главный Админ</span>*/}
        {/*    </div>*/}
        {/*    <button className={styles["action-btn"]} title="Настройки">*/}
        {/*        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>*/}
        {/*    </button>*/}
        {/*</div>*/}

        {/*<div className={`${styles["team-card"]} ${styles["moder"]}`}>*/}
        {/*    <div className={styles["team-avatar"]}>M</div>*/}
        {/*    <div className={styles["team-info"]}>*/}
        {/*        <h3 className={styles["team-name"]}>Dmitry_Mod</h3>*/}
        {/*        <span className={`${styles["role-badge"]} ${styles["moder-tag"]}`}>Модератор чата</span>*/}
        {/*    </div>*/}
        {/*    <button className={styles["action-btn"]} title="Настройки">*/}
        {/*        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>*/}
        {/*    </button>*/}
        {/*</div>*/}
      </div>

      <Pagination
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
      />
    </div>
  );
};
