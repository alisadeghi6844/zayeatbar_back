import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities';
import { SystemRole, UserType } from '../../common/enums';
import { normalizeIranianMobile } from '../../common/utils/iranian-phone.util';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async onModuleInit() {
    await this.seedSuperAdmin();
  }

  /** Ensures a bootstrap super-admin exists only when no user with this phone is present. */
  private async seedSuperAdmin() {
    const rawPhone = '09935166911';
    const phone = normalizeIranianMobile(rawPhone) ?? rawPhone;

    const existing = await this.userRepository.findOne({ where: { phone } });
    if (existing) {
      this.logger.log(
        `Seed super admin skipped — user already exists phone=${phone}`,
      );
      return;
    }

    await this.userRepository.save(
      this.userRepository.create({
        phone,
        firstName: 'علی',
        lastName: 'صادقی',
        systemRole: SystemRole.SUPER_ADMIN,
        userType: UserType.INDIVIDUAL,
        isVerified: true,
        isActive: true,
      }),
    );

    this.logger.log(`Super admin user created phone=${phone}`);
  }
}
