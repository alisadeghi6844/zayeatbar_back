import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Column, Entity, Index } from 'typeorm';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';

@Entity('contact_messages')
@Index(['createdAt'])
export class ContactMessage extends UuidBaseEntity {
  @ApiProperty({ example: 'علی' })
  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @ApiProperty({ example: 'محمدی' })
  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @ApiProperty({ example: '09123456789' })
  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @ApiPropertyOptional({ example: 'ali@example.com', nullable: true })
  @Column({ type: 'varchar', length: 200, nullable: true })
  email?: string | null;

  @ApiProperty({ example: 'درخواست همکاری' })
  @Column({ type: 'varchar', length: 180 })
  subject: string;

  @ApiProperty({ example: 'سلام، لطفا برای همکاری با من تماس بگیرید.' })
  @Column({ type: 'text' })
  message: string;
}
