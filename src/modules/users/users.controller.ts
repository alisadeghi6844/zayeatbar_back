import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
  UnauthorizedException,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiResponse, ApiQuery, ApiBody, ApiConsumes } from '@nestjs/swagger';
import {
  ApiEndpoint,
  ApiAuth,
  ApiSuccessResponse,
  ApiCreatedResponse,
  ApiErrorResponses,
  ApiPaginationQuery,
  ApiIdParam,
  PaginationDto,
  IdParamDto,
} from '../../common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UsersService } from './users.service';
import type { Request } from 'express';
import { AuthGuard } from '../../common/guards/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('users')
@Controller('users')
@ApiErrorResponses()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @UseGuards(AuthGuard)
  async me(@Req() req: Request): Promise<UserResponseDto> {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    const user = await this.usersService.findMe(userId);
    return this.toUserResponse(user);
  }

  @Patch('me/avatar')
  @UseGuards(AuthGuard)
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
        avatar: { type: 'string', format: 'binary' },
      },
      required: ['avatar'],
    },
  })
  async updateMyAvatar(
    @Req() req: Request,
    @UploadedFile()
    avatar?: {
      originalname: string;
      mimetype: string;
      size: number;
      buffer: Buffer;
    },
  ): Promise<UserResponseDto> {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException();
    }
    if (!avatar?.buffer) {
      throw new BadRequestException('Avatar file is required');
    }
    const user = await this.usersService.updateMyAvatar(userId, avatar);
    return this.toUserResponse(user);
  }

  @Get()
  @ApiEndpoint(
    'Get all users',
    'Retrieve a paginated list of all users in the system',
  )
  @ApiPaginationQuery()
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search users by phone or name',
    example: 'احمد',
  })
  @ApiQuery({
    name: 'userType',
    required: false,
    enum: ['INDIVIDUAL', 'COMPANY'],
    description: 'Filter users by type',
  })
  @ApiResponse({
    status: 200,
    description: 'Users retrieved successfully',
    schema: {
      allOf: [
        {
          properties: {
            success: { type: 'boolean', example: true },
            data: {
              type: 'object',
              properties: {
                data: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/UserResponseDto' },
                },
                meta: {
                  type: 'object',
                  properties: {
                    page: { type: 'number', example: 1 },
                    limit: { type: 'number', example: 10 },
                    total: { type: 'number', example: 100 },
                    totalPages: { type: 'number', example: 10 },
                    hasNext: { type: 'boolean', example: true },
                    hasPrev: { type: 'boolean', example: false },
                  },
                },
              },
            },
            timestamp: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
          },
        },
      ],
    },
  })
  async findAll(
    @Query() paginationDto: PaginationDto,
    @Query('search') search?: string,
    @Query('userType') userType?: string,
  ) {
    const result = await this.usersService.findAll(
      paginationDto,
      search,
      userType,
    );
    return {
      data: result.data,
      meta: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
        hasNext: result.hasNext,
        hasPrev: result.hasPrev,
      },
    };
  }

  @Get(':id')
  @ApiEndpoint(
    'Get user by ID',
    'Retrieve detailed information about a specific user',
  )
  @ApiIdParam('id', 'User identifier')
  @ApiSuccessResponse('User retrieved successfully', UserResponseDto)
  async findOne(@Param() params: IdParamDto) {
    return this.usersService.findOne(params.id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiEndpoint('Create user', 'Create a new user account in the system')
  @ApiCreatedResponse('User created successfully', UserResponseDto)
  async create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Patch(':id')
  @ApiAuth()
  @ApiEndpoint('Update user', 'Update an existing user information')
  @ApiIdParam('id', 'User identifier')
  @ApiSuccessResponse('User updated successfully', UserResponseDto)
  async update(
    @Param() params: IdParamDto,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(params.id, updateUserDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiAuth()
  @ApiEndpoint('Delete user', 'Remove a user from the system')
  @ApiIdParam('id', 'User identifier')
  @ApiResponse({
    status: 204,
    description: 'User deleted successfully',
  })
  async remove(@Param() params: IdParamDto) {
    await this.usersService.remove(params.id);
  }

  @Get(':id/profile')
  @ApiAuth()
  @ApiEndpoint(
    'Get user profile',
    'Get detailed profile information for a user',
  )
  @ApiIdParam('id', 'User identifier')
  @ApiSuccessResponse('User profile retrieved successfully')
  async getProfile(@Param() params: IdParamDto) {
    return this.usersService.findOne(params.id);
  }

  @Post(':id/activate')
  @HttpCode(HttpStatus.OK)
  @ApiAuth()
  @ApiEndpoint('Activate user', 'Activate a deactivated user account')
  @ApiIdParam('id', 'User identifier')
  @ApiSuccessResponse('User activated successfully')
  async activate(@Param() params: IdParamDto) {
    await this.usersService.update(params.id, { isVerified: true });
    return { message: 'User activated successfully' };
  }

  @Post(':id/deactivate')
  @HttpCode(HttpStatus.OK)
  @ApiAuth()
  @ApiEndpoint('Deactivate user', 'Deactivate an active user account')
  @ApiIdParam('id', 'User identifier')
  @ApiSuccessResponse('User deactivated successfully')
  async deactivate(@Param() params: IdParamDto) {
    await this.usersService.update(params.id, { isVerified: false });
    return { message: 'User deactivated successfully' };
  }

  private toUserResponse(user: {
    id: string;
    phone: string;
    avatarPath?: string;
    avatar?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    province?: string;
    city?: string;
    userType: UserResponseDto['userType'];
    companyName?: string;
    companyNationalId?: string;
    role?: string;
    marketSide?: UserResponseDto['marketSide'];
    isVerified: boolean;
    isActive: boolean;
    isBanned: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): UserResponseDto {
    return {
      id: user.id,
      phone: user.phone,
      avatarPath: user.avatarPath,
      avatar: user.avatarPath,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      province: user.province,
      city: user.city,
      userType: user.userType,
      companyName: user.companyName,
      companyNationalId: user.companyNationalId,
      role: user.role,
      marketSide: user.marketSide,
      isVerified: user.isVerified,
      isActive: user.isActive,
      isBanned: user.isBanned,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
