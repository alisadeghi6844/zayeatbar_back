import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNoContentResponse,
} from '@nestjs/swagger';
import { AttributeService } from './attribute.service';
import {
  CreateAttributeDto,
  UpdateAttributeDto,
  CreateAttributeOptionDto,
} from './dto';
import { AdminOnly } from '../../common/decorators/admin-only.decorator';

@ApiTags('Attributes')
@Controller()
export class AttributeController {
  constructor(private readonly attributeService: AttributeService) {}

  @Post('admin/categories/:categoryId/attributes')
  @AdminOnly()
  @ApiOperation({ summary: '[Admin] Add attribute to category' })
  @ApiCreatedResponse()
  create(
    @Param('categoryId', ParseUUIDPipe) categoryId: string,
    @Body() dto: CreateAttributeDto,
  ) {
    return this.attributeService.create(categoryId, dto);
  }

  @Get('categories/:categoryId/attributes')
  @ApiOperation({ summary: '[Public] Get attributes for a category' })
  @ApiOkResponse()
  findByCategory(@Param('categoryId', ParseUUIDPipe) categoryId: string) {
    return this.attributeService.findByCategory(categoryId);
  }

  @Patch('admin/attributes/:id')
  @AdminOnly()
  @ApiOperation({ summary: '[Admin] Update attribute' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAttributeDto,
  ) {
    return this.attributeService.update(id, dto);
  }

  @Delete('admin/attributes/:id')
  @AdminOnly()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '[Admin] Delete attribute (cascades options)' })
  @ApiNoContentResponse()
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.attributeService.remove(id);
  }

  @Post('admin/attributes/:attributeId/options')
  @AdminOnly()
  @ApiOperation({ summary: '[Admin] Add option to SELECT attribute' })
  @ApiCreatedResponse()
  addOption(
    @Param('attributeId', ParseUUIDPipe) attributeId: string,
    @Body() dto: CreateAttributeOptionDto,
  ) {
    return this.attributeService.addOption(attributeId, dto);
  }

  @Patch('admin/attribute-options/:optionId')
  @AdminOnly()
  @ApiOperation({ summary: '[Admin] Update an option' })
  updateOption(
    @Param('optionId', ParseUUIDPipe) optionId: string,
    @Body() dto: CreateAttributeOptionDto,
  ) {
    return this.attributeService.updateOption(optionId, dto);
  }

  @Delete('admin/attribute-options/:optionId')
  @AdminOnly()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '[Admin] Delete an option' })
  @ApiNoContentResponse()
  removeOption(@Param('optionId', ParseUUIDPipe) optionId: string) {
    return this.attributeService.removeOption(optionId);
  }
}
