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
    await this.seedAdmin();
  }

  private async seedAdmin() {
    const rawPhone = '09935166911';
    const phone = normalizeIranianMobile(rawPhone) ?? rawPhone;

    const existing = await this.userRepository.findOne({ where: { phone } });
    if (existing) {
      if (existing.systemRole !== SystemRole.ADMIN) {
        await this.userRepository.update(existing.id, {
          systemRole: SystemRole.ADMIN,
        });
        this.logger.log(`Admin role assigned to existing user phone=${phone}`);
      }
      return;
    }

    await this.userRepository.save(
      this.userRepository.create({
        phone,
        firstName: 'علی',
        lastName: 'صادقی',
        systemRole: SystemRole.ADMIN,
        userType: UserType.INDIVIDUAL,
        isVerified: true,
      }),
    );

    this.logger.log(`Admin user created phone=${phone}`);
  }
}
