import {
  Entity,
  Column,
  OneToMany,
  Index,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import {
  SystemRole,
  UserMarketSide,
  UserType,
  UserVerificationLevel,
} from '../../../common/enums';
import { RefreshToken } from '../../auth/entities/refresh-token.entity';
import { StoredFile } from '../../files/entities';

@Entity('users')
export class User extends UuidBaseEntity {
  @Index()
  @Column({ type: 'varchar', length: 20, unique: true })
  phone: string;

  @Index()
  @Column({ type: 'varchar', length: 255, nullable: true, unique: true })
  email?: string;

  @Index()
  @Column({ type: 'varchar', length: 10, nullable: true, unique: true })
  nationalCode?: string;

  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  password?: string;

  @Column({ type: 'uuid', nullable: true })
  avatarFileId?: string | null;

  @ManyToOne(() => StoredFile, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'avatarFileId' })
  avatarFile?: StoredFile | null;

  avatarPath?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  firstName?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  lastName?: string;

  @Index()
  @Column({ type: 'enum', enum: UserType, default: UserType.INDIVIDUAL })
  userType: UserType;

  @Column({ type: 'varchar', length: 200, nullable: true })
  companyName?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  companyNationalId?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  role?: string;

  /** Optional public profile bio; never required for verification level advancement. */
  @Column({ type: 'text', nullable: true })
  description?: string | null;

  @Column({ type: 'enum', enum: UserMarketSide, nullable: true })
  marketSide?: UserMarketSide | null;

  @Column({ type: 'boolean', default: false })
  isVerified: boolean;

  @Column({
    type: 'enum',
    enum: UserVerificationLevel,
    default: UserVerificationLevel.LEVEL_1_LOGGED_IN,
  })
  verificationLevel: UserVerificationLevel;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'boolean', default: false })
  isBanned: boolean;

  @Index()
  @Column({ type: 'enum', enum: SystemRole, default: SystemRole.USER })
  systemRole: SystemRole;

  @Column({ type: 'jsonb', nullable: true })
  permissions?: Record<string, unknown>;

  @Column({ type: 'varchar', length: 100, nullable: true })
  province?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city?: string;

  @Column({ type: 'jsonb', nullable: true })
  businessCategoryIds?: string[] | null;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt?: Date;

  @Column({ type: 'varchar', length: 45, nullable: true })
  lastLoginIp?: string;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deletedAt?: Date;

  @OneToMany(() => RefreshToken, (rt) => rt.user, { cascade: true })
  refreshTokens: RefreshToken[];
}
