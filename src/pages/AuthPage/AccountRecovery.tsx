import { ChangeEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

import styles from "../AuthPage/Card.Auth.module.css";
import toast from "react-hot-toast";

import axios from "axios";

axios.defaults.withCredentials = true;

interface SignInSettings {
  toggleModal: (type: string) => void;
}

export const AccountRecoveryPage = ({ toggleModal }: SignInSettings) => {
  const navigate = useNavigate();

  const [loader, setLoader] = useState(false);

  const [formData, setFormData] = useState({
    reset_code: "",
    new_password: "",
    confirm_password: "",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const changePassword = async (e: ChangeEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoader(true);

    try {
      const response = await axios.post(`/auth/account-recovery`, formData, {
        withCredentials: true,
      });

      if (response.status === 200) {
        setLoader(false);
        sessionStorage.removeItem("active_session");
        toast.success(response.data.success);
        navigate(response.data.referer);
      }

      return response.data;
    } catch (err: any) {
      setLoader(false);
      console.log("error", err);

      if (err?.response && err?.response.data) {
        const serverError = err?.response.data.error;
        toast.error(serverError);
      } else {
        console.log("Ошибка сети/запроса:", err?.message);
        toast.error("Ошибка соединения с сервером");
      }
    }
  };

  return (
    <>
      <form onSubmit={changePassword}>
        <div className={styles["main-modal"]}>
          <h2>Восстановление аккаунта</h2>
          <p className={styles["subtitle"]}>
            Мы отправили код подтверждения на вашу почту.
          </p>

          <div
            className={styles["modal-icon"]}
            onClick={() => toggleModal("main")}
          >
            <div className={styles["modal-icon-svg"]}>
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
                className="lucide lucide-chevron-left-icon lucide-chevron-left"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </div>
          </div>

          <div className={styles["auth-inputs"]}>
            <div className={styles["input-container"]}>
              <div className={styles["input"]}>
                <p>Код восстановления</p>
                <input
                  type="text"
                  name="reset_code"
                  placeholder="Введите код восстановления"
                  autoComplete="off"
                  onChange={handleChange}
                  value={formData.reset_code}
                  required
                />
              </div>

              <div className={styles["input"]}>
                <p>Новый пароль</p>
                <input
                  type="password"
                  name="new_password"
                  placeholder="Введите новый пароль"
                  autoComplete="off"
                  onChange={handleChange}
                  value={formData.new_password}
                  required
                />
              </div>

              <div className={styles["input"]}>
                <p>Повтор пароля</p>
                <input
                  type="password"
                  name="confirm_password"
                  placeholder="Повторите пароль"
                  autoComplete="off"
                  onChange={handleChange}
                  value={formData.confirm_password}
                  required
                />
              </div>
            </div>
          </div>

          <button className={styles["submit-btn"]} disabled={loader}>
            {loader ? (
              <div className={styles["loader"]}></div>
            ) : (
              <span>Сменить пароль</span>
            )}
          </button>
        </div>
      </form>
    </>
  );
};
