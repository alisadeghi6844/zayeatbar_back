import { Column, Entity, Index } from 'typeorm';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';

@Entity('stored_files')
export class StoredFile extends UuidBaseEntity {
  @Column({ type: 'varchar', length: 255 })
  originalName: string;

  @Column({ type: 'varchar', length: 255 })
  fileName: string;

  @Column({ type: 'varchar', length: 100 })
  mimeType: string;

  @Column({ type: 'bigint' })
  size: number;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 500, unique: true })
  diskPath: string;

  @Column({ type: 'varchar', length: 500 })
  publicPath: string;

  @Column({ type: 'varchar', length: 100, default: 'general' })
  bucket: string;
}
