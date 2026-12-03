export const redirectTo = (path: string) => ({
  redirect: {
    destination: path,
    permanent: false,
  },
});

export const getAuthToken = (req: { cookies: { token?: string } }): string | null => {
  return req.cookies.token || null;
};
