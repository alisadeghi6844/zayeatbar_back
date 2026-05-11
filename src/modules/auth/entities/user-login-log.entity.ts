import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('user_login_logs')
@Index(['userId', 'loggedInAt'])
export class UserLoginLog extends UuidBaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'timestamp' })
  loggedInAt: Date;

  @Column({ type: 'varchar', length: 45, nullable: true })
  ip: string | null;

  @Column({ type: 'varchar', length: 512, nullable: true })
  userAgent: string | null;

  /** USER = app OTP/password; ADMIN = admin panel OTP */
  @Column({ type: 'varchar', length: 10 })
  scope: 'USER' | 'ADMIN';
}
