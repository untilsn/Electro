# server/src/routes/main.router.js — thêm 2 dòng

1) Thêm import (cạnh các import router khác):

    import { adminDashboardRouter } from "./modules/dashboard.router.js";

2) Mount route (cạnh các dòng /api/admin/...), phải đặt TRƯỚC middleware 404 ở cuối file:

    mainRouter.use("/api/admin/dashboard", adminDashboardRouter);
