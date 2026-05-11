import { LocationService } from './location.service';
export declare class LocationController {
    private readonly locationService;
    constructor(locationService: LocationService);
    findAllProvinces(): (Omit<{
        id: string;
        name: string;
        slug: string;
        tel_prefix: string;
    }, "id"> & {
        id: string;
    })[];
    findAllCities(provinceId?: string, name?: string): (Omit<{
        province_id: string;
        city_code: string;
        name: string;
        slug: string;
        county_id: number;
    }, "province_id" | "city_code"> & {
        id: string;
        province_id: string;
    })[];
}
