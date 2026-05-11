import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { CategoryAttribute } from './category-attribute.entity';
import { StoredFile } from '../../files/entities';

@Entity('categories')
export class Category extends UuidBaseEntity {
  @ApiProperty({ example: 'موبایل' })
  @Column({ type: 'varchar', length: 150 })
  name: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @Column({ type: 'uuid', nullable: true })
  imageFileId?: string | null;

  @ManyToOne(() => StoredFile, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'imageFileId' })
  imageFile?: StoredFile | null;

  /** مسیر عمومی فایل تصویر (مثل `/uploads/categories/...`)؛ اگر عکس نباشد `null`. */
  @ApiPropertyOptional({
    example: '/uploads/categories/file-name.jpg',
    nullable: true,
  })
  imagePath?: string | null;

  @ApiPropertyOptional({ example: 'فلزات' })
  parentName?: string | null;

  @ApiProperty({ example: true })
  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ApiProperty({ example: false })
  @Column({ type: 'boolean', default: false })
  showOnHomePage: boolean;

  @ApiPropertyOptional({ type: () => Category })
  @ManyToOne(() => Category, (cat) => cat.children, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'parentId' })
  parent?: Category | null;

  @Column({ type: 'uuid', nullable: true })
  parentId?: string | null;

  @OneToMany(() => Category, (cat) => cat.parent)
  children: Category[];

  @OneToMany(() => CategoryAttribute, (attr) => attr.category, {
    cascade: true,
  })
  attributes: CategoryAttribute[];
}
