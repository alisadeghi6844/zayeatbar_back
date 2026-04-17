import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { CategoryAttribute } from './category-attribute.entity';

@Entity('attribute_options')
export class AttributeOption extends UuidBaseEntity {
  @ManyToOne(() => CategoryAttribute, (attr) => attr.options, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'attributeId' })
  attribute: CategoryAttribute;

  @Column({ type: 'uuid' })
  attributeId: string;

  @ApiProperty({ example: '8GB' })
  @Column({ type: 'varchar', length: 200 })
  label: string;

  @ApiProperty({ example: '8gb' })
  @Column({ type: 'varchar', length: 200 })
  value: string;
}
