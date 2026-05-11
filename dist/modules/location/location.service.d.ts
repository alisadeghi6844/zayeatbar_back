type ProvinceRaw = {
    id: string;
    name: string;
    slug: string;
    tel_prefix: string;
};
type CityRaw = {
    province_id: string;
    city_code: string;
    name: string;
    slug: string;
    county_id: number;
};
type Province = Omit<ProvinceRaw, 'id'> & {
    id: string;
};
type City = Omit<CityRaw, 'province_id' | 'city_code'> & {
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
