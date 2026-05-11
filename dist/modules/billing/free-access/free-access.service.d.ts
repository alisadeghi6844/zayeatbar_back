import { Repository } from 'typeorm';
import { CreateGlobalFreeAccessWindowDto, UpdateGlobalFreeAccessWindowDto } from './dto/global-free-access.dto';
import { GlobalFreeAccessWindow } from './entities/global-free-access-window.entity';
export declare class FreeAccessService {
    private readonly repo;
    constructor(repo: Repository<GlobalFreeAccessWindow>);
    private parseDate;
    createGlobalWindow(dto: CreateGlobalFreeAccessWindowDto): Promise<GlobalFreeAccessWindow>;
    listGlobalWindows(): Promise<GlobalFreeAccessWindow[]>;
    updateGlobalWindow(id: string, dto: UpdateGlobalFreeAccessWindowDto): Promise<GlobalFreeAccessWindow>;
    isGlobalFreeForSubscriptions(now?: Date): Promise<boolean>;
    isGlobalFreeForFeatures(now?: Date): Promise<boolean>;
}
