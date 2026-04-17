type ProvinceRaw = {
    id: number;
    name: string;
    slug: string;
    tel_prefix: string;
};
type CityRaw = {
    id: number;
    name: string;
    slug: string;
    province_id: number;
    county_id: number;
};
type Province = Omit<ProvinceRaw, 'id'> & {
    id: string;
};
type City = Omit<CityRaw, 'id' | 'province_id'> & {
    id: string;
    province_id: string;
};
export declare class LocationService {
    private readonly provinces;
    private readonly cities;
    constructor();
    findAllProvinces(): Province[];
    findAllCities(query?: {
        provinceId?: string;
        name?: string;
    }): City[];
    hasProvinceId(provinceId: string): boolean;
    hasCityId(cityId: string): boolean;
    isCityInProvince(cityId: string, provinceId: string): boolean;
    getProvinceName(provinceId: string): string | null;
    getCityName(cityId: string): string | null;
    private buildDeterministicUuid;
}
export {};
