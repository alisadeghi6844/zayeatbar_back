import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { Otp, RefreshToken, UserLoginLog } from './entities';
import { User } from '../users/entities/user.entity';
import { AuthController } from './auth.controller';
import { AdminAuthController } from './admin-auth.controller';
import { AuthService } from './auth.service';
import { AuthGuard, OptionalAuthGuard } from '../../common/guards/auth.guard';
import { TempTokenAuthGuard } from './guards/temp-token-auth.guard';
import { UsersModule } from '../users/users.module';
import { SmsModule } from '../sms/sms.module';

@Module({
  imports: [
    forwardRef(() => UsersModule),
    SmsModule,
    TypeOrmModule.forFeature([User, Otp, RefreshToken, UserLoginLog]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET') ?? 'your-secret-key',
        signOptions: { expiresIn: '1h' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController, AdminAuthController],
  providers: [AuthService, AuthGuard, OptionalAuthGuard, TempTokenAuthGuard],
  exports: [
    TypeOrmModule,
    JwtModule,
    AuthService,
    AuthGuard,
    OptionalAuthGuard,
    TempTokenAuthGuard,
  ],
})
export class AuthModule {}
