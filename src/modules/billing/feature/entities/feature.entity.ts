import { Column, Entity, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UuidBaseEntity } from '../../../../common/entities/uuid-base.entity';
import { FeatureValueType } from '../../../../common/enums';
import { UserFeature } from './user-feature.entity';

@Entity('features')
export class Feature extends UuidBaseEntity {
  @ApiProperty()
  @Column({ type: 'varchar', length: 64, unique: true })
  code: string;

  @ApiProperty()
  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ApiProperty({ enum: FeatureValueType })
  @Column({
    type: 'enum',
    enum: FeatureValueType,
    enumName: 'billing_feature_value_type_enum',
  })
  valueType: FeatureValueType;

  @OneToMany(() => UserFeature, (uf) => uf.feature)
  userFeatures: UserFeature[];
}
