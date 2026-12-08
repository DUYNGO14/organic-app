export const accountKeys = {
  all: ["account"] as const,
  avatarUpload: () => [...accountKeys.all, "avatar-upload"] as const,
};
