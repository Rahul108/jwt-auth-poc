import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dtos/create-user.dto';

interface CreateUserWithHashDto {
  first_name: string;
  last_name: string;
  mobile_number: string;
  email: string;
  address: string;
  username: string;
  password_hash: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, username, password, confirm_password, ...rest } =
      createUserDto;

    if (password !== confirm_password) {
      throw new ConflictException('Passwords do not match');
    }

    const existingUser = await this.usersRepository.findOne({
      where: [{ email }, { username }],
    });

    if (existingUser) {
      throw new ConflictException('Email or username already exists');
    }

    const user = this.usersRepository.create({
      ...rest,
      email,
      username,
    });

    return this.usersRepository.save(user);
  }

  async createWithHash(data: CreateUserWithHashDto): Promise<User> {
    const existingUser = await this.usersRepository.findOne({
      where: [{ email: data.email }, { username: data.username }],
    });

    if (existingUser) {
      throw new ConflictException('Email or username already exists');
    }

    const user = this.usersRepository.create(data);
    return this.usersRepository.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { username } });
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async updateRefreshTokenHash(
    id: string,
    refreshTokenHash: string,
  ): Promise<void> {
    await this.usersRepository.update(
      { id },
      { refresh_token_hash: refreshTokenHash },
    );
  }

  async clearRefreshTokenHash(id: string): Promise<void> {
    await this.usersRepository.update(
      { id },
      { refresh_token_hash: null },
    );
  }
}
