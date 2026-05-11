"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocationService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const fs_1 = require("fs");
const path_1 = require("path");
let LocationService = class LocationService {
    constructor() {
        const dataDir = (0, path_1.join)(__dirname, 'data');
        const rawProvinces = JSON.parse((0, fs_1.readFileSync)((0, path_1.join)(dataDir, 'provinces.json'), 'utf-8'));
        const rawCities = JSON.parse((0, fs_1.readFileSync)((0, path_1.join)(dataDir, 'cities.json'), 'utf-8'));
        this.provinces = rawProvinces.map((province) => ({
            ...province,
            id: this.buildDeterministicUuid('province', province.id),
        }));
        this.cities = rawCities.map((city) => ({
            name: city.name,
            slug: city.slug,
            county_id: city.county_id,
            id: this.buildDeterministicUuid('city', `${city.province_id}:${city.city_code}`),
            province_id: this.buildDeterministicUuid('province', city.province_id),
        }));
    }
    findAllProvinces() {
        return this.provinces;
    }
    findAllCities(query) {
        const normalizedName = query?.name?.trim().toLocaleLowerCase();
        const hasNameFilter = Boolean(normalizedName);
        const hasProvinceFilter = Boolean(query?.provinceId);
        if (!hasNameFilter && !hasProvinceFilter) {
            return this.cities;
        }
        return this.cities.filter((city) => {
            const provinceMatches = hasProvinceFilter
                ? city.province_id === query?.provinceId
                : true;
            const nameMatches = hasNameFilter
                ? city.name.toLocaleLowerCase().includes(normalizedName)
                : true;
            return provinceMatches && nameMatches;
        });
    }
    hasProvinceId(provinceId) {
        return this.provinces.some((province) => province.id === provinceId);
    }
    hasCityId(cityId) {
        return this.cities.some((city) => city.id === cityId);
    }
    isCityInProvince(cityId, provinceId) {
        return this.cities.some((city) => city.id === cityId && city.province_id === provinceId);
    }
    getProvinceName(provinceId) {
        return this.provinces.find((p) => p.id === provinceId)?.name ?? null;
    }
    getCityName(cityId) {
        return this.cities.find((c) => c.id === cityId)?.name ?? null;
    }
    buildDeterministicUuid(prefix, key) {
        const hash = (0, crypto_1.createHash)('sha1')
            .update(`${prefix}:${key}`)
            .digest('hex');
        return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-${hash.slice(12, 16)}-${hash.slice(16, 20)}-${hash.slice(20, 32)}`;
    }
};
exports.LocationService = LocationService;
exports.LocationService = LocationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], LocationService);
//# sourceMappingURL=location.service.js.map