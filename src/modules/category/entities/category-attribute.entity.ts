import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { AttributeType } from '../../../common/enums';
import { Category } from './category.entity';
import { AttributeOption } from './attribute-option.entity';

@Entity('category_attributes')
@Index(['category', 'key'], { unique: true })
export class CategoryAttribute extends UuidBaseEntity {
  @ManyToOne(() => Category, (cat) => cat.attributes, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @Column({ type: 'uuid' })
  categoryId: string;

  @ApiProperty({ example: 'RAM' })
  @Column({ type: 'varchar', length: 100 })
  name: string;

  @ApiProperty({ example: 'ram' })
  @Column({ type: 'varchar', length: 100 })
  key: string;

  @ApiProperty({ enum: AttributeType, example: AttributeType.SELECT })
  @Column({ type: 'enum', enum: AttributeType })
  type: AttributeType;

  @ApiProperty({ example: false })
  @Column({ type: 'boolean', default: false })
  isRequired: boolean;

  @ApiProperty({ example: true })
  @Column({ type: 'boolean', default: false })
  isFilterable: boolean;

  @ApiProperty({ example: 0 })
  @Column({ type: 'int', default: 0 })
  order: number;

  @OneToMany(() => AttributeOption, (opt) => opt.attribute, { cascade: true })
  options: AttributeOption[];
}
