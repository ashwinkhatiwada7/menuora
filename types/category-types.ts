export type Category = {
  id: string;
  userId: string;
  name: string;
  slug: string;
  icon: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};
