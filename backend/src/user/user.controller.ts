import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto, UpdateUserDto, ChangePasswordDto, UserQueryDto } from './dto/user.dto';
import { CurrentUser } from '../common/decorators';

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('users')
  @HttpCode(HttpStatus.CREATED)
  async create(@CurrentUser('tenantId') tenantId: string, @Body() dto: CreateUserDto) {
    return this.userService.create(tenantId, dto);
  }

  @Get('users')
  async findAll(@CurrentUser('tenantId') tenantId: string, @Query() query: UserQueryDto) {
    return this.userService.findAll(tenantId, query);
  }

  @Get('users/me')
  async findMe(@CurrentUser('id') userId: string, @CurrentUser('tenantId') tenantId: string) {
    return this.userService.findMe(userId, tenantId);
  }

  @Get('users/:id')
  async findOne(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id') id: string,
  ) {
    return this.userService.findOne(tenantId, id);
  }

  @Put('users/me')
  async updateMe(
    @CurrentUser('id') userId: string,
    @CurrentUser('tenantId') tenantId: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.userService.updateMe(userId, tenantId, dto);
  }

  @Put('users/me/password')
  async changePassword(
    @CurrentUser('id') userId: string,
    @CurrentUser('tenantId') tenantId: string,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.userService.changePassword(userId, tenantId, dto);
  }

  @Put('users/:id')
  async update(
    @CurrentUser('tenantId') tenantId: string,
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.userService.update(tenantId, id, dto);
  }

  @Delete('users/:id')
  async remove(@CurrentUser('tenantId') tenantId: string, @Param('id') id: string) {
    return this.userService.remove(tenantId, id);
  }
}
