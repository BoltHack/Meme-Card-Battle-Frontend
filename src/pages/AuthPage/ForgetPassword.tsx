import { ChangeEvent, useState } from "react";

import styles from "../AuthPage/Card.Auth.module.css";
import toast from "react-hot-toast";

import axios from "axios";
axios.defaults.withCredentials = true;

interface SignInSettings {
  toggleModal: (type: string) => void;
}

export const ForgetPasswordPage = ({ toggleModal }: SignInSettings) => {
  const [loader, setLoader] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const sendRecoveryCode = async (e: ChangeEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoader(true);

    try {
      const response = await axios.post(`/auth/email-search`, formData, {
        withCredentials: true,
      });

      if (response.status === 200) {
        setLoader(false);
        toast.success(response.data.success);
        toggleModal("accountRecovery");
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
      <form onSubmit={sendRecoveryCode}>
        <div className={styles["main-modal"]}>
          <h2>Восстановление аккаунта</h2>
          <p className={styles["subtitle"]}>
            Введите ваш электронный адрес, чтобы найти свой аккаунт.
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
                <p>Эл. адрес</p>
                <input
                  type="email"
                  name="email"
                  placeholder="Введите электронный адрес"
                  autoComplete="off"
                  onChange={handleChange}
                  value={formData.email}
                  required
                />
              </div>
            </div>
          </div>

          <button className={styles["submit-btn"]} disabled={loader}>
            {loader ? (
              <div className={styles["loader"]}></div>
            ) : (
              <span>Отправить код</span>
            )}
          </button>
        </div>
      </form>
    </>
  );
};
