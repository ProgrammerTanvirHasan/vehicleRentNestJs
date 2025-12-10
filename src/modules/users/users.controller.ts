import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { GetUser } from '../../common/decorators/get-user.decorator';
import { UserRole } from '../../entities/user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async findAll() {
    const users = await this.usersService.findAll();
    return {
      success: true,
      data: users,
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @GetUser() user: any) {
    const userId = parseInt(id, 10);

    if (user.role !== UserRole.ADMIN && user.id !== userId) {
      throw new ForbiddenException(
        "You are not allowed to view another user's profile",
      );
    }

    const userData = await this.usersService.findOne(userId);
    return {
      success: true,
      data: userData,
    };
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @GetUser() currentUser: any,
  ) {
    const userId = parseInt(id, 10);

    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== userId) {
      throw new ForbiddenException(
        "You are not allowed to update another user's profile",
      );
    }

    if (
      currentUser.role !== UserRole.ADMIN &&
      updateUserDto.role !== undefined
    ) {
      throw new ForbiddenException('You are not allowed to change your role');
    }

    const updatedUser = await this.usersService.update(
      userId,
      updateUserDto,
      currentUser,
    );

    return {
      success: true,
      message: 'User updated successfully',
      data: updatedUser,
    };
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async remove(@Param('id') id: string) {
    const deletedUser = await this.usersService.remove(parseInt(id, 10));
    return {
      success: true,
      message: 'User deleted successfully',
      data: deletedUser,
    };
  }
}

