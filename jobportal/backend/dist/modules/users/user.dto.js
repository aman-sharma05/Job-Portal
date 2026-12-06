export const toPublicUser = (user) => ({
    _id: user.id,
    fullname: user.fullname,
    email: user.email,
    phoneNumber: user.phoneNumber,
    role: user.role,
    profile: user.profile
});
//# sourceMappingURL=user.dto.js.map