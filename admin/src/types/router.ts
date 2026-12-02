/** Dữ liệu gắn vào từng route (`handle`), Header đọc để hiện tiêu đề trang */
export interface RouteHandle {
  title: string;
  subtitle?: string;
  /** Nối tên admin vào sau tiêu đề: "Chào mừng trở lại, Dorian" */
  withUserName?: boolean;
}
