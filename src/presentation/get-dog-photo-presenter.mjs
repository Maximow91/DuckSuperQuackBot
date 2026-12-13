export const getDogPhotoPresenter = {
  unavailable() {
    return "⚠️ Сервис с фото собак сейчас недоступен, попробуй позже.";
  },

  photoNotSent() {
    return "⚠️ Не получилось отправить фото, попробуй ещё раз.";
  },
};
