const safeParse = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getCurrentStudentId = () => {
  const profile = safeParse("studentProfile");
  if (profile?._id) return profile._id;
  const user = safeParse("user");
  return user?.id || user?._id || null;
};

export const isLoggedIn = () => {
  return Boolean(localStorage.getItem("token"));
};
