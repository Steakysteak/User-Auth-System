import bcrypt from 'bcryptjs';
import { userRepository } from '../users/user.repository';
import { generateAccessToken, generateRefreshToken, verifyAccessToken, verifyRefreshToken, JWTPayload } from '../../utils/jwt';

export interface RegisterData {
  email: string;
  password: string;
  preferredNickname?: string;
  age?: number;
  dateOfBirth?: string; // ISO 8601 format (YYYY-MM-DD)
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface UserResponse {
  id: string;
  email: string;
  preferredNickname?: string | null;
  age?: number | null;
  dateOfBirth?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class AuthService {
  async register(data: RegisterData): Promise<UserResponse> {
    const { email, password, preferredNickname, age, dateOfBirth } = data;

    const lowerCasedTrimmedEmail = email.toLowerCase().trim();

    const existingUser = await userRepository.findByEmail(lowerCasedTrimmedEmail);
    if (existingUser) {
      throw new Error('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await userRepository.create({
      email: lowerCasedTrimmedEmail,
      password: hashedPassword,
      preferredNickname,
      age,
      dateOfBirth,
    });

    return {
      id: user._id.toString(),
      email: user.email,
      preferredNickname: user.preferredNickname || null,
      age: user.age || null,
      dateOfBirth: user.dateOfBirth || null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async login(data: LoginData): Promise<AuthTokens> {
    const { email, password } = data;

    const lowerCasedTrimmedEmail = email.toLowerCase().trim();

    const user = await userRepository.findByEmail(lowerCasedTrimmedEmail);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    const payload: JWTPayload = {
      userId: user._id.toString(),
      email: user.email,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      accessToken,
      refreshToken,
    };
  }

  async refreshAccessToken(refreshToken: string): Promise<string> {
    try {
      const payload = verifyRefreshToken(refreshToken);
      const newAccessToken = generateAccessToken({
        userId: payload.userId,
        email: payload.email,
      });
      return newAccessToken;
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  async getUserFromToken(token: string): Promise<UserResponse> {
    const payload = verifyAccessToken(token);
    const user = await userRepository.findById(payload.userId);

    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user._id.toString(),
      email: user.email,
      preferredNickname: user.preferredNickname || null,
      age: user.age || null,
      dateOfBirth: user.dateOfBirth || null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}

export const authService = new AuthService();