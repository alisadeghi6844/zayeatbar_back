import { Controller, Get, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { LocationService } from './location.service';

@ApiTags('Location')
@Controller()
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Get('provinces')
  @ApiOperation({ summary: '[Public] Get all Iran provinces' })
  findAllProvinces() {
    return this.locationService.findAllProvinces();
  }

  @Get('cities')
  @ApiOperation({ summary: '[Public] Get all Iran cities' })
  @ApiQuery({ name: 'provinceId', required: false, type: String, format: 'uuid' })
  @ApiQuery({ name: 'name', required: false, type: String })
  findAllCities(
    @Query('provinceId', new ParseUUIDPipe({ optional: true })) provinceId?: string,
    @Query('name') name?: string,
  ) {
    return this.locationService.findAllCities({ provinceId, name });
  }
}
