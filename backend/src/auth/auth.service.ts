import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<{ access_token: string }> {
    const { password, confirm_password, ...rest } = registerDto;

    if (password !== confirm_password) {
      throw new ConflictException('Passwords do not match');
    }

    const existingUser = await this.usersService.findByEmail(rest.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const existingUsername = await this.usersService.findByUsername(
      rest.username,
    );
    if (existingUsername) {
      throw new ConflictException('Username already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await this.usersService.createWithHash({
      ...rest,
      password_hash: passwordHash,
    });

    const access_token = this.jwtService.sign(
      { sub: user.id, email: user.email, username: user.username },
      { secret: process.env.JWT_SECRET || 'your-secret-key' },
    );

    return { access_token };
  }

  async login(
    loginDto: LoginDto,
  ): Promise<{ access_token: string; refresh_token: string }> {
    const { email_or_username, password } = loginDto;

    let user = await this.usersService.findByEmail(email_or_username);
    if (!user) {
      user = await this.usersService.findByUsername(email_or_username);
    }

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const access_token = this.jwtService.sign(
      { sub: user.id, email: user.email, username: user.username },
      {
        secret: process.env.JWT_SECRET || 'your-secret-key',
        expiresIn: '15m',
      },
    );

    const refresh_token = this.jwtService.sign(
      { sub: user.id, email: user.email },
      {
        secret: process.env.REFRESH_TOKEN_SECRET || 'your-refresh-secret',
        expiresIn: '7d',
      },
    );

    const refreshTokenHash = await bcrypt.hash(refresh_token, 10);
    await this.usersService.updateRefreshTokenHash(user.id, refreshTokenHash);

    return { access_token, refresh_token };
  }

  async refresh(userId: string): Promise<{ access_token: string; refresh_token: string }> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const access_token = this.jwtService.sign(
      { sub: user.id, email: user.email, username: user.username },
      {
        secret: process.env.JWT_SECRET || 'your-secret-key',
        expiresIn: '15m',
      },
    );

    const refresh_token = this.jwtService.sign(
      { sub: user.id, email: user.email },
      {
        secret: process.env.REFRESH_TOKEN_SECRET || 'your-refresh-secret',
        expiresIn: '7d',
      },
    );

    const refreshTokenHash = await bcrypt.hash(refresh_token, 10);
    await this.usersService.updateRefreshTokenHash(user.id, refreshTokenHash);

    return { access_token, refresh_token };
  }

  async logout(userId: string): Promise<void> {
    await this.usersService.clearRefreshTokenHash(userId);
  }

  async validateUser(
    email_or_username: string,
    password: string,
  ): Promise<User> {
    let user = await this.usersService.findByEmail(email_or_username);
    if (!user) {
      user = await this.usersService.findByUsername(email_or_username);
    }

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }
}
