import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../../common/decorators/admin-only.decorator';
import { ContactService } from './contact.service';
import { AdminContactMessagesQueryDto } from './dto';

@ApiTags('admin-contact')
@Controller('admin/contact')
@AdminOnly()
export class AdminContactController {
  constructor(private readonly contactService: ContactService) {}

  @Get()
  @ApiOperation({ summary: 'List contact-us messages (admin)' })
  findAll(@Query() query: AdminContactMessagesQueryDto) {
    return this.contactService.findAllForAdmin(query);
  }
}
