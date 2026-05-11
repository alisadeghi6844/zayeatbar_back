import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { FeatureValueType } from '../../../../common/enums';
import { Feature } from './feature.entity';

@Entity('feature_plans')
@Index('IDX_feature_plans_feature_active', ['featureId', 'isActive'])
export class FeaturePlan extends UuidBaseEntity {
  @ApiProperty()
  @Column({ type: 'varchar', length: 64, unique: true })
  code: string;

  @ApiProperty()
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ format: 'uuid' })
  @Column({ type: 'uuid' })
  featureId: string;

  @ManyToOne(() => Feature, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'featureId' })
  feature: Feature;

  @ApiProperty({ enum: FeatureValueType })
  @Column({
    type: 'enum',
    enum: FeatureValueType,
    enumName: 'billing_feature_value_type_enum',
  })
  valueType: FeatureValueType;

  @ApiProperty({ nullable: true })
  @Column({ type: 'boolean', nullable: true })
  grantValueBoolean: boolean | null;

  @ApiProperty({ nullable: true })
  @Column({ type: 'int', nullable: true })
  grantCount: number | null;

  @ApiProperty({ nullable: true })
  @Column({ type: 'int', nullable: true })
  grantDurationDays: number | null;

  @ApiProperty({
    description: 'Price in smallest currency unit (string for bigint safety)',
  })
  @Column({ type: 'bigint' })
  priceAmount: string;

  @ApiProperty()
  @Column({ type: 'boolean', default: true })
  isActive: boolean;
}
