import { UuidBaseEntity } from '../../../common/entities/uuid-base.entity';
import { CategoryAttribute } from './category-attribute.entity';
import { StoredFile } from '../../files/entities';
export declare class Category extends UuidBaseEntity {
    name: string;
    imageFileId?: string | null;
    imageFile?: StoredFile | null;
    imagePath?: string | null;
    parentName?: string | null;
    isActive: boolean;
    showOnHomePage: boolean;
    parent?: Category | null;
    parentId?: string | null;
    children: Category[];
    attributes: CategoryAttribute[];
}
