import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  UnauthorizedException,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiBody,
  ApiConsumes,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AdminUsersService } from './admin-users.service';
import {
  AdminUserFiltersDto,
  AdminUpdateUserDto,
  ChangeRoleDto,
  AdminUserResponseDto,
  PaginatedUsersResponseDto,
} from './dto';
import { AdminOnly } from '../../common/decorators/admin-only.decorator';
import { SystemRole } from '../../common/enums';
import { FileInterceptor } from '@nestjs/platform-express';
import { FilesService } from '../files/files.service';

@ApiTags('Admin — Users')
@Controller('admin/users')
export class AdminUsersController {
  constructor(
    private readonly adminUsersService: AdminUsersService,
    private readonly filesService: FilesService,
  ) {}

  @Get()
  @AdminOnly()
  @ApiOperation({ summary: 'List all users with filters, search and pagination' })
  @ApiOkResponse({ type: PaginatedUsersResponseDto })
  findAll(@Query() filters: AdminUserFiltersDto): Promise<PaginatedUsersResponseDto> {
    return this.adminUsersService.findAll(filters);
  }

  @Get(':id')
  @AdminOnly()
  @ApiOperation({ summary: 'Get full user details' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<AdminUserResponseDto> {
    return this.adminUsersService.findOne(id);
  }

  @Patch(':id')
  @AdminOnly()
  @UseInterceptors(
    FileInterceptor('avatar', {
      limits: { fileSize: 1024 * 1024 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        userType: { type: 'string', enum: ['INDIVIDUAL', 'COMPANY'] },
        companyName: { type: 'string' },
        companyNationalId: { type: 'string' },
        role: { type: 'string' },
        province: { type: 'string' },
        city: { type: 'string' },
        isActive: { type: 'boolean' },
        avatarFileId: { type: 'string', format: 'uuid' },
        avatar: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiOperation({ summary: 'Update allowed user fields' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdminUpdateUserDto,
    @UploadedFile()
    avatar?: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    },
  ): Promise<AdminUserResponseDto> {
    if (avatar?.buffer) {
      const stored = await this.filesService.saveUpload(avatar, 'avatars');
      dto.avatarFileId = stored.id;
    }
    return this.adminUsersService.update(id, dto);
  }

  @Delete(':id')
  @AdminOnly()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Soft-delete user' })
  @ApiNoContentResponse()
  @ApiForbiddenResponse({ description: 'Cannot delete your own account' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ): Promise<void> {
    const requesterId = this.extractRequesterId(req);
    return this.adminUsersService.softDelete(id, requesterId);
  }

  @Patch(':id/ban')
  @AdminOnly()
  @ApiOperation({ summary: 'Ban a user' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  @ApiForbiddenResponse({ description: 'Cannot ban your own account' })
  ban(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ): Promise<AdminUserResponseDto> {
    const requesterId = this.extractRequesterId(req);
    return this.adminUsersService.ban(id, requesterId);
  }

  @Patch(':id/unban')
  @AdminOnly()
  @ApiOperation({ summary: 'Unban a user' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  unban(@Param('id', ParseUUIDPipe) id: string): Promise<AdminUserResponseDto> {
    return this.adminUsersService.unban(id);
  }

  @Patch(':id/activate')
  @AdminOnly()
  @ApiOperation({ summary: 'Activate a user account' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  activate(@Param('id', ParseUUIDPipe) id: string): Promise<AdminUserResponseDto> {
    return this.adminUsersService.activate(id);
  }

  @Patch(':id/deactivate')
  @AdminOnly()
  @ApiOperation({ summary: 'Deactivate a user account' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  @ApiForbiddenResponse({ description: 'Cannot deactivate your own account' })
  deactivate(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ): Promise<AdminUserResponseDto> {
    const requesterId = this.extractRequesterId(req);
    return this.adminUsersService.deactivate(id, requesterId);
  }

  @Patch(':id/role')
  @AdminOnly()
  @ApiOperation({ summary: 'Change user role (SUPER_ADMIN required for SUPER_ADMIN role)' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  @ApiBadRequestResponse()
  @ApiForbiddenResponse({ description: 'Insufficient permissions to assign this role' })
  changeRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ChangeRoleDto,
    @Req() req: Request,
  ): Promise<AdminUserResponseDto> {
    const requesterId = this.extractRequesterId(req);
    const requesterRole = (req.user?.systemRole as SystemRole) ?? SystemRole.USER;
    return this.adminUsersService.changeRole(id, dto, requesterId, requesterRole);
  }

  private extractRequesterId(req: Request): string {
    const id = req.user?.id;
    if (!id) throw new UnauthorizedException();
    return id;
  }
}
