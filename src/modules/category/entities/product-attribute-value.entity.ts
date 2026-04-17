import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { CategoryAttribute } from './category-attribute.entity';

@Entity('product_attribute_values')
@Index(['productId', 'attributeId'], { unique: true })
export class ProductAttributeValue extends UuidBaseEntity {
  @ApiProperty({ example: 'uuid-of-product-or-listing' })
  @Index()
  @Column({ type: 'uuid' })
  productId: string;

  @ManyToOne(() => CategoryAttribute, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'attributeId' })
  attribute: CategoryAttribute;

  @Column({ type: 'uuid' })
  attributeId: string;

  @ApiProperty({ example: '8gb' })
  @Column({ type: 'varchar', length: 500 })
  value: string;
}
