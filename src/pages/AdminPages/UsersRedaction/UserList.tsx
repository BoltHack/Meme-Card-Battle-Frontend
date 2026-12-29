import { ChangeEvent, useEffect, useState } from "react";

import styles from "../AdminPanel/Card.AdminPanel.module.css";

import axios from "axios";
import useContentRender from "../../../tools/ContentRender.ts";
import { ErrorPage } from "../../../components/ErrorPage/Error.tsx";
import { ContentLoading } from "../../../components/LoadingPage/ContentLoading.tsx";
import toast from "react-hot-toast";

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
  const [actionType, setActionType] = useState<string | null>(null);
  const [inputType, setInputType] = useState<string | "give">("give");

  const [userId, setUserId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    action_count: 0,
  });

  const { contentData, contentLoading, contentError } = useContentRender(
    `/admin/user/list?page=${currentPage}`,
  );

  const handleSetActionType = (type: string, userId: string) => {
    setActionType(type);
    setActionsMenu(null);
    setUserId(userId);
  };

  const handleResetActionType = () => {
    setInputType("give");
    setActionType(null);
    setActionsMenu(null);
    setUserId(null);
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: ChangeEvent<HTMLElement>) => {
    e.preventDefault();

    const dataToSend = new FormData();

    dataToSend.append("action_type", String(actionType));
    dataToSend.append("action_count", String(formData.action_count));

    try {
      const response = await axios.post(
        `/admin/user/${userId}/input/${inputType}`,
        dataToSend,
        {
          withCredentials: true,
        },
      );

      if (response.status === 200) {
        setActionType(null);
        setActionsMenu(null);
        setUserId(null);
        setInputType("give");
        setFormData({
          action_count: 0,
        });
        toast.success(response.data.success);
      }

      return response.data;
    } catch (error: any) {
      console.log("error", error);
      const errorMessage = error?.response?.data.error;
      if (errorMessage) {
        toast.error(errorMessage);
        return;
      }
    }
  };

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
                className={`${styles["team-card"]} ${styles["user"]}`}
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
                  <div className={styles["player-info"]}>
                    <h3 className={styles["team-name"]}>
                      {user.name}{" "}
                      <span style={{ fontSize: "16px" }}>
                        {user.id === contentData?.id && " (Вы)"}
                      </span>
                    </h3>
                    {/* <span className={styles["is-user-banned"]}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-ban preview-icon"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M4.929 4.929 19.07 19.071" />
                      </svg>
                    </span> */}
                  </div>
                  <span
                    className={`${styles["role-badge"]} ${styles["user-tag"]}`}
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
                        <li onClick={() => handleSetActionType("xp", user.id)}>
                          Выдать опыт
                        </li>
                        <li
                          onClick={() =>
                            handleSetActionType("crystalls", user.id)
                          }
                        >
                          Выдать кристаллы
                        </li>
                        <li
                          onClick={() => handleSetActionType("coins", user.id)}
                        >
                          Выдать коины
                        </li>
                        <li onClick={() => handleSetActionType("ban", user.id)}>
                          Заблокировать
                        </li>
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

      {actionType === "xp" ? (
        <div className={styles["menu-wrapper"]}>
          <div className={styles["action-menu"]}>
            <h2>Выдать опыт</h2>
            <div className={styles["action-options"]}>
              <div className={styles["options-group"]}>
                <div className={styles["group-type"]}>
                  <label
                    className={
                      styles[inputType === "give" ? "group-selected" : ""]
                    }
                    onClick={() => setInputType("give")}
                  >
                    Начисление
                  </label>
                  <label
                    className={
                      styles[inputType === "fix" ? "group-selected" : ""]
                    }
                    style={{ marginLeft: "auto" }}
                    onClick={() => setInputType("fix")}
                  >
                    Фиксированное количество
                  </label>
                </div>
                <input
                  type="number"
                  name="action_count"
                  id="action_count"
                  onChange={handleChange}
                  value={formData.action_count}
                  placeholder="Заполните поле..."
                  required
                />
              </div>
            </div>
            <br />
            <div className={styles["action-menu-btn"]}>
              <button onClick={handleSubmit}>Выполнить</button>
              <button onClick={handleResetActionType}>Отмена</button>
            </div>
            <br />
          </div>
        </div>
      ) : actionType === "crystalls" ? (
        <div className={styles["menu-wrapper"]}>
          <div className={styles["action-menu"]}>
            <h2>Выдать кристаллы</h2>
            <div className={styles["action-options"]}>
              <div className={styles["options-group"]}>
                <div className={styles["group-type"]}>
                  <label
                    className={
                      styles[inputType === "give" ? "group-selected" : ""]
                    }
                    onClick={() => setInputType("give")}
                  >
                    Начисление
                  </label>
                  <label
                    className={
                      styles[inputType === "fix" ? "group-selected" : ""]
                    }
                    style={{ marginLeft: "auto" }}
                    onClick={() => setInputType("fix")}
                  >
                    Фиксированное количество
                  </label>
                </div>
                <input
                  type="number"
                  name="action_count"
                  id="action_count"
                  onChange={handleChange}
                  value={formData.action_count}
                  placeholder="Заполните поле..."
                  required
                />
              </div>
            </div>
            <br />
            <div className={styles["action-menu-btn"]}>
              <button onClick={handleSubmit}>Выполнить</button>
              <button onClick={handleResetActionType}>Отмена</button>
            </div>
            <br />
          </div>
        </div>
      ) : actionType === "coins" ? (
        <div className={styles["menu-wrapper"]}>
          <div className={styles["action-menu"]}>
            <h2>Выдать коины</h2>
            <div className={styles["action-options"]}>
              <div className={styles["options-group"]}>
                <div className={styles["group-type"]}>
                  <label
                    className={
                      styles[inputType === "give" ? "group-selected" : ""]
                    }
                    onClick={() => setInputType("give")}
                  >
                    Начисление
                  </label>
                  <label
                    className={
                      styles[inputType === "fix" ? "group-selected" : ""]
                    }
                    style={{ marginLeft: "auto" }}
                    onClick={() => setInputType("fix")}
                  >
                    Фиксированное количество
                  </label>
                </div>
                <input
                  type="number"
                  name="action_count"
                  id="action_count"
                  onChange={handleChange}
                  value={formData.action_count}
                  placeholder="Заполните поле..."
                  required
                />
              </div>
            </div>
            <br />
            <div className={styles["action-menu-btn"]}>
              <button onClick={handleSubmit}>Выполнить</button>
              <button onClick={handleResetActionType}>Отмена</button>
            </div>
            <br />
          </div>
        </div>
      ) : null}
    </div>
  );
};
