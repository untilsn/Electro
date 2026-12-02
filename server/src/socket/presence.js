/*
Theo dõi ai đang online (trong bộ nhớ của tiến trình server).
Chạy nhiều instance server thì cần chuyển sang Redis/adapter – hiện tại dự án chạy một instance.
*/
const connections = { user: new Map(), admin: new Map() }; // userId -> Set(socketId)

const bucketOf = (role) => (role === "admin" ? connections.admin : connections.user);

/** Trả về `first = true` nếu đây là kết nối đầu tiên của tài khoản này */
export const trackConnect = (role, userId, socketId) => {
  const bucket = bucketOf(role);
  const sockets = bucket.get(userId) ?? new Set();
  const first = sockets.size === 0;
  sockets.add(socketId);
  bucket.set(userId, sockets);
  return { first };
};

/** Trả về `last = true` nếu tài khoản không còn kết nối nào */
export const trackDisconnect = (role, userId, socketId) => {
  const bucket = bucketOf(role);
  const sockets = bucket.get(userId);
  if (!sockets) return { last: false };
  sockets.delete(socketId);
  if (sockets.size > 0) return { last: false };
  bucket.delete(userId);
  return { last: true };
};

export const isUserOnline = (userId) => connections.user.has(String(userId));

/** Bộ phận hỗ trợ "online" khi có ít nhất một admin đang kết nối */
export const isSupportOnline = () => connections.admin.size > 0;
