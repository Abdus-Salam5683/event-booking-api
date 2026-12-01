import bcrypt from "bcrypt";
import config from "../../config";
import AppError from "../../utils/AppError";
import { createToken } from "../../utils/jwt";
import { authRepository } from "./auth.repository";
import type { LoginInput, SignupInput } from "./auth.validation";

const signup = async (payload: SignupInput) => {
  const existing = await authRepository.findByEmail(payload.email);
  if (existing) {
    throw new AppError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(payload.password, config.bcryptSaltRounds);

  try {
    return await authRepository.create({ ...payload, password: hashedPassword });
  } catch (error) {
    // two signups with the same email at the same moment
    if ((error as { code?: string }).code === "23505") {
      throw new AppError(409, "Email is already registered");
    }
    throw error;
  }
};

const login = async (payload: LoginInput) => {
  const user = await authRepository.findByEmail(payload.email);

  // same message for wrong email and wrong password, so nobody can probe which emails exist
  const isValid = user ? await bcrypt.compare(payload.password, user.password) : false;
  if (!user || !isValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = createToken({ id: user.id, role: user.role });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signup,
  login,
};
