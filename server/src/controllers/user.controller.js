import {
  changeMyPassword,
  createUserByAdmin,
  deleteUserByAdmin,
  getAdminUserById,
  getAdminUsers,
  getMyProfile,
  setUserBanned,
  setUserRole,
  updateMyAvatar,
  updateMyProfile,
  updateUserByAdmin,
} from "../services/user.service.js";

// `req.user` do middleware authenticate gắn vào (đã kiểm tra token + tài khoản không bị khóa)

export const getMyProfileController = async (req, res, next) => {
  try {
    const profile = await getMyProfile(req.user._id);

    return res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMyProfileController = async (req, res, next) => {
  try {
    const profile = await updateMyProfile(req.user._id, req.body);

    return res.status(200).json({
      success: true,
      message: "Cập nhật thông tin thành công!",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMyAvatarController = async (req, res, next) => {
  try {
    const profile = await updateMyAvatar(req.user._id, req.file);

    return res.status(200).json({
      success: true,
      message: "Cập nhật ảnh đại diện thành công!",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const changeMyPasswordController = async (req, res, next) => {
  try {
    await changeMyPassword(req.user._id, req.body);

    return res.status(200).json({
      success: true,
      message: "Đổi mật khẩu thành công!",
    });
  } catch (error) {
    next(error);
  }
};

// ------------------------------------------------------------ Admin

export const getAdminUsersController = async (req, res, next) => {
  try {
    const { items, pagination, summary } = await getAdminUsers(
      req.validated.query,
    );

    return res.status(200).json({
      success: true,
      data: items,
      pagination,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminUserByIdController = async (req, res, next) => {
  try {
    const user = await getAdminUserById(req.params.id);

    return res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const createUserByAdminController = async (req, res, next) => {
  try {
    const user = await createUserByAdmin(req.body);

    return res.status(201).json({
      success: true,
      message: "Tạo người dùng thành công!",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserByAdminController = async (req, res, next) => {
  try {
    const user = await updateUserByAdmin(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Cập nhật người dùng thành công!",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatusController = async (req, res, next) => {
  try {
    const user = await setUserBanned(
      req.user._id,
      req.params.id,
      req.body.isBanned,
    );

    return res.status(200).json({
      success: true,
      message: user.isBanned
        ? "Đã khóa tài khoản."
        : "Đã mở khóa tài khoản.",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserRoleController = async (req, res, next) => {
  try {
    const user = await setUserRole(req.user._id, req.params.id, req.body.role);

    return res.status(200).json({
      success: true,
      message: "Đã cập nhật vai trò.",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUserByAdminController = async (req, res, next) => {
  try {
    await deleteUserByAdmin(req.user._id, req.params.id);

    return res.status(200).json({
      success: true,
      message: "Xóa người dùng thành công!",
    });
  } catch (error) {
    next(error);
  }
};
