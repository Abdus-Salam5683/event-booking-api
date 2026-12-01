import { pool } from "../../config/db";
import type { UserRole } from "../../utils/jwt";

export type PublicUser = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
};

export type UserWithPassword = PublicUser & { password: string };

type NewUser = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
};

const findByEmail = async (email: string): Promise<UserWithPassword | null> => {
  const { rows } = await pool.query<UserWithPassword>(
    `SELECT id, name, email, password, role, created_at, updated_at
       FROM users
      WHERE email = $1`,
    [email],
  );
  return rows[0] ?? null;
};

const create = async (user: NewUser): Promise<PublicUser> => {
  const { rows } = await pool.query<PublicUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [user.name, user.email, user.password, user.role],
  );
  return rows[0]!;
};

export const authRepository = {
  findByEmail,
  create,
};
