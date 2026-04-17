import { LocationService } from './location.service';
export declare class LocationController {
    private readonly locationService;
    constructor(locationService: LocationService);
    findAllProvinces(): (Omit<{
        id: number;
        name: string;
        slug: string;
        tel_prefix: string;
    }, "id"> & {
        id: string;
    })[];
    findAllCities(provinceId?: string, name?: string): (Omit<{
        id: number;
        name: string;
        slug: string;
        province_id: number;
        county_id: number;
    }, "id" | "province_id"> & {
        id: string;
        province_id: string;
    })[];
}
