import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';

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

type Province = Omit<ProvinceRaw, 'id'> & { id: string };
type City = Omit<CityRaw, 'province_id' | 'city_code'> & {
  id: string;
  province_id: string;
};

@Injectable()
export class LocationService {
  private readonly provinces: Province[];
  private readonly cities: City[];

  constructor() {
    const dataDir = join(__dirname, 'data');
    const rawProvinces = JSON.parse(
      readFileSync(join(dataDir, 'provinces.json'), 'utf-8'),
    ) as ProvinceRaw[];
    const rawCities = JSON.parse(
      readFileSync(join(dataDir, 'cities.json'), 'utf-8'),
    ) as CityRaw[];

    this.provinces = rawProvinces.map((province) => ({
      ...province,
      id: this.buildDeterministicUuid('province', province.id),
    }));
    this.cities = rawCities.map((city) => ({
      name: city.name,
      slug: city.slug,
      county_id: city.county_id,
      id: this.buildDeterministicUuid(
        'city',
        `${city.province_id}:${city.city_code}`,
      ),
      province_id: this.buildDeterministicUuid('province', city.province_id),
    }));
  }

  findAllProvinces(): Province[] {
    return this.provinces;
  }

  findAllCities(query?: { provinceId?: string; name?: string }): City[] {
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
        ? city.name.toLocaleLowerCase().includes(normalizedName as string)
        : true;
      return provinceMatches && nameMatches;
    });
  }

  hasProvinceId(provinceId: string): boolean {
    return this.provinces.some((province) => province.id === provinceId);
  }

  hasCityId(cityId: string): boolean {
    return this.cities.some((city) => city.id === cityId);
  }

  isCityInProvince(cityId: string, provinceId: string): boolean {
    return this.cities.some(
      (city) => city.id === cityId && city.province_id === provinceId,
    );
  }

  getProvinceName(provinceId: string): string | null {
    return this.provinces.find((p) => p.id === provinceId)?.name ?? null;
  }

  getCityName(cityId: string): string | null {
    return this.cities.find((c) => c.id === cityId)?.name ?? null;
  }

  /** Deterministic id derived from national province / county codes in JSON. */
  private buildDeterministicUuid(prefix: string, key: string): string {
    const hash = createHash('sha1')
      .update(`${prefix}:${key}`)
      .digest('hex');
    return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-${hash.slice(12, 16)}-${hash.slice(16, 20)}-${hash.slice(20, 32)}`;
  }
}
