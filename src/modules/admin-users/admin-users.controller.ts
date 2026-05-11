import {
  Controller,
  Get,
  Post,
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
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AdminUsersService } from './admin-users.service';
import {
  AdminUserFiltersDto,
  AdminCreateUserDto,
  AdminUpdateUserDto,
  ChangeRoleDto,
  AdminUserResponseDto,
  PaginatedUsersResponseDto,
} from './dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { SuperAdminGuard } from '../../common/guards/super-admin.guard';
import { SystemRole } from '../../common/enums';
import { FileInterceptor } from '@nestjs/platform-express';
import { FilesService } from '../files/files.service';
import { LoginLogsQueryDto, LoginLogsResponseDto } from '../auth/dto';

@ApiTags('Admin — Users')
@ApiBearerAuth()
@UseGuards(AuthGuard, AdminGuard)
@ApiForbiddenResponse({ description: 'Admin or super admin access required' })
@Controller('admin/users')
export class AdminUsersController {
  constructor(
    private readonly adminUsersService: AdminUsersService,
    private readonly filesService: FilesService,
  ) {}

  @Get()
  @ApiOperation({
    summary: '[Admin/Super Admin] List all users (filters, search, pagination)',
  })
  @ApiOkResponse({ type: PaginatedUsersResponseDto })
  findAll(
    @Query() filters: AdminUserFiltersDto,
  ): Promise<PaginatedUsersResponseDto> {
    return this.adminUsersService.findAll(filters);
  }

  @Post()
  @UseGuards(SuperAdminGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: '[Super Admin] Create a new user (passwordless profile)',
  })
  @ApiCreatedResponse({ type: AdminUserResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid phone or validation error' })
  create(@Body() dto: AdminCreateUserDto) {
    return this.adminUsersService.createUser(dto);
  }

  @Get(':id')
  @UseGuards(SuperAdminGuard)
  @ApiOperation({ summary: '[Super Admin] Get full user details' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AdminUserResponseDto> {
    return this.adminUsersService.findOne(id);
  }

  @Get(':id/login-logs')
  @UseGuards(SuperAdminGuard)
  @ApiOperation({ summary: '[Super Admin] Get user login history' })
  @ApiOkResponse({ type: LoginLogsResponseDto })
  getLoginLogs(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: LoginLogsQueryDto,
  ): Promise<LoginLogsResponseDto> {
    return this.adminUsersService.getLoginLogs(id, query);
  }

  @Patch(':id')
  @UseGuards(SuperAdminGuard)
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
  @ApiOperation({
    summary:
      '[Super Admin] Update user profile fields (multipart optional avatar)',
  })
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
  @UseGuards(SuperAdminGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '[Super Admin] Soft-delete user' })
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
  @UseGuards(SuperAdminGuard)
  @ApiOperation({ summary: '[Super Admin] Ban user (isBanned=true)' })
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
  @UseGuards(SuperAdminGuard)
  @ApiOperation({ summary: '[Super Admin] Unban user' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  unban(@Param('id', ParseUUIDPipe) id: string): Promise<AdminUserResponseDto> {
    return this.adminUsersService.unban(id);
  }

  @Patch(':id/activate')
  @UseGuards(SuperAdminGuard)
  @ApiOperation({ summary: '[Super Admin] Activate account (isActive=true)' })
  @ApiOkResponse({ type: AdminUserResponseDto })
  activate(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<AdminUserResponseDto> {
    return this.adminUsersService.activate(id);
  }

  @Patch(':id/deactivate')
  @UseGuards(SuperAdminGuard)
  @ApiOperation({
    summary: '[Super Admin] Deactivate account (isActive=false)',
  })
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
  @UseGuards(SuperAdminGuard)
  @ApiOperation({
    summary: '[Super Admin] Change system role (assign SUPER_ADMIN only here)',
  })
  @ApiOkResponse({ type: AdminUserResponseDto })
  @ApiBadRequestResponse()
  @ApiForbiddenResponse({
    description: 'Insufficient permissions to assign this role',
  })
  changeRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ChangeRoleDto,
    @Req() req: Request,
  ): Promise<AdminUserResponseDto> {
    const requesterId = this.extractRequesterId(req);
    const requesterRole =
      (req.user?.systemRole as SystemRole) ?? SystemRole.USER;
    return this.adminUsersService.changeRole(
      id,
      dto,
      requesterId,
      requesterRole,
    );
  }

  private extractRequesterId(req: Request): string {
    const id = req.user?.id;
    if (!id) throw new UnauthorizedException();
    return id;
  }
}
