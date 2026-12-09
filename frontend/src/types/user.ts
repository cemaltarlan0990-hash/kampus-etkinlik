// Backend'in döndürdüğü kullanıcı (passwordHash yanıta hiç girmez).
export interface User {
  _id: string;
  name: string;
  email: string;
}
