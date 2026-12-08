import { ChangeEvent, useEffect, useState } from "react";

import styles from "./Card.EditCard.module.css";
import admin_styles from "../../AdminPanel/Card.AdminPanel.module.css";

import axios from "axios";
axios.defaults.withCredentials = true;

import useContentRender from "../../../../tools/ContentRender.ts";
import { ErrorPage } from "../../../../components/ErrorPage/Error.tsx";
import { ContentLoading } from "../../../../components/LoadingPage/ContentLoading.tsx";

import toast from "react-hot-toast";

interface PlayerData {
  name: string;
}

interface CardsFormat {
  card_name: string;
  card_avatar: string;
  card_description: string;
  card_damage: string;
  card_protection: string;
  lvl_number: string;
  lvl_name: string;
  power_slot: string;
}

interface IdProps {
  card_id: string;
}

import { adminNavigator } from "../../AdminPanel/AdminPanel.tsx";

export const EditCardPage = ({ card_id }: IdProps) => {
  const { contentData, contentLoading, contentError } =
    useContentRender<PlayerData>(`/admin/card/${card_id}/edit`);

  const [formData, setFormData] = useState<CardsFormat>({
    card_name: "",
    card_avatar: "",
    card_description: "",
    card_damage: "",
    card_protection: "",
    lvl_number: "",
    lvl_name: "DEFAULT",
    power_slot: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [isFileDelete, setIsFileDelete] = useState<boolean | false>(false);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  // const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
  //     const { name, value } = e.target;
  //     formData[name as keyof typeof formData] = value;
  // };

  const handleTextAreaChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleMinusNumber = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "-" || e.key === "+") e.preventDefault();
  };

  const handleSubmit = async (e: ChangeEvent<HTMLFormElement>) => {
    e.preventDefault();

    const dataToSend = new FormData();

    dataToSend.append("card_name", formData.card_name);
    dataToSend.append("card_description", formData.card_description);
    dataToSend.append("card_damage", formData.card_damage);
    dataToSend.append("card_protection", formData.card_protection);
    dataToSend.append("lvl_number", formData.lvl_number);
    dataToSend.append("lvl_name", formData.lvl_name);
    dataToSend.append("power_slot", formData.power_slot);

    if (file !== null && !isFileDelete) {
      console.log("cover", file);
      dataToSend.append("card_avatar", file);
    }
    if (isFileDelete) {
      dataToSend.append("card_avatar", `${isFileDelete}`);
    }

    try {
      const response = await axios.post(
        `/admin/card/${card_id}/edit`,
        dataToSend,
        {
          withCredentials: true,
        },
      );

      console.log("Карта успешно изменена:", response.data);

      if (response.status === 200) {
        // setFile(null);
        setIsFileDelete(false);
        toast.success(response.data.success);
      }

      return response.data;
    } catch (error: any) {
      const errorMessage = error?.response?.data.error;
      console.log("error", error);
      if (errorMessage) {
        toast.error(errorMessage);
        return;
      }
    }
  };

  useEffect(() => {
    if (!contentData || !contentData?.renderData) {
      console.log(
        "Данные еще не загрузились или структура не совпадает:",
        contentData,
      );
      return;
    }

    const cardInfo = contentData?.renderData;

    const formattedBlogs = {
      card_name: cardInfo.card_name,
      card_avatar: cardInfo.card_avatar,
      card_description: cardInfo.card_description,
      card_damage: cardInfo.card_damage,
      card_protection: cardInfo.card_protection,
      lvl_number: cardInfo.lvl_number,
      lvl_name: cardInfo.lvl_name,
      power_slot: cardInfo.power_slot,
    };

    setFormData(formattedBlogs);

    console.log("contentData", contentData);
  }, [contentData]);

  if (contentLoading) return <ContentLoading />;
  if (contentError) return <ErrorPage error={contentError} />;

  return (
    <div
      id="edit-card-page"
      className={`${admin_styles["page"]} ${admin_styles["active"]}`}
    >
      <header className={admin_styles["header"]}>
        <h1>Редактирование игральных карт</h1>
        <p>Редактируйте особенности карт.</p>
      </header>

      <a
        className={admin_styles["on-back"]}
        onClick={() => adminNavigator.handleChangeTab("card:list")}
      >
        ← Назад
      </a>

      <div className={styles["editor-container"]}>
        <h1 className={styles["editor-title"]}>Редактирование карты</h1>

        <form className={styles["editor-form"]} onSubmit={handleSubmit}>
          <div className={styles["editor-left-side"]}>
            <div className={styles["form-group"]}>
              <label className={styles["form-label"]} htmlFor="card_name">
                Название карты
              </label>
              <input
                type="text"
                name="card_name"
                id="card_name"
                onChange={handleChange}
                value={formData.card_name}
                className={styles["form-input"]}
                placeholder="Заполните форму..."
                required
              />
            </div>

            <div className={styles["form-group"]}>
              <label className={styles["form-label"]} htmlFor="card_damage">
                Урон
              </label>
              <input
                type="number"
                name="card_damage"
                id="card_damage"
                min="1"
                onKeyDown={handleMinusNumber}
                onChange={handleChange}
                value={formData.card_damage}
                className={styles["form-input"]}
                placeholder="Заполните форму..."
                required
              />
            </div>

            <div className={styles["form-group"]}>
              <label className={styles["form-label"]} htmlFor="card_protection">
                Броня
              </label>
              <input
                type="number"
                name="card_protection"
                id="card_protection"
                min="1"
                onKeyDown={handleMinusNumber}
                onChange={handleChange}
                value={formData.card_protection}
                className={styles["form-input"]}
                placeholder="Заполните форму..."
                required
              />
            </div>

            <div className={styles["form-group"]}>
              <label className={styles["form-label"]} htmlFor="lvl_number">
                Уровень
              </label>
              <input
                type="number"
                name="lvl_number"
                id="lvl_number"
                min="1"
                onKeyDown={handleMinusNumber}
                onChange={handleChange}
                value={formData.lvl_number}
                className={styles["form-input"]}
                placeholder="Заполните форму..."
                required
              />
            </div>

            <div className={styles["form-group"]}>
              <label className={styles["form-label"]} htmlFor="power_slot">
                Слот уровня
              </label>
              <input
                type="number"
                name="power_slot"
                id="power_slot"
                min="1"
                onKeyDown={handleMinusNumber}
                onChange={handleChange}
                value={formData.power_slot}
                className={styles["form-input"]}
                placeholder="Заполните форму..."
                required
              />
            </div>

            <div className={styles["form-group"]}>
              <label className={styles["form-label"]} htmlFor="lvl_number">
                Редкость
              </label>
              <select
                name="lvl_name"
                id="lvl_name"
                onChange={handleChange}
                value={formData.lvl_name}
                className={styles["form-input"]}
              >
                <option value="DEFAULT">Обычный</option>
                <option value="RARE">Редкий</option>
                <option value="EPIC">Эпический</option>
                <option value="LEGENDARY">Легендарный</option>
              </select>
            </div>
          </div>

          <div className={styles["editor-right-side"]}>
            <div className={styles["form-group"]}>
              <label className={styles["form-label"]}>Обложка</label>
              <label className={styles["file-dropzone"]}>
                <input
                  onChange={handleFileChange}
                  type="file"
                  name="card_cover"
                  accept="image/*"
                />
                <div className={styles["file-dropzone-text"]}>
                  {formData.card_avatar && !isFileDelete ? (
                    <span>
                      Файл выбран <strong>cover.png</strong>
                    </span>
                  ) : (
                    <span>
                      Перетащите изображение сюда или{" "}
                      <strong>выберите файл</strong>
                    </span>
                  )}
                </div>
              </label>
              {formData.card_avatar && !isFileDelete && (
                <a
                  className={styles["delete-file-btn"]}
                  onClick={() => setIsFileDelete(true)}
                >
                  Нажмите, чтобы удалить файл
                </a>
              )}
            </div>

            <div className={styles["form-group"]}>
              <label className={styles["form-label"]}>Описание</label>
              <textarea
                name="card_description"
                id="card_description"
                onInput={handleTextAreaChange}
                value={formData.card_description}
                className={styles["form-textarea"]}
                placeholder="Заполните форму..."
                required
              />
            </div>
            <button type="submit" className={styles["submit-btn"]}>
              Изменить карту
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
