/** Giữ instance Socket.IO để REST controller cũng phát được sự kiện realtime */
let ioInstance = null;

export const setIO = (io) => {
  ioInstance = io;
};

/** Trả về null nếu server socket chưa khởi tạo (vd chạy seed script) */
export const getIO = () => ioInstance;
