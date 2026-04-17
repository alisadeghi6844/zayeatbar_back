import { IBaseEntity } from '../interfaces/base-entity.interface';
export declare abstract class BaseEntity implements IBaseEntity {
    id: number;
    createdAt: Date;
    updatedAt: Date;
}
